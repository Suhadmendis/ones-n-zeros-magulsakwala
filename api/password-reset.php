<?php
require __DIR__ . '/db.php';
require __DIR__ . '/auth_helpers.php';
require __DIR__ . '/rate_limit.php';

header('Content-Type: application/json');
header('Cache-Control: no-store');
header('Pragma: no-cache');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['errors' => ['form' => 'err_generic']], 405);
}

$body = json_decode(file_get_contents('php://input'), true) ?? [];

// Separate budgets for requesting a link and for submitting a token.
$action = array_key_exists('token', $body) ? 'reset-submit' : 'reset-request';
if (!rate_limit_hit($action . ':' . client_ip(), 5, 900)) {
    header('Retry-After: 900');
    json_response(['errors' => ['form' => 'too_many_attempts']], 429);
}

// Ensure the password_resets table exists (self-contained, not in migrate.php).
function ensure_password_resets_table(PDO $pdo): void {
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS password_resets (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT NOT NULL,
            token VARCHAR(64) NOT NULL UNIQUE,
            expires_at DATETIME NOT NULL,
            used TINYINT NOT NULL DEFAULT 0,
            INDEX idx_token (token),
            INDEX idx_user_id (user_id)
        ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci
    ");
}

try {
    $pdo = db_connect();
    ensure_password_resets_table($pdo);

    // -----------------------------------------------------------------------
    // Step 2: token + password supplied → reset the password.
    // -----------------------------------------------------------------------
    if (array_key_exists('token', $body)) {
        $token    = trim((string) ($body['token'] ?? ''));
        $password = (string) ($body['password'] ?? '');

        if ($token === '') {
            json_response(['errors' => ['token' => 'token_invalid']], 422);
        }

        // Validate password complexity.
        if (strlen($password) < 8) {
            json_response(['errors' => ['password' => 'password_weak']], 422);
        }
        if (strlen($password) > 128) {
            json_response(['errors' => ['password' => 'password_too_long']], 422);
        }
        if (!preg_match('/[A-Za-z]/', $password) || !preg_match('/[0-9]/', $password)) {
            json_response(['errors' => ['password' => 'password_weak']], 422);
        }

        // Look up the token (stored as SHA-256 hash).
        $stmt = $pdo->prepare(
            'SELECT id, user_id, expires_at, used FROM password_resets WHERE token = :token LIMIT 1'
        );
        $stmt->execute([':token' => hash('sha256', $token)]);
        $row = $stmt->fetch();

        if (!$row || (int) $row['used'] !== 0 || strtotime($row['expires_at']) < time()) {
            json_response(['errors' => ['token' => 'token_invalid']], 422);
        }

        // Update the user's password and mark the token as used in a transaction.
        $pdo->beginTransaction();

        $update = $pdo->prepare('UPDATE users SET password_hash = :hash WHERE id = :id');
        $update->execute([
            ':hash' => password_hash($password, PASSWORD_DEFAULT),
            ':id'   => (int) $row['user_id'],
        ]);

        $mark = $pdo->prepare('UPDATE password_resets SET used = 1 WHERE id = :id');
        $mark->execute([':id' => (int) $row['id']]);

        $pdo->commit();

        json_response(['ok' => true]);
    }

    // -----------------------------------------------------------------------
    // Step 1: email supplied → generate token and "send" reset link.
    // -----------------------------------------------------------------------
    $email = trim((string) ($body['email'] ?? ''));

    // Always return ok — do not leak whether the email exists.
    if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        json_response(['ok' => true]);
    }

    $stmt = $pdo->prepare('SELECT id FROM users WHERE email = :email LIMIT 1');
    $stmt->execute([':email' => $email]);
    $user = $stmt->fetch();

    // Cap mail per address (3/hour) so one inbox can't be flooded from many IPs.
    if ($user && rate_limit_hit('reset-mail:' . strtolower($email), 3, 3600)) {
        $userId  = (int) $user['id'];
        $token   = bin2hex(random_bytes(32)); // 64-char hex string
        $expires = date('Y-m-d H:i:s', time() + 3600); // 1 hour from now

        $insert = $pdo->prepare(
            'INSERT INTO password_resets (user_id, token, expires_at) VALUES (:user_id, :token, :expires_at)'
        );
        $insert->execute([
            ':user_id'    => $userId,
            ':token'      => hash('sha256', $token),
            ':expires_at' => $expires,
        ]);

        $resetUrl = 'https://magulsakwala.lk/forgot-password?token=' . urlencode($token);
        $subject  = 'Reset your Magul Sakwala password';
        $message  = "Hello,\r\n\r\n"
                  . "We received a request to reset the password for your Magul Sakwala account.\r\n\r\n"
                  . "Click the link below to choose a new password:\r\n\r\n"
                  . "{$resetUrl}\r\n\r\n"
                  . "This link expires in 1 hour.\r\n\r\n"
                  . "If you did not request a password reset, you can safely ignore this email.\r\n\r\n"
                  . "— The Magul Sakwala Team";
        $headers  = implode("\r\n", [
            'From: Magul Sakwala <no-reply@magulsakwala.lk>',
            'Reply-To: no-reply@magulsakwala.lk',
            'Content-Type: text/plain; charset=UTF-8',
            'X-Mailer: PHP/' . PHP_VERSION,
        ]);
        $sent = mail($email, $subject, $message, $headers);
        if (!$sent) {
            error_log('password-reset: mail() failed for user_id=' . $userId . ' email=' . $email);
        }
    }

    json_response(['ok' => true]);

} catch (Throwable $e) {
    error_log('password-reset failed: ' . $e->getMessage());
    json_response(['errors' => ['form' => 'err_generic']], 500);
}
