<?php

declare(strict_types=1);

require dirname(__DIR__, 2) . '/src/bootstrap.php';

$method = strtoupper((string) ($_SERVER['REQUEST_METHOD'] ?? 'GET'));
$action = (string) ($_GET['action'] ?? '');
$secret = (string) ($GLOBALS['config']['license_secret'] ?? '');
$db = db();

function license_require_admin(): void
{
    global $config;
    $expected = (string) ($config['admin_token'] ?? '');
    $provided = (string) ($_SERVER['HTTP_X_ADMIN_TOKEN'] ?? '');
    if ($expected === '' || $provided === '' || !hash_equals($expected, $provided)) {
        fail('forbidden', 403);
    }
}

function license_user_id($value): int
{
    if (!is_numeric($value) || (float) $value != (int) $value) fail('valid user_id required', 422);
    $id = (int) $value;
    if ($id <= 0) fail('valid user_id required', 422);
    return $id;
}

if ($action === 'admin_list' && $method === 'GET') {
    license_require_admin();
    $query = $db->query('SELECT u.id,u.name,u.email,l.code_hash,l.activated_at FROM users u
        LEFT JOIN licenses l ON l.user_id=u.id ORDER BY u.id DESC LIMIT 100');
    $rows = [];
    foreach ($query->fetchAll(PDO::FETCH_ASSOC) as $row) {
        $rows[] = [
            'user_id' => (int) $row['id'],
            'name' => (string) $row['name'],
            'email' => (string) $row['email'],
            'active' => $row['code_hash'] !== null,
            'activated_at' => $row['activated_at'] === null ? 0 : (int) $row['activated_at'],
            'code_fingerprint' => $row['code_hash'] === null ? '' : substr((string) $row['code_hash'], 0, 16),
        ];
    }
    respond(['ok' => true, 'licenses' => $rows]);
}

if ($action === 'admin_issue' && $method === 'POST') {
    license_require_admin();
    if ($secret === '') fail('license is not configured', 503);
    $in = input();
    $userId = license_user_id($in['user_id'] ?? 0);
    $user = $db->prepare('SELECT id FROM users WHERE id=? LIMIT 1');
    $user->execute([$userId]);
    if (!$user->fetch()) fail('user not found', 404);
    $code = license_code($userId, $secret);
    $statement = $db->prepare('INSERT INTO licenses (user_id,code_hash,activated_at) VALUES (?,?,?)
        ON DUPLICATE KEY UPDATE code_hash=VALUES(code_hash),activated_at=VALUES(activated_at)');
    $statement->execute([$userId, hash('sha256', $code), time()]);
    respond(['ok' => true, 'user_id' => $userId, 'code' => $code, 'activated_at' => time()]);
}

if ($action === 'admin_revoke' && $method === 'POST') {
    license_require_admin();
    $in = input();
    $userId = license_user_id($in['user_id'] ?? 0);
    $statement = $db->prepare('DELETE FROM licenses WHERE user_id=?');
    $statement->execute([$userId]);
    respond(['ok' => true, 'revoked' => $statement->rowCount() > 0]);
}

if (($action === '' || $action === 'status') && $method === 'GET') {
    $user = current_user();
    $query = $db->prepare('SELECT activated_at FROM licenses WHERE user_id = ? LIMIT 1');
    $query->execute([$user['id']]);
    $row = $query->fetch();
    respond(['active' => (bool) $row, 'activated_at' => $row ? (int) $row['activated_at'] : 0]);
}

if (($action === '' || $action === 'activate') && $method === 'POST') {
    $user = current_user();
    if ($secret === '') {
        fail('license is not configured', 503);
    }
    $in = input();
    $code = strtoupper(trim((string) ($in['code'] ?? '')));
    $expected = license_code((int) $user['id'], $secret);
    if ($code === '' || !hash_equals($expected, $code)) {
        fail('invalid code', 422);
    }
    $statement = $db->prepare(
        'INSERT INTO licenses (user_id, code_hash, activated_at) VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE code_hash = VALUES(code_hash), activated_at = VALUES(activated_at)'
    );
    $statement->execute([$user['id'], hash('sha256', $code), time()]);
    respond(['ok' => true, 'code' => $code]);
}

fail('unknown license action', 404);
