<?php
require __DIR__ . '/db.php';

header('Content-Type: application/json');

$slug   = $_GET['slug']   ?? null;
$locale = $_GET['locale'] ?? 'en';

// Only apply translations for non-English locales
$apply_translations = ($locale !== 'en');

$listing_cols = 'id, slug, title, meta_description, category, author, featured_image_url, featured_image_alt, intro, published_at, read_time_min';

function apply_translations(array $row, PDO $pdo, string $locale): array {
    $stmt = $pdo->prepare(
        'SELECT field, value FROM blog_post_translations WHERE post_id = ? AND locale = ?'
    );
    $stmt->execute([$row['id'], $locale]);
    foreach ($stmt as $t) {
        $row[$t['field']] = $t['value'];
    }
    return $row;
}

try {
    $pdo = db_connect();

    if ($slug) {
        $stmt = $pdo->prepare('SELECT * FROM blog_posts WHERE slug = ? AND is_published = 1 LIMIT 1');
        $stmt->execute([$slug]);
        $post = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$post) {
            http_response_code(404);
            echo json_encode(['error' => 'Post not found']);
            exit;
        }

        if ($apply_translations) {
            $post = apply_translations($post, $pdo, $locale);
        }

        header('Cache-Control: public, max-age=300, stale-while-revalidate=600');
        echo json_encode($post);
    } else {
        $stmt = $pdo->query(
            "SELECT $listing_cols FROM blog_posts WHERE is_published = 1 ORDER BY published_at DESC"
        );
        $posts = $stmt->fetchAll(PDO::FETCH_ASSOC);

        if ($apply_translations && count($posts) > 0) {
            $ids = implode(',', array_map('intval', array_column($posts, 'id')));
            $tstmt = $pdo->prepare(
                "SELECT post_id, field, value FROM blog_post_translations
                 WHERE post_id IN ($ids) AND locale = ? AND field IN ('title','meta_description','intro')"
            );
            $tstmt->execute([$locale]);

            $overrides = [];
            foreach ($tstmt as $t) {
                $overrides[$t['post_id']][$t['field']] = $t['value'];
            }

            foreach ($posts as &$p) {
                if (isset($overrides[$p['id']])) {
                    $p = array_merge($p, $overrides[$p['id']]);
                }
            }
            unset($p);
        }

        header('Cache-Control: public, max-age=300, stale-while-revalidate=600');
        echo json_encode($posts);
    }
} catch (Throwable $e) {
    error_log('blog fetch failed: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode(['error' => 'Failed to load blog posts']);
}
