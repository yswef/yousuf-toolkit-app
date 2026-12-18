<?php

declare(strict_types=1);
// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension

function panel_session_valid(array $config, array $session): bool
{
    $token = (string) ($config['admin_token'] ?? '');
    if (strlen($token) < 12 || empty($session['ok'])) return false;
    $fingerprint = hash('sha256', $token);
    if (!hash_equals($fingerprint, (string) ($session['auth_config_hash'] ?? ''))) return false;
    $active = (string) ($session['active'] ?? '');
    if ($active === '') return true;
    $accounts = is_array($session['accounts'] ?? null) ? $session['accounts'] : [];
    $account = null;
    foreach ($accounts as $entry) {
        if (is_array($entry) && (string) ($entry['id'] ?? '') === $active) {
            $account = $entry;
            break;
        }
    }
    if ($account === null) return false;
    $hash = (string) ($account['hash'] ?? '');
    if (hash_equals($fingerprint, $hash)) return true;
    if (!preg_match('/^[a-f0-9]{64}$/', $hash)) return false;
    $db = $config['db'] ?? [];
    if (($db['host'] ?? '') === '' || ($db['name'] ?? '') === '') return false;
    try {
        $pdo = new PDO(
            'mysql:host=' . $db['host'] . ';dbname=' . $db['name'] . ';charset=utf8mb4',
            (string) ($db['user'] ?? ''), (string) ($db['pass'] ?? ''),
            [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
        );
        $query = $pdo->prepare('SELECT 1 FROM panel_admins WHERE token_hash = ? AND active = 1 LIMIT 1');
        $query->execute([$hash]);
        return (bool) $query->fetchColumn();
    } catch (Throwable $error) {
        return false;
    }
}
// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
