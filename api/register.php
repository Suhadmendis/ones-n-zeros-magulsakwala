<?php
require __DIR__ . '/db.php';
require __DIR__ . '/auth_helpers.php';
require __DIR__ . '/rate_limit.php';

header('Content-Type: application/json');
start_session();

$districts = [
    'Ampara', 'Anuradhapura', 'Badulla', 'Batticaloa', 'Colombo',
    'Galle', 'Gampaha', 'Hambantota', 'Jaffna', 'Kalutara',
    'Kandy', 'Kegalle', 'Kilinochchi', 'Kurunegala', 'Mannar',
    'Matale', 'Matara', 'Monaragala', 'Mullaitivu', 'Nuwara Eliya',
    'Polonnaruwa', 'Puttalam', 'Ratnapura', 'Trincomalee', 'Vavuniya',
];

function validate(array $body, array $files): array {
    global $districts;
    $errors = [];

    if (trim($body['name'] ?? '') === '') {
        $errors['name'] = 'name_required';
    }

    $email = trim($body['email'] ?? '');
    if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $errors['email'] = 'email_invalid';
    }

    $phone = trim($body['phone'] ?? '');
    if ($phone === '') {
        $errors['phone'] = 'phone_required';
    } else {
        $digits = preg_replace('/\D/', '', $phone);
        if (strlen($digits) < 7 || !preg_match('/^\+?[0-9][0-9\s\-()]{5,19}$/', $phone)) {
            $errors['phone'] = 'phone_invalid';
        }
    }

    if (!in_array($body['gender'] ?? '', ['male', 'female'], true)) {
        $errors['gender'] = 'gender_required';
    }

    if (empty($body['dob'])) {
        $errors['dob'] = 'dob_required';
    } else {
        $dob = strtotime($body['dob']);
        if ($dob === false) {
            $errors['dob'] = 'dob_invalid';
        } else {
            $age = (time() - $dob) / (60 * 60 * 24 * 365.25);
            if ($age < 18 || $age > 100) {
                $errors['dob'] = 'dob_invalid';
            }
        }
    }

    if (!in_array($body['district'] ?? '', $districts, true)) {
        $errors['district'] = 'district_required';
    }

    $birthTime = trim($body['birthTime'] ?? '');
    if ($birthTime !== '') {
        if (!preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', $birthTime)) {
            $errors['birthTime'] = 'birth_time_invalid';
        } else {
            [$btHours, $btMinutes] = explode(':', $birthTime);
            if ((int) $btHours > 23 || (int) $btMinutes > 59) {
                $errors['birthTime'] = 'birth_time_invalid';
            }
        }
    }

    if (($body['termsAccepted'] ?? '') !== 'true') {
        $errors['termsAccepted'] = 'terms_required';
    }

    $photo = $files['photo'] ?? null;
    if (!$photo || ($photo['error'] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_NO_FILE || empty($photo['tmp_name'])) {
        $errors['photo'] = 'photo_required';
    } elseif (($photo['error'] ?? 0) !== UPLOAD_ERR_OK) {
        $errors['photo'] = 'photo_invalid';
    } elseif (!in_array(
        (new finfo(FILEINFO_MIME_TYPE))->file($photo['tmp_name'] ?? ''),
        ['image/jpeg', 'image/png', 'image/webp'],
        true
    )) {
        $errors['photo'] = 'photo_type';
    } elseif (($photo['size'] ?? 0) > 5 * 1024 * 1024) {
        $errors['photo'] = 'photo_too_large';
    } elseif (($photo['size'] ?? 0) === 0) {
        $errors['photo'] = 'photo_empty';
    } else {
        $imgInfo = @getimagesize($photo['tmp_name']);
        if (!$imgInfo || $imgInfo[0] > 8000 || $imgInfo[1] > 8000) {
            $errors['photo'] = 'photo_dimensions';
        }
    }

    return $errors;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['errors' => ['form' => 'err_generic']]);
    exit;
}

// 5 registrations per IP per hour.
if (!rate_limit_hit('register:' . client_ip(), 5, 3600)) {
    header('Retry-After: 3600');
    http_response_code(429);
    echo json_encode(['errors' => ['form' => 'too_many_attempts']]);
    exit;
}

$errors = validate($_POST, $_FILES);
if (count($errors) > 0) {
    http_response_code(400);
    echo json_encode(['errors' => $errors]);
    exit;
}

