<?php
require __DIR__ . '/db.php';
require __DIR__ . '/auth_helpers.php';

header('Content-Type: application/json');
start_session();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['errors' => ['form' => 'err_generic']], 405);
}

$body = json_decode(file_get_contents('php://input'), true) ?? [];

$name = trim($body['name'] ?? '');
$email = trim($body['email'] ?? '');
$password = (string) ($body['password'] ?? '');

$errors = [];
if ($name === '') {
    $errors['name'] = 'name_required';
} elseif (strlen($name) < 2) {
    $errors['name'] = 'name_too_short';
} elseif (strlen($name) > 80) {
    $errors['name'] = 'name_too_long';
}
if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || !preg_match('/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/', $email) || strlen($email) > 254) {
    $errors['email'] = 'email_invalid';
}
if (strlen($password) < 8) {
    $errors['password'] = 'password_min_length';
} elseif (strlen($password) > 128) {
    $errors['password'] = 'password_too_long';
} elseif (!preg_match('/[A-Za-z]/', $password) || !preg_match('/[0-9]/', $password)) {
    $errors['password'] = 'password_weak';
}

if (count($errors) > 0) {
    $is_422 = isset($errors['password']) && $errors['password'] === 'password_weak'
           || isset($errors['name']) && in_array($errors['name'], ['name_too_short', 'name_too_long'], true);
    json_response(['errors' => $errors], $is_422 ? 422 : 400);
}

try {
    $pdo = db_connect();
    ensure_schema($pdo);

    $existing = $pdo->prepare('SELECT id FROM users WHERE email = :email');
    $existing->execute([':email' => $email]);
    if ($existing->fetch()) {
        json_response(['errors' => ['email' => 'email_taken']], 409);
    }

    $stmt = $pdo->prepare(
        'INSERT INTO users (name, email, password_hash, email_verified) VALUES (:name, :email, :password_hash, 0)'
    );
    $stmt->execute([
        ':name'          => $name,
        ':email'         => $email,
        ':password_hash' => password_hash($password, PASSWORD_DEFAULT),
    ]);
    $userId = (int) $pdo->lastInsertId();

    // Generate a 24-hour email-verification token.
    $token   = bin2hex(random_bytes(32));
    $expires = date('Y-m-d H:i:s', time() + 86400);

    $ins = $pdo->prepare(
        'INSERT INTO email_verification_tokens (user_id, token, expires_at) VALUES (:user_id, :token, :expires_at)'
    );
    $ins->execute([
        ':user_id'    => $userId,
        ':token'      => hash('sha256', $token),
        ':expires_at' => $expires,
    ]);

    // Send verification email via PHP mail().
    $verifyUrl = 'https://magulsakwala.lk/verify-email?token=' . urlencode($token);
    $to        = $email;
    $subject   = 'Verify your Magul Sakwala account';
    $message   = "Hello {$name},\r\n\r\n"
               . "Please verify your email address by clicking the link below:\r\n\r\n"
               . "{$verifyUrl}\r\n\r\n"
               . "This link expires in 24 hours.\r\n\r\n"
               . "If you did not create an account, you can ignore this email.\r\n\r\n"
               . "— The Magul Sakwala Team";
    $headers   = implode("\r\n", [
        'From: Magul Sakwala <no-reply@magulsakwala.lk>',
        'Reply-To: no-reply@magulsakwala.lk',
        'Content-Type: text/plain; charset=UTF-8',
        'X-Mailer: PHP/' . PHP_VERSION,
    ]);

    $sent = mail($to, $subject, $message, $headers);
    if (!$sent) {
        // Log but don't fail the request — user can request resend later.
        error_log('signup: mail() failed for user_id=' . $userId . ' email=' . $email);
    }

    // Do NOT start a session — user must verify email before logging in.
    json_response(['ok' => true, 'verify' => true], 201);
} catch (Throwable $e) {
    error_log('signup failed: ' . $e->getMessage());
    json_response(['errors' => ['form' => 'err_generic']], 500);
}
