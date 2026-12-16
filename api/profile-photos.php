<?php
require __DIR__ . '/db.php';
require __DIR__ . '/auth_helpers.php';
require __DIR__ . '/rate_limit.php';

header('Content-Type: application/json');
header('Cache-Control: no-store');
header('Pragma: no-cache');
start_session();

if (empty($_SESSION['user_id'])) {
    json_response(['error' => 'unauthenticated'], 401);
}

$uid = (int) $_SESSION['user_id'];

try {
    $pdo = db_connect();
} catch (Throwable $e) {
    error_log('profile-photos db_connect failed: ' . $e->getMessage());
    json_response(['errors' => ['form' => 'err_generic']], 500);
}

/**
 * Find the registration for the current user (user_id FK first, email fallback).
 */
function find_registration(PDO $pdo, int $uid): ?array {
    $stmt = $pdo->prepare('SELECT * FROM registrations WHERE user_id = :uid LIMIT 1');
    $stmt->execute([':uid' => $uid]);
    $reg = $stmt->fetch();
    if ($reg) {
        return $reg;
    }

    $stmt = $pdo->prepare(
        'SELECT * FROM registrations WHERE email = (SELECT email FROM users WHERE id = :uid) LIMIT 1'
    );
    $stmt->execute([':uid' => $uid]);
    $reg = $stmt->fetch();
    return $reg ?: null;
}

// ---- POST — upload a new photo ------------------------------------------

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    try {
        $reg = find_registration($pdo, $uid);
        if (!$reg) {
            json_response(['error' => 'registration_not_found'], 404);
        }

        $rid = (int) $reg['id'];

        // Count existing photos.
        $countStmt = $pdo->prepare('SELECT COUNT(*) FROM registration_photos WHERE registration_id = :rid');
        $countStmt->execute([':rid' => $rid]);
        $photoCount = (int) $countStmt->fetchColumn();

        if ($photoCount >= 4) {
            json_response(['error' => 'max_photos_reached'], 400);
        }

        // 10 uploads per user per hour.
        if (!rate_limit_hit('photo-upload:' . $uid, 10, 3600)) {
            header('Retry-After: 3600');
            json_response(['errors' => ['form' => 'too_many_attempts']], 429);
        }

        $photo = $_FILES['photo'] ?? null;
        if (!$photo || ($photo['error'] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_NO_FILE || empty($photo['tmp_name'])) {
            json_response(['errors' => ['photo' => 'photo_required']], 400);
        }
        if (($photo['error'] ?? 0) !== UPLOAD_ERR_OK) {
            json_response(['errors' => ['photo' => 'photo_invalid']], 400);
        }

        // Validate MIME type via finfo (more reliable than $_FILES['type']).
        $finfo = new finfo(FILEINFO_MIME_TYPE);
        $mime = $finfo->file($photo['tmp_name']);
        if (!in_array($mime, ['image/jpeg', 'image/png', 'image/webp'], true)) {
            json_response(['errors' => ['photo' => 'photo_type']], 400);
        }

        if (($photo['size'] ?? 0) > 5 * 1024 * 1024) {
            json_response(['errors' => ['photo' => 'photo_too_large']], 400);
        }
        if (($photo['size'] ?? 0) === 0) {
            json_response(['errors' => ['photo' => 'photo_empty']], 400);
        }

        // Dimension cap: reject images larger than 8000px in either direction.
        $imgInfo = @getimagesize($photo['tmp_name']);
        if (!$imgInfo || $imgInfo[0] > 8000 || $imgInfo[1] > 8000) {
            json_response(['errors' => ['photo' => 'photo_dimensions']], 400);
        }

        // Derive extension from verified MIME, not the original filename.
        $mimeToExt = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];
        $ext = $mimeToExt[$mime] ?? 'jpg';
        $filename = bin2hex(random_bytes(16)) . '.' . $ext;
        $dest = __DIR__ . '/uploads/' . $filename;

        if (!move_uploaded_file($photo['tmp_name'], $dest)) {
            json_response(['errors' => ['photo' => 'photo_upload_failed']], 500);
        }

        // next sort_order = current max + 1.
        $maxStmt = $pdo->prepare(
            'SELECT COALESCE(MAX(sort_order), -1) FROM registration_photos WHERE registration_id = :rid'
        );
        $maxStmt->execute([':rid' => $rid]);
        $sortOrder = (int) $maxStmt->fetchColumn() + 1;

        $insStmt = $pdo->prepare(
            'INSERT INTO registration_photos (registration_id, photo_path, sort_order) VALUES (:rid, :path, :sort)'
        );
        $insStmt->execute([':rid' => $rid, ':path' => $filename, ':sort' => $sortOrder]);
        $photoId = (int) $pdo->lastInsertId();

        json_response([
            'ok' => true,
            'photo' => ['id' => $photoId, 'photo_path' => $filename, 'sort_order' => $sortOrder],
        ], 201);
    } catch (Throwable $e) {
        error_log('profile-photos POST failed: ' . $e->getMessage());
        json_response(['errors' => ['form' => 'err_generic']], 500);
    }
}

// ---- DELETE — remove a photo --------------------------------------------

if ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
    try {
        $photoId = isset($_GET['id']) ? (int) $_GET['id'] : 0;
        if ($photoId <= 0) {
            json_response(['error' => 'id_required'], 400);
        }

        $reg = find_registration($pdo, $uid);
        if (!$reg) {
            json_response(['error' => 'registration_not_found'], 404);
        }

        $rid = (int) $reg['id'];

        // Confirm photo belongs to this registration.
        $photoStmt = $pdo->prepare(
            'SELECT * FROM registration_photos WHERE id = :id AND registration_id = :rid'
        );
        $photoStmt->execute([':id' => $photoId, ':rid' => $rid]);
        $photoRow = $photoStmt->fetch();

        if (!$photoRow) {
            json_response(['error' => 'photo_not_found'], 404);
        }

        // Delete file from disk.
        $filePath = __DIR__ . '/uploads/' . $photoRow['photo_path'];
        if (file_exists($filePath)) {
            @unlink($filePath);
        }

        // Delete DB row.
        $pdo->prepare('DELETE FROM registration_photos WHERE id = :id')->execute([':id' => $photoId]);

        json_response(['ok' => true]);
    } catch (Throwable $e) {
        error_log('profile-photos DELETE failed: ' . $e->getMessage());
        json_response(['errors' => ['form' => 'err_generic']], 500);
    }
}

// ---- Unsupported method -------------------------------------------------

json_response(['error' => 'method_not_allowed'], 405);
