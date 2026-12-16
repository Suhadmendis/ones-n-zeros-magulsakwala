<?php
require __DIR__ . '/db.php';
require __DIR__ . '/auth_helpers.php';
require __DIR__ . '/rate_limit.php';

header('Content-Type: application/json');
header('Cache-Control: no-store');
header('Pragma: no-cache');
start_session();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['errors' => ['form' => 'err_generic']], 405);
}

$body = json_decode(file_get_contents('php://input'), true) ?? [];

$email = trim($body['email'] ?? '');
$password = (string) ($body['password'] ?? '');

if ($email === '' || $password === '') {
    json_response(['errors' => ['form' => 'invalid_credentials']], 400);
}

// 5 tries per IP + email, 20 per IP overall, per 15 minutes.
$emailKey = 'login:' . client_ip() . ':' . strtolower($email);
if (!rate_limit_hit('login-ip:' . client_ip(), 20, 900) || !rate_limit_hit($emailKey, 5, 900)) {
    header('Retry-After: 900');
    json_response(['errors' => ['form' => 'too_many_attempts']], 429);
}

try {
    $pdo = db_connect();

    $stmt = $pdo->prepare('SELECT id, password_hash, email_verified FROM users WHERE email = :email');
    $stmt->execute([':email' => $email]);
    $user = $stmt->fetch();

    if (!$user) {
        json_response(['errors' => ['form' => 'invalid_credentials']], 401);
    }
    if (!$user['password_hash']) {
        json_response(['errors' => ['form' => 'use_google_login']], 401);
    }
    if (!password_verify($password, $user['password_hash'])) {
        json_response(['errors' => ['form' => 'invalid_credentials']], 401);
    }
    if ((int) $user['email_verified'] === 0) {
        json_response(['ok' => false, 'errors' => ['form' => 'email_not_verified']], 403);
    }

    rate_limit_clear($emailKey);
    session_regenerate_id(true);
    $_SESSION['user_id'] = (int) $user['id'];
    json_response(['user' => current_user($pdo)]);
} catch (Throwable $e) {
    error_log('login failed: ' . $e->getMessage());
    json_response(['errors' => ['form' => 'err_generic']], 500);
}
