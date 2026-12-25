<?php

declare(strict_types=1);

require dirname(__DIR__, 2) . '/src/bootstrap.php';

$method = strtoupper((string) ($_SERVER['REQUEST_METHOD'] ?? 'GET'));
$action = (string) ($_GET['action'] ?? '');
$db = db();

function subscription_require_admin(): void
{
    global $config;
    $expected = (string) ($config['admin_token'] ?? '');
    $provided = (string) ($_SERVER['HTTP_X_ADMIN_TOKEN'] ?? '');
    if ($expected === '' || $provided === '' || !hash_equals($expected, $provided)) {
        fail('forbidden', 403);
    }
}

function subscription_row(array $row): array
{
    $now = time();
    $startsAt = (int) $row['starts_at'];
    $endsAt = (int) $row['ends_at'];
    return [
        'user_id' => (int) $row['user_id'],
        'plan' => (string) $row['plan'],
        'status' => (string) $row['status'],
        'starts_at' => $startsAt,
        'ends_at' => $endsAt,
        'active' => $row['status'] === 'active' && $startsAt <= $now && ($endsAt === 0 || $endsAt > $now),
        'updated_at' => (int) $row['updated_at'],
    ];
}

function subscription_int($value, string $field): int
{
    if (!is_numeric($value) || (float) $value != (int) $value) fail($field . ' must be an integer', 422);
    $number = (int) $value;
    if ($number < 0 || $number > 4102444800) fail($field . ' is out of range', 422);
    return $number;
}

if ($action === '' && $method === 'GET') {
    $user = current_user();
    $query = $db->prepare('SELECT * FROM subscriptions WHERE user_id=? LIMIT 1');
    $query->execute([$user['id']]);
    $row = $query->fetch(PDO::FETCH_ASSOC);
    respond(['ok' => true, 'subscription' => is_array($row) ? subscription_row($row) : null]);
}

if ($action === 'admin_list' && $method === 'GET') {
    subscription_require_admin();
    $query = $db->query('SELECT u.id,u.name,u.email,s.plan,s.status,s.starts_at,s.ends_at,s.updated_at,
        l.activated_at AS license_activated_at FROM users u
        LEFT JOIN subscriptions s ON s.user_id=u.id
        LEFT JOIN licenses l ON l.user_id=u.id ORDER BY u.id DESC LIMIT 100');
    $rows = [];
    foreach ($query->fetchAll(PDO::FETCH_ASSOC) as $row) {
        $rows[] = [
            'user_id' => (int) $row['id'],
            'name' => (string) $row['name'],
            'email' => (string) $row['email'],
            'subscription' => $row['plan'] === null ? null : subscription_row([
                'user_id' => $row['id'], 'plan' => $row['plan'], 'status' => $row['status'],
                'starts_at' => $row['starts_at'], 'ends_at' => $row['ends_at'], 'updated_at' => $row['updated_at'],
            ]),
            'license_active' => $row['license_activated_at'] !== null,
            'license_activated_at' => $row['license_activated_at'] === null ? 0 : (int) $row['license_activated_at'],
        ];
    }
    respond(['ok' => true, 'users' => $rows]);
}

if ($action === 'admin_set' && $method === 'POST') {
    subscription_require_admin();
    $in = input();
    $userId = subscription_int($in['user_id'] ?? 0, 'user_id');
    if ($userId <= 0) fail('user_id required', 422);
    $plan = (string) ($in['plan'] ?? '');
    if (!in_array($plan, ['free', 'pro', 'lifetime'], true)) fail('invalid plan', 422);
    $status = (string) ($in['status'] ?? 'active');
    if (!in_array($status, ['active', 'revoked', 'expired'], true)) fail('invalid status', 422);
    $durationDays = subscription_int($in['duration_days'] ?? 0, 'duration_days');
    if ($durationDays > 36500) fail('duration_days is out of range', 422);
    $startsAt = array_key_exists('starts_at', $in) ? subscription_int($in['starts_at'], 'starts_at') : time();
    if ($startsAt <= 0) fail('starts_at required', 422);
    $user = $db->prepare('SELECT id FROM users WHERE id=? LIMIT 1');
    $user->execute([$userId]);
    if (!$user->fetch()) fail('user not found', 404);
    $endsAt = $durationDays === 0 ? 0 : $startsAt + $durationDays * 86400;
    $save = $db->prepare('INSERT INTO subscriptions (user_id,plan,status,starts_at,ends_at,updated_at)
        VALUES (?,?,?,?,?,?) ON DUPLICATE KEY UPDATE plan=VALUES(plan),status=VALUES(status),
        starts_at=VALUES(starts_at),ends_at=VALUES(ends_at),updated_at=VALUES(updated_at)');
    $save->execute([$userId, $plan, $status, $startsAt, $endsAt, time()]);
    $query = $db->prepare('SELECT * FROM subscriptions WHERE user_id=? LIMIT 1');
    $query->execute([$userId]);
    respond(['ok' => true, 'subscription' => subscription_row($query->fetch(PDO::FETCH_ASSOC))]);
}

if ($action === 'admin_revoke' && $method === 'POST') {
    subscription_require_admin();
    $in = input();
    $userId = subscription_int($in['user_id'] ?? 0, 'user_id');
    if ($userId <= 0) fail('user_id required', 422);
    $update = $db->prepare("UPDATE subscriptions SET status='revoked',updated_at=? WHERE user_id=?");
    $update->execute([time(), $userId]);
    respond(['ok' => true, 'revoked' => $update->rowCount() > 0]);
}

fail('unknown subscription action', 404);
