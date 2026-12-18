<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

function get_db(): PDO
{
    static $pdo = null;
    if ($pdo !== null) {
        return $pdo;
    }

    try {
        $pdo = new PDO('sqlite:' . DB_PATH);
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
        // SQLite ignores FKs by default, we actually want them enforced
        $pdo->exec('PRAGMA foreign_keys = ON;');
        // WAL = fewer "database is locked" errors when two requests hit it at once (uploads + listing)
        $pdo->exec('PRAGMA journal_mode = WAL;');
    } catch (PDOException $e) {
        app_log('Failed to connect to SQLite database: ' . $e->getMessage());
        http_response_code(500);
        die('Database connection failed. Check storage/app.log');
    }

    return $pdo;
}
