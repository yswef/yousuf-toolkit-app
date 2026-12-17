<?php
// central config, everything else includes this first
declare(strict_types=1);

error_reporting(E_ALL);
ini_set('display_errors', '1'); // flip to 0 once this is live on the phone server
date_default_timezone_set('Asia/Riyadh');

define('BASE_PATH', dirname(__DIR__));
define('DB_PATH', BASE_PATH . '/storage/library.db');
define('UPLOAD_PATH', BASE_PATH . '/uploads/pdfs');
define('COVERS_PATH', BASE_PATH . '/uploads/covers');
define('LOG_PATH', BASE_PATH . '/storage/app.log');

// max upload size read from php.ini anyway, but we also enforce here so the UI
// can warn before the browser even tries (no point wasting a big transfer on local wifi)
define('MAX_PDF_SIZE_MB', 500);

define('EXPORT_BATCH_DIR', BASE_PATH . '/storage/exports');

function app_log(string $message): void
{
    $line = sprintf('[%s] %s%s', date('Y-m-d H:i:s'), $message, PHP_EOL);
    file_put_contents(LOG_PATH, $line, FILE_APPEND);
}
