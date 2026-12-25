<?php

declare(strict_types=1);

date_default_timezone_set('UTC');

$configFile = dirname(__DIR__) . '/config/config.php';
$envFile = dirname(__DIR__) . '/.env';
if (!is_file($configFile) && !is_file($envFile)) {
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['error' => 'config/config.php or .env is missing']);
    exit;
}

require_once __DIR__ . '/config_loader.php';
$config = yd_load_config($configFile);
if (!is_array($config)) {
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['error' => 'invalid config']);
    exit;
}

require_once __DIR__ . '/http.php';
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/security.php';
require_once __DIR__ . '/auth.php';
require_once __DIR__ . '/sync_rows.php';
require_once __DIR__ . '/license.php';

cors($config);
