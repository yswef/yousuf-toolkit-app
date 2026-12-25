<?php

declare(strict_types=1);
// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension

/** Read a small, dependency-free .env file without executing its contents. */
function yd_read_dotenv(string $path): array
{
    if (!is_file($path)) return [];
    $lines = @file($path, FILE_IGNORE_NEW_LINES);
    if (!is_array($lines)) return [];
    $values = [];
    foreach ($lines as $line) {
        $line = trim($line);
        if ($line === '' || strpos($line, '#') === 0) continue;
        if (!preg_match('/^(?:export\s+)?([A-Z][A-Z0-9_]*)\s*=\s*(.*)$/', $line, $match)) continue;
        $value = trim($match[2]);
        $length = strlen($value);
        if ($length >= 2 && (($value[0] === '"' && $value[$length - 1] === '"') ||
            ($value[0] === "'" && $value[$length - 1] === "'"))) {
            $value = substr($value, 1, -1);
        } else {
            $value = trim((string) preg_replace('/\s+#.*$/', '', $value));
        }
        $values[$match[1]] = $value;
    }
    return $values;
}

/** Real server environment variables override .env, which overrides config.php. */
function yd_environment_values(): array
{
    $values = yd_read_dotenv(dirname(__DIR__) . '/.env');
    foreach (['YD_BASE_URL', 'YD_DB_HOST', 'YD_DB_NAME', 'YD_DB_USER', 'YD_DB_PASS',
        'YD_ADMIN_TOKEN', 'YD_LICENSE_SECRET', 'YD_ALLOWED_ORIGINS',
        'YD_RAID_COOLDOWN_SECONDS', 'YD_VAULT_MAX_BYTES'] as $key) {
        $actual = getenv($key);
        if ($actual !== false) $values[$key] = $actual;
    }
    return $values;
}

function yd_apply_environment(array $config, array $values): array
{
    $map = [
        'YD_BASE_URL' => ['base_url'],
        'YD_DB_HOST' => ['db', 'host'],
        'YD_DB_NAME' => ['db', 'name'],
        'YD_DB_USER' => ['db', 'user'],
        'YD_DB_PASS' => ['db', 'pass'],
        'YD_ADMIN_TOKEN' => ['admin_token'],
        'YD_LICENSE_SECRET' => ['license_secret'],
    ];
    foreach ($map as $key => $path) {
        if (!array_key_exists($key, $values)) continue;
        if (count($path) === 1) {
            $config[$path[0]] = $values[$key];
        } else {
            if (!isset($config[$path[0]]) || !is_array($config[$path[0]])) $config[$path[0]] = [];
            $config[$path[0]][$path[1]] = $values[$key];
        }
    }
    if (array_key_exists('YD_ALLOWED_ORIGINS', $values)) {
        $origins = $values['YD_ALLOWED_ORIGINS'];
        $config['allowed_origins'] = is_array($origins) ? array_values($origins) : array_values(array_filter(array_map('trim', explode(',', (string) $origins)), 'strlen'));
    }
    foreach (['YD_RAID_COOLDOWN_SECONDS' => 'raid_cooldown_seconds', 'YD_VAULT_MAX_BYTES' => 'vault_max_bytes'] as $key => $name) {
        if (array_key_exists($key, $values) && is_numeric($values[$key])) $config[$name] = max(0, (int) $values[$key]);
    }
    return $config;
}

/** Load security-sensitive settings freshly even when OPcache timestamp checks are disabled. */
function yd_load_config(string $path)
{
    clearstatcache(true, $path);
    if (function_exists('opcache_invalidate')) {
        // A forced invalidation avoids same-second changes and revalidate_freq delays.
        // If OPcache is disabled or the file was not cached, require still reads it normally.
        @opcache_invalidate($path, true);
    }
    $config = is_file($path) ? require $path : [];
    if (!is_array($config)) $config = [];
    return yd_apply_environment($config, yd_environment_values());
}
// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
