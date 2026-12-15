<?php
// CLI only — never reachable over HTTP (deployed with the rest of api/).
if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}
header('Content-Type: application/json');

require_once __DIR__ . '/db.php';

try {
    $pdo = db_connect();

    $tables = $pdo->query("SHOW TABLES")->fetchAll(PDO::FETCH_COLUMN);

    $result = [];
    foreach ($tables as $table) {
        $count = $pdo->query("SELECT COUNT(*) FROM `$table`")->fetchColumn();

        $columns = $pdo->query("SHOW COLUMNS FROM `$table`")->fetchAll();

        $result[$table] = [
            'row_count' => (int) $count,
            'columns'   => array_map(fn($c) => [
                'name' => $c['Field'],
                'type' => $c['Type'],
                'null' => $c['Null'],
                'key'  => $c['Key'],
            ], $columns),
        ];
    }

    echo json_encode([
        'ok'     => true,
        'host'   => (require __DIR__ . '/config.php')['db_host'],
        'db'     => (require __DIR__ . '/config.php')['db_name'],
        'tables' => $result,
    ], JSON_PRETTY_PRINT);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => $e->getMessage()]);
}
