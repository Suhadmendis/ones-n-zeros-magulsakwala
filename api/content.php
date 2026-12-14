<?php
require __DIR__ . '/db.php';

header('Content-Type: application/json');

try {
    $pdo = db_connect();
    $stmt = $pdo->query('SELECT page, section, `key`, content_en, content_si FROM content');

    $content = [];
    foreach ($stmt as $row) {
        $content[$row['page']][$row['section']][$row['key']] = [
            'en' => $row['content_en'],
            'si' => $row['content_si'],
        ];
    }

    // Merge fallback so any keys added to the JSON but not yet synced to DB are served
    $fallback_path = __DIR__ . '/content-fallback.json';
    if (file_exists($fallback_path)) {
        $fallback = json_decode(file_get_contents($fallback_path), true) ?: [];
        $content = array_replace_recursive($fallback, $content);
    }

    header('Cache-Control: public, max-age=300, stale-while-revalidate=600');
    echo json_encode($content);
} catch (Throwable $e) {
    error_log('content fetch failed: ' . $e->getMessage());
    // Serve static fallback so the site renders even when DB is unreachable
    $fallback = __DIR__ . '/content-fallback.json';
    if (file_exists($fallback)) {
        header('Cache-Control: public, max-age=60');
        echo file_get_contents($fallback);
    } else {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to load content']);
    }
}
