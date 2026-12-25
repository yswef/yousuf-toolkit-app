<?php

declare(strict_types=1);

require dirname(__DIR__, 2) . '/src/bootstrap.php';

$method = strtoupper((string) ($_SERVER['REQUEST_METHOD'] ?? 'GET'));
$action = (string) ($_GET['action'] ?? 'get');
$db = db();

function app_settings_feature_keys(): array
{
    return ['alarms', 'media', 'learning', 'health', 'widgets', 'rewards', 'wallet', 'app_lock'];
}

function app_settings_require_admin(): void
{
    global $config;
    $expected = (string) ($config['admin_token'] ?? '');
    $provided = (string) ($_SERVER['HTTP_X_ADMIN_TOKEN'] ?? '');
    if ($expected === '' || $provided === '' || !hash_equals($expected, $provided)) {
        fail('forbidden', 403);
    }
}

function app_settings_valid_url(string $value): bool
{
    if ($value === '') return true;
    if (strlen($value) > 512 || filter_var($value, FILTER_VALIDATE_URL) === false) return false;
    $parts = parse_url($value);
    if (!is_array($parts)) return false;
    $scheme = strtolower((string) ($parts['scheme'] ?? ''));
    return !empty($parts['host']) && in_array($scheme, ['http', 'https'], true) &&
        !isset($parts['user']) && !isset($parts['pass']) && !isset($parts['query']) && !isset($parts['fragment']);
}

function app_settings_features($value): array
{
    if (!is_array($value)) fail('features must be an object', 422);
    $allowed = app_settings_feature_keys();
    $features = [];
    foreach ($value as $key => $enabled) {
        if (!in_array($key, $allowed, true) || !is_bool($enabled)) {
            fail('invalid feature flag', 422);
        }
        $features[$key] = $enabled;
    }
    return $features;
}

function app_settings_decode_features($value): array
{
    $decoded = is_string($value) ? json_decode($value, true) : $value;
    if (!is_array($decoded)) return [];
    $features = [];
    foreach (app_settings_feature_keys() as $key) {
        if (array_key_exists($key, $decoded) && is_bool($decoded[$key])) {
            $features[$key] = $decoded[$key];
        }
    }
    return $features;
}

function app_settings_row(PDO $db): array
{
    $query = $db->query('SELECT * FROM app_settings WHERE id=1 LIMIT 1');
    $row = $query->fetch(PDO::FETCH_ASSOC);
    if (!is_array($row)) {
        return [
            'maintenance_mode' => false,
            'maintenance_message' => '',
            'minimum_version_code' => 0,
            'required_update_url' => '',
            'features' => (object) [],
            'updated_at' => null,
        ];
    }
    return [
        'maintenance_mode' => (bool) $row['maintenance_mode'],
        'maintenance_message' => (string) $row['maintenance_message'],
        'minimum_version_code' => (int) $row['minimum_version_code'],
        'required_update_url' => (string) $row['required_update_url'],
        'features' => (object) app_settings_decode_features($row['features_json']),
        'updated_at' => (string) $row['updated_at'],
    ];
}

if ($action === 'get' && $method === 'GET') {
    respond(['ok' => true, 'settings' => app_settings_row($db)]);
}

if ($action === 'update' && $method === 'POST') {
    app_settings_require_admin();
    $in = input();
    $current = app_settings_row($db);
    $maintenance = $current['maintenance_mode'];
    if (array_key_exists('maintenance_mode', $in)) {
        if (!is_bool($in['maintenance_mode']) && $in['maintenance_mode'] !== 0 && $in['maintenance_mode'] !== 1) {
            fail('invalid maintenance_mode', 422);
        }
        $maintenance = (bool) $in['maintenance_mode'];
    }
    $message = $current['maintenance_message'];
    if (array_key_exists('maintenance_message', $in)) {
        $message = mb_substr(trim((string) $in['maintenance_message']), 0, 500);
    }
    $minimum = $current['minimum_version_code'];
    if (array_key_exists('minimum_version_code', $in)) {
        if (!is_numeric($in['minimum_version_code']) || (int) $in['minimum_version_code'] < 0 ||
            (float) $in['minimum_version_code'] != (int) $in['minimum_version_code']) {
            fail('invalid minimum_version_code', 422);
        }
        $minimum = (int) $in['minimum_version_code'];
    }
    $updateUrl = $current['required_update_url'];
    if (array_key_exists('required_update_url', $in)) {
        $updateUrl = trim((string) $in['required_update_url']);
        if (!app_settings_valid_url($updateUrl)) fail('invalid required_update_url', 422);
    }
    $features = array_key_exists('features', $in)
        ? app_settings_features($in['features'])
        : $current['features'];
    $json = json_encode($features, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    $upsert = $db->prepare('INSERT INTO app_settings
        (id,maintenance_mode,maintenance_message,minimum_version_code,required_update_url,features_json)
        VALUES (1,?,?,?,?,?) ON DUPLICATE KEY UPDATE
        maintenance_mode=VALUES(maintenance_mode),maintenance_message=VALUES(maintenance_message),
        minimum_version_code=VALUES(minimum_version_code),required_update_url=VALUES(required_update_url),
        features_json=VALUES(features_json),updated_at=NOW()');
    $upsert->execute([(int) $maintenance, $message, $minimum, $updateUrl, (string) $json]);
    respond(['ok' => true, 'settings' => app_settings_row($db)]);
}

fail('unknown app settings action', 404);
