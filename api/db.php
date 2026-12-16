<?php

function db_connect(): PDO {
    static $pdo = null;
    if ($pdo !== null) {
        return $pdo;
    }

    $config = require __DIR__ . '/config.php';

    $dsn = sprintf(
        'mysql:host=%s;port=%d;dbname=%s;charset=utf8mb4',
        $config['db_host'],
        $config['db_port'],
        $config['db_name']
    );

    $pdo = new PDO($dsn, $config['db_user'], $config['db_pass'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);

    return $pdo;
}

function ensure_schema(PDO $pdo): void {
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS registrations (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            email VARCHAR(255) NULL,
            phone VARCHAR(30) NOT NULL,
            gender VARCHAR(20) NOT NULL,
            dob DATE NOT NULL,
            district VARCHAR(100) NOT NULL,
            birth_time TIME NULL,
            photo_path VARCHAR(255) NOT NULL,
            user_id INT NULL,
            height VARCHAR(20) NULL,
            education VARCHAR(100) NULL,
            occupation VARCHAR(100) NULL,
            religion VARCHAR(50) NULL,
            caste VARCHAR(50) NULL,
            civil_status VARCHAR(30) NULL,
            about_me TEXT NULL,
            partner_expectations TEXT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ");

    $cols = $pdo->query("SHOW COLUMNS FROM registrations")->fetchAll(PDO::FETCH_COLUMN);
    if (!in_array('phone', $cols, true)) {
        $pdo->exec("ALTER TABLE registrations ADD COLUMN phone VARCHAR(30) NOT NULL DEFAULT '' AFTER email");
    }
    // Make birth_time nullable on existing deployments that created it NOT NULL.
    $btRow = $pdo->query("SHOW COLUMNS FROM registrations LIKE 'birth_time'")->fetch();
    if ($btRow && stripos($btRow['Null'], 'NO') !== false) {
        $pdo->exec("ALTER TABLE registrations MODIFY COLUMN birth_time TIME NULL");
    }
    if (!in_array('user_id', $cols, true)) {
        $pdo->exec("ALTER TABLE registrations ADD COLUMN user_id INT NULL AFTER photo_path");
    }
    foreach (['height VARCHAR(20)', 'education VARCHAR(100)', 'occupation VARCHAR(100)',
              'religion VARCHAR(50)', 'caste VARCHAR(50)', 'civil_status VARCHAR(30)',
              'about_me TEXT', 'partner_expectations TEXT'] as $colDef) {
        $colName = explode(' ', $colDef)[0];
        if (!in_array($colName, $cols, true)) {
            $pdo->exec("ALTER TABLE registrations ADD COLUMN {$colDef} NULL");
        }
    }

    $pdo->exec("
        CREATE TABLE IF NOT EXISTS users (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            email VARCHAR(255) NOT NULL UNIQUE,
            password_hash VARCHAR(255) NULL,
            google_id VARCHAR(255) NULL UNIQUE,
            avatar_url VARCHAR(500) NULL,
            email_verified TINYINT(1) NOT NULL DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci
    ");

    // Add email_verified column to existing deployments that pre-date it.
    $userCols = $pdo->query("SHOW COLUMNS FROM users")->fetchAll(PDO::FETCH_COLUMN);
    if (!in_array('email_verified', $userCols, true)) {
        $pdo->exec("ALTER TABLE users ADD COLUMN email_verified TINYINT(1) NOT NULL DEFAULT 0 AFTER avatar_url");
    }

    $pdo->exec("
        CREATE TABLE IF NOT EXISTS email_verification_tokens (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT NOT NULL,
            token VARCHAR(64) NOT NULL UNIQUE,
            expires_at DATETIME NOT NULL,
            used TINYINT(1) NOT NULL DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            INDEX idx_token (token),
            INDEX idx_user_id (user_id)
        ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci
    ");

    $pdo->exec("
        CREATE TABLE IF NOT EXISTS web_vitals (
            id INT AUTO_INCREMENT PRIMARY KEY,
            metric VARCHAR(10) NOT NULL,
            value DOUBLE NOT NULL,
            rating VARCHAR(20) NULL,
            page VARCHAR(255) NOT NULL,
            navigation_type VARCHAR(30) NULL,
            user_agent VARCHAR(500) NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            INDEX idx_metric_page (metric, page)
        )
    ");

    $pdo->exec("
        CREATE TABLE IF NOT EXISTS registration_photos (
            id INT AUTO_INCREMENT PRIMARY KEY,
            registration_id INT NOT NULL,
            photo_path VARCHAR(255) NOT NULL,
            sort_order TINYINT NOT NULL DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            INDEX idx_registration_id (registration_id)
        ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci
    ");

    $pdo->exec("
        CREATE TABLE IF NOT EXISTS terms (
            id INT AUTO_INCREMENT PRIMARY KEY,
            order_num TINYINT NOT NULL DEFAULT 0,
            content_en TEXT NOT NULL,
            content_si TEXT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci
    ");

    $pdo->exec("
        CREATE TABLE IF NOT EXISTS content (
            id INT AUTO_INCREMENT PRIMARY KEY,
            page VARCHAR(50) NOT NULL,
            section VARCHAR(50) NOT NULL,
            `key` VARCHAR(80) NOT NULL,
            content_en TEXT NOT NULL,
            content_si TEXT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            UNIQUE KEY page_section_key (page, section, `key`)
        ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci
    ");
}
