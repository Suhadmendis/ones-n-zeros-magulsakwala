<?php
require __DIR__ . '/db.php';
require __DIR__ . '/auth_helpers.php';

header('Content-Type: application/json');
header('Cache-Control: no-store');
header('Pragma: no-cache');

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    json_response(['ok' => false, 'error' => 'method_not_allowed'], 405);
}

$token = trim($_GET['token'] ?? '');

if ($token === '') {
    json_response(['ok' => false, 'error' => 'token_invalid'], 400);
}

$pdo = null;
try {
    $pdo = db_connect();
    ensure_schema($pdo);

    $stmt = $pdo->prepare(
        'SELECT id, user_id, expires_at, used FROM email_verification_tokens WHERE token = :token LIMIT 1'
    );
    $stmt->execute([':token' => hash('sha256', $token)]);
    $row = $stmt->fetch();

    if (!$row) {
        json_response(['ok' => false, 'error' => 'token_invalid'], 422);
    }
    if ((int) $row['used'] !== 0) {
        json_response(['ok' => false, 'error' => 'token_already_used'], 422);
    }
    if (strtotime($row['expires_at']) < time()) {
        json_response(['ok' => false, 'error' => 'token_expired'], 422);
    }

    $pdo->beginTransaction();

    $markUser = $pdo->prepare('UPDATE users SET email_verified = 1 WHERE id = :id');
    $markUser->execute([':id' => (int) $row['user_id']]);

    $markToken = $pdo->prepare('UPDATE email_verification_tokens SET used = 1 WHERE id = :id');
    $markToken->execute([':id' => (int) $row['id']]);

    $pdo->commit();

    json_response(['ok' => true]);
} catch (Throwable $e) {
    if ($pdo !== null && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    error_log('verify-email failed: ' . $e->getMessage());
    json_response(['ok' => false, 'error' => 'err_generic'], 500);
}
