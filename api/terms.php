<?php
ob_start();
ini_set('display_errors', 0);
error_reporting(0);
require __DIR__ . '/db.php';
ob_end_clean();

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

try {
    $pdo = db_connect();
    $stmt = $pdo->query(
        'SELECT id, order_num, content_en, content_si FROM terms WHERE active = 1 ORDER BY order_num ASC'
    );
    $terms = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode(['terms' => $terms], JSON_UNESCAPED_UNICODE);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Failed to load terms']);
}
