<?php
require __DIR__ . '/db.php';
require __DIR__ . '/auth_helpers.php';

header('Content-Type: application/json');
header('Cache-Control: no-store');
header('Pragma: no-cache');
start_session();

$districts = [
    'Ampara', 'Anuradhapura', 'Badulla', 'Batticaloa', 'Colombo',
    'Galle', 'Gampaha', 'Hambantota', 'Jaffna', 'Kalutara',
    'Kandy', 'Kegalle', 'Kilinochchi', 'Kurunegala', 'Mannar',
    'Matale', 'Matara', 'Monaragala', 'Mullaitivu', 'Nuwara Eliya',
    'Polonnaruwa', 'Puttalam', 'Ratnapura', 'Trincomalee', 'Vavuniya',
];

if (empty($_SESSION['user_id'])) {
    json_response(['error' => 'unauthenticated'], 401);
}

$uid = (int) $_SESSION['user_id'];

try {
    $pdo = db_connect();
} catch (Throwable $e) {
    error_log('profile db_connect failed: ' . $e->getMessage());
    json_response(['errors' => ['form' => 'err_generic']], 500);
}

/**
 * Find the registration for the current user.
 * First tries user_id FK, then falls back to email match.
 */
function find_registration(PDO $pdo, int $uid): ?array {
    $stmt = $pdo->prepare('SELECT * FROM registrations WHERE user_id = :uid LIMIT 1');
    $stmt->execute([':uid' => $uid]);
    $reg = $stmt->fetch();
    if ($reg) {
        return $reg;
    }

    // Fallback: match by email (links guest registrations).
    $stmt = $pdo->prepare(
        'SELECT * FROM registrations WHERE email = (SELECT email FROM users WHERE id = :uid) LIMIT 1'
    );
    $stmt->execute([':uid' => $uid]);
    $reg = $stmt->fetch();
    return $reg ?: null;
}

function fetch_photos(PDO $pdo, int $registrationId): array {
    $stmt = $pdo->prepare(
        'SELECT id, photo_path, sort_order FROM registration_photos
         WHERE registration_id = :rid ORDER BY sort_order ASC'
    );
    $stmt->execute([':rid' => $registrationId]);
    return $stmt->fetchAll();
}

// ---- GET ----------------------------------------------------------------

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    try {
        $reg = find_registration($pdo, $uid);

        if (!$reg) {
            json_response(['registration' => null]);
        }

        $reg['photos'] = fetch_photos($pdo, (int) $reg['id']);
        json_response(['registration' => $reg]);
    } catch (Throwable $e) {
        error_log('profile GET failed: ' . $e->getMessage());
        json_response(['errors' => ['form' => 'err_generic']], 500);
    }
}

// ---- PUT ----------------------------------------------------------------

if ($_SERVER['REQUEST_METHOD'] === 'PUT') {
    try {
        $reg = find_registration($pdo, $uid);

        if (!$reg) {
            json_response(['error' => 'not_found'], 404);
        }

        $body = json_decode(file_get_contents('php://input'), true) ?? [];

        $allowed = [
            'name', 'phone', 'gender', 'dob', 'district', 'birth_time',
            'height', 'education', 'occupation', 'religion', 'caste',
            'civil_status', 'about_me', 'partner_expectations',
        ];

        $errors = [];

        // Validate fields that are present in the body.
        if (array_key_exists('name', $body)) {
            $name = trim($body['name'] ?? '');
            if (strlen($name) < 2 || strlen($name) > 80) {
                $errors['name'] = 'name_invalid';
            }
        }

        if (array_key_exists('phone', $body)) {
            $phone = trim($body['phone'] ?? '');
            if ($phone === '') {
                $errors['phone'] = 'phone_required';
            }
        }

        if (array_key_exists('dob', $body) && $body['dob'] !== null && $body['dob'] !== '') {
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

        if (array_key_exists('district', $body) && $body['district'] !== null && $body['district'] !== '') {
            if (!in_array($body['district'], $districts, true)) {
                $errors['district'] = 'district_invalid';
            }
        }

        if (array_key_exists('birth_time', $body) && $body['birth_time'] !== null && $body['birth_time'] !== '') {
            if (!preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', $body['birth_time'])) {
                $errors['birth_time'] = 'birth_time_invalid';
            }
        }

        if (array_key_exists('civil_status', $body)) {
            $cs = $body['civil_status'] ?? '';
            if ($cs !== null && !in_array($cs, ['Single', 'Divorced', 'Widowed', ''], true)) {
                $errors['civil_status'] = 'civil_status_invalid';
            }
        }

        if (count($errors) > 0) {
            json_response(['errors' => $errors], 400);
        }

        // Build SET clause from allowed fields that are present.
        $sets = [];
        $params = [':id' => (int) $reg['id']];
        foreach ($allowed as $field) {
            if (array_key_exists($field, $body)) {
                $sets[] = "`$field` = :$field";
                $params[":$field"] = ($body[$field] === '') ? null : $body[$field];
            }
        }

        if (empty($sets)) {
            // Nothing to update — return current row with photos.
            $reg['photos'] = fetch_photos($pdo, (int) $reg['id']);
            json_response(['ok' => true, 'registration' => $reg]);
        }

        $sql = 'UPDATE registrations SET ' . implode(', ', $sets) . ' WHERE id = :id';
        $pdo->prepare($sql)->execute($params);

        // Also set user_id on the row if it isn't set yet (email-fallback match).
        if (empty($reg['user_id'])) {
            $pdo->prepare('UPDATE registrations SET user_id = :uid WHERE id = :id')
                ->execute([':uid' => $uid, ':id' => (int) $reg['id']]);
        }

        // Re-fetch updated row.
        $stmt = $pdo->prepare('SELECT * FROM registrations WHERE id = :id');
        $stmt->execute([':id' => (int) $reg['id']]);
        $updated = $stmt->fetch();
        $updated['photos'] = fetch_photos($pdo, (int) $reg['id']);

        json_response(['ok' => true, 'registration' => $updated]);
    } catch (Throwable $e) {
        error_log('profile PUT failed: ' . $e->getMessage());
        json_response(['errors' => ['form' => 'err_generic']], 500);
    }
}

// ---- Unsupported method -------------------------------------------------

json_response(['error' => 'method_not_allowed'], 405);
