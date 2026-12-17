<?php
require __DIR__ . '/../bootstrap.php';

// basename() strips any ../ nonsense — this only ever serves files from EXPORT_BATCH_DIR
$file = basename($_GET['file'] ?? '');
$path = EXPORT_BATCH_DIR . '/' . $file;

if ($file === '' || !file_exists($path)) {
    http_response_code(404);
    die('File not found');
}

$mime = str_ends_with($file, '.zip') ? 'application/zip' : 'application/json';
header('Content-Type: ' . $mime);
header('Content-Disposition: attachment; filename="' . $file . '"');
header('Content-Length: ' . filesize($path));
readfile($path);