$photoPath = null;
if (is_uploaded_file($_FILES['photo']['tmp_name'])) {
    $mimeToExt = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];
    $mime = (new finfo(FILEINFO_MIME_TYPE))->file($_FILES['photo']['tmp_name']);
    $ext = $mimeToExt[$mime] ?? 'jpg';
    $filename = bin2hex(random_bytes(16)) . '.' . $ext;
    $dest = __DIR__ . '/uploads/' . $filename;
    if (move_uploaded_file($_FILES['photo']['tmp_name'], $dest)) {
        $photoPath = $filename;
    }
}

if ($photoPath === null) {
    http_response_code(400);
    echo json_encode(['errors' => ['photo' => 'photo_upload_failed']]);
    exit;
}

try {
    $pdo = db_connect();
    $stmt = $pdo->prepare(
        'INSERT INTO registrations (name, email, phone, gender, dob, district, birth_time, photo_path)
         VALUES (:name, :email, :phone, :gender, :dob, :district, :birth_time, :photo_path)'
    );
    $stmt->execute([
        ':name' => $_POST['name'],
        ':email' => trim($_POST['email'] ?? '') !== '' ? $_POST['email'] : null,
        ':phone' => $_POST['phone'],
        ':gender' => $_POST['gender'],
        ':dob' => $_POST['dob'],
        ':district' => $_POST['district'],
        ':birth_time' => trim($_POST['birthTime'] ?? '') !== '' ? $_POST['birthTime'] : null,
        ':photo_path' => $photoPath,
    ]);

    $registrationId = (int) $pdo->lastInsertId();

    // Link to logged-in user if session exists.
    if (!empty($_SESSION['user_id'])) {
        $pdo->prepare('UPDATE registrations SET user_id = :uid WHERE id = :id')
            ->execute([':uid' => $_SESSION['user_id'], ':id' => $registrationId]);
    }

    // Insert photo into registration_photos (sort_order 0).
    $pdo->prepare(
        'INSERT INTO registration_photos (registration_id, photo_path, sort_order) VALUES (:rid, :path, 0)'
    )->execute([':rid' => $registrationId, ':path' => $photoPath]);

    // Confirmation email, only if they gave an (already validated) email.
    // Never fails the registration — mail problems are just logged.
    $confirmEmail = trim($_POST['email'] ?? '');
    if ($confirmEmail !== '') {
        send_registration_confirmation($confirmEmail, (string) $_POST['name'], $registrationId);
    }

    http_response_code(201);
    echo json_encode(['id' => $registrationId]);
} catch (Throwable $e) {
    error_log('registration insert failed: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode(['errors' => ['form' => 'err_generic']]);
}

/**
 * Sends the "we've received your proposal" email after a registration.
 * Same sending style as api/signup.php (PHP mail(), plain text, UTF-8,
 * no-reply). Contact is phone/WhatsApp only, so replies aren't invited.
 */
function send_registration_confirmation(string $email, string $name, int $registrationId): void {
    $contact = require __DIR__ . '/contact.php';
    try {
        $name    = trim(preg_replace('/[\r\n]+/', ' ', $name));
        $subject = "We've received your proposal (#{$registrationId}) - Magul Sakwala";
        $message = "Hello {$name},\r\n\r\n"
                 . "Thank you for registering with Magul Sakwala. We've received your marriage proposal.\r\n\r\n"
                 . "Your reference number: #{$registrationId}\r\n\r\n"
                 . "Our team reviews every proposal personally and privately. Nothing you submitted is shown publicly. "
                 . "We'll contact you by phone once your profile has been reviewed.\r\n\r\n"
                 . "Questions? Please call or message us (this email address doesn't accept replies):\r\n"
                 . "Hotline: " . $contact['phone_display'] . "\r\n"
                 . "WhatsApp: " . $contact['whatsapp_url'] . "\r\n\r\n"
                 . "Please quote your reference number #{$registrationId} when you contact us.\r\n\r\n"
                 . "— The Magul Sakwala Team";
        $headers = implode("\r\n", [
            'From: Magul Sakwala <no-reply@magulsakwala.lk>',
            'Reply-To: no-reply@magulsakwala.lk',
            'Content-Type: text/plain; charset=UTF-8',
            'X-Mailer: PHP/' . PHP_VERSION,
        ]);

        if (!mail($email, $subject, $message, $headers)) {
            error_log('register: confirmation mail() failed for registration_id=' . $registrationId);
        }
    } catch (Throwable $e) {
        error_log('register: confirmation mail error for registration_id=' . $registrationId . ': ' . $e->getMessage());
    }
}
