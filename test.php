<?php
require_once __DIR__ . '/api/db.php';

try {
    $pdo = db_connect();
    echo "Connection successful";
} catch (Exception $e) {
    echo "Connection failed: " . $e->getMessage();
}
?>
