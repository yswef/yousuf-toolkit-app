<?php

declare(strict_types=1);

require __DIR__ . '/../src/config_loader.php';

function env_test_check(bool $condition, string $message): void
{
    if (!$condition) throw new RuntimeException($message);
}

$file = tempnam(sys_get_temp_dir(), 'yd-env-');
if ($file === false) throw new RuntimeException('could not create temp file');
file_put_contents($file, "YD_BASE_URL=https://example.test/public\nYD_DB_HOST=localhost\nYD_DB_PASS=\"secret#with-hash\"\nYD_ALLOWED_ORIGINS=https://one.test, https://two.test\n");
try {
    $values = yd_read_dotenv($file);
    env_test_check($values['YD_BASE_URL'] === 'https://example.test/public', 'base URL was not read');
    env_test_check($values['YD_DB_PASS'] === 'secret#with-hash', 'quoted value was not preserved');
    $config = yd_apply_environment(['db' => ['host' => 'old']], $values);
    env_test_check($config['db']['host'] === 'localhost', 'database host override failed');
    env_test_check($config['db']['pass'] === 'secret#with-hash', 'database password override failed');
    env_test_check($config['allowed_origins'] === ['https://one.test', 'https://two.test'], 'origin parsing failed');
} finally {
    @unlink($file);
}

echo "Configuration environment tests passed\n";
