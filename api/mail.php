<?php
/**
 * Thin wrapper around PHP mail() that applies consistent headers for all
 * transactional email sent by this application.
 *
 * Usage:
 *   send_mail('user@example.com', 'Subject', "Plain-text body\r\n", 'context-label');
 *
 * Returns true on success, false on failure. Failures are logged but never
 * thrown — callers decide whether to surface them to the user.
 */
function send_mail(string $to, string $subject, string $message, string $context = 'mail'): bool {
    $headers = implode("\r\n", [
        'From: Magul Sakwala <no-reply@magulsakwala.lk>',
        'Reply-To: no-reply@magulsakwala.lk',
        'Content-Type: text/plain; charset=UTF-8',
        'X-Mailer: PHP/' . PHP_VERSION,
    ]);

    $sent = mail($to, $subject, $message, $headers);
    if (!$sent) {
        error_log($context . ': mail() failed to ' . $to);
    }
    return $sent;
}
