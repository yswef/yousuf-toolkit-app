<?php

declare(strict_types=1);

require dirname(__DIR__) . '/src/bootstrap.php';

$data = is_file(__DIR__ . '/panel/data/app.json') ? json_decode((string) file_get_contents(__DIR__ . '/panel/data/app.json'), true) : [];

respond([
    'ok' => true,
    'name' => 'y-dimension',
    'time' => time(),
    'version' => (string) ($data['app']['version'] ?? ''),
    'panel' => 'panel/',
]);
