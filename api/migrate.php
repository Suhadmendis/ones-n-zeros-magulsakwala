<?php
// CLI only — never reachable over HTTP (deployed with the rest of api/).
if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}
// Run once after deploy: php migrate.php
require __DIR__ . '/db.php';

$pdo = db_connect();
ensure_schema($pdo);

echo "Schema ensured.\n";
