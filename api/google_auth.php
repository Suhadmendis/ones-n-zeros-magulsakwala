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

// 10 Google auth attempts per IP per 15 minutes.
if (!rate_limit_hit('google-auth:' . client_ip(), 10, 900)) {
    header('Retry-After: 900');
    json_response(['errors' => ['form' => 'too_many_attempts']], 429);
}

$body = json_decode(file_get_contents('php://input'), true) ?? [];
$credential = $body['credential'] ?? '';

if ($credential === '') {
    json_response(['errors' => ['form' => 'err_generic']], 400);
}

try {
    $config = require __DIR__ . '/config.php';

    $tokenInfo = @file_get_contents(
        'https://oauth2.googleapis.com/tokeninfo?id_token=' . urlencode($credential)
    );
    $payload = $tokenInfo ? json_decode($tokenInfo, true) : null;

    $validIss = ['accounts.google.com', 'https://accounts.google.com'];
    if (
        !$payload
        || empty($payload['aud'])
        || $payload['aud'] !== $config['google_client_id']
        || empty($payload['iss'])
        || !in_array($payload['iss'], $validIss, true)
        || empty($payload['email_verified'])
        || ($payload['email_verified'] !== true && $payload['email_verified'] !== 'true')
    ) {
        json_response(['errors' => ['form' => 'google_verify_failed']], 401);
    }

    $googleId = $payload['sub'];
    $email = $payload['email'];
    $name = $payload['name'] ?? $email;
    $avatarUrl = $payload['picture'] ?? null;

    $pdo = db_connect();

    $stmt = $pdo->prepare('SELECT id FROM users WHERE google_id = :google_id');
    $stmt->execute([':google_id' => $googleId]);
    $user = $stmt->fetch();

    $merged = false;

    if ($user) {
        $userId = (int) $user['id'];
    } else {
        $stmt = $pdo->prepare('SELECT id FROM users WHERE email = :email');
        $stmt->execute([':email' => $email]);
        $existing = $stmt->fetch();

        if ($existing) {
            $userId = (int) $existing['id'];
            // Only merge if the authenticated session belongs to this exact account.
            // Blocking unauthenticated merges prevents account takeover via email match.
            if (empty($_SESSION['user_id']) || (int) $_SESSION['user_id'] !== $userId) {
                json_response(['errors' => ['form' => 'email_exists_use_password']], 409);
            }
            $update = $pdo->prepare(
                'UPDATE users SET google_id = :google_id, avatar_url = :avatar_url, email_verified = 1 WHERE id = :id'
            );
            $update->execute([
                ':google_id' => $googleId,
                ':avatar_url' => $avatarUrl,
                ':id' => $userId,
            ]);
            $merged = true;
        } else {
            $insert = $pdo->prepare(
                'INSERT INTO users (name, email, google_id, avatar_url, email_verified) VALUES (:name, :email, :google_id, :avatar_url, 1)'
            );
            $insert->execute([
                ':name' => $name,
                ':email' => $email,
                ':google_id' => $googleId,
                ':avatar_url' => $avatarUrl,
            ]);
            $userId = (int) $pdo->lastInsertId();
        }
    }

    session_regenerate_id(true);
    $_SESSION['user_id'] = $userId;
    $response = ['user' => current_user($pdo)];
    if ($merged) {
        $response['merged'] = true;
    }
    json_response($response);
} catch (Throwable $e) {
    error_log('google auth failed: ' . $e->getMessage());
    json_response(['errors' => ['form' => 'err_generic']], 500);
}
