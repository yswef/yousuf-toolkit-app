<?php

declare(strict_types=1);

function auth_register(array $in)
{
    $name = trim((string) ($in['name'] ?? ''));
    $email = strtolower(trim((string) ($in['email'] ?? '')));
    $password = (string) ($in['password'] ?? '');
    if ($name === '' || mb_strlen($name) > 80) {
        fail('invalid name', 422);
    }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        fail('invalid email', 422);
    }
    if (strlen($password) < 8) {
        fail('password too short', 422);
    }
    $db = db();
    $exists = $db->prepare('SELECT id FROM users WHERE email = ? LIMIT 1');
    $exists->execute([$email]);
    if ($exists->fetch()) {
        fail('email already registered', 409);
    }
    $hash = password_hash($password, PASSWORD_DEFAULT);
    $insert = $db->prepare(
        'INSERT INTO users (name, email, password_hash, created_at) VALUES (?, ?, ?, ?)'
    );
    $insert->execute([$name, $email, $hash, time()]);
    $id = (int) $db->lastInsertId();
    $token = issue_token($db, $id, $in);
    respond([
        'token' => $token,
        'user' => ['id' => $id, 'name' => $name, 'email' => $email],
    ], 201);
}

function auth_login(array $in)
{
    $email = strtolower(trim((string) ($in['email'] ?? '')));
    $password = (string) ($in['password'] ?? '');
    $identifier = client_ip() . '|' . $email;
    throttle_check($identifier);
    $db = db();
    $query = $db->prepare('SELECT id, name, email, password_hash FROM users WHERE email = ? LIMIT 1');
    $query->execute([$email]);
    $user = $query->fetch();
    if (!$user || !password_verify($password, (string) $user['password_hash'])) {
        throttle_hit($identifier);
        fail('invalid credentials', 401);
    }
    throttle_reset($identifier);
    $token = issue_token($db, (int) $user['id']);
    respond([
        'token' => $token,
        'user' => [
            'id' => (int) $user['id'],
            'name' => (string) $user['name'],
            'email' => (string) $user['email'],
        ],
    ]);
}

function auth_refresh()
{
    $token = bearer();
    if ($token === '') {
        fail('missing token', 401);
    }
    $db = db();
    $oldHash = hash('sha256', $token);
    $db->beginTransaction();
    try {
        // Lock the old session while rotating so two concurrent refreshes cannot
        // both issue a token from the same session.
        $query = $db->prepare(
            'SELECT u.id, u.name, u.email
             FROM tokens t JOIN users u ON u.id = t.user_id
             WHERE t.token_hash = ? LIMIT 1 FOR UPDATE'
        );
        $query->execute([$oldHash]);
        $user = $query->fetch();
        if (!$user) {
            $db->rollBack();
            fail('invalid token', 401);
        }

        $newToken = bin2hex(random_bytes(32));
        $newHash = hash('sha256', $newToken);
        $now = time();
        $delete = $db->prepare('DELETE FROM tokens WHERE token_hash = ?');
        $delete->execute([$oldHash]);
        if ($delete->rowCount() !== 1) {
            $db->rollBack();
            fail('invalid token', 401);
        }
        $insert = $db->prepare(
            'INSERT INTO tokens (token_hash, user_id, created_at, last_used) VALUES (?, ?, ?, ?)'
        );
        $insert->execute([$newHash, (int) $user['id'], $now, $now]);

        // Keep the device catalogue pointed at the live session. Some shared
        // hosts may not have imported migration 003 yet, so this is optional.
        $table = $db->prepare(
            "SELECT 1 FROM information_schema.tables
             WHERE table_schema = DATABASE() AND table_name = 'devices' LIMIT 1"
        );
        $table->execute();
        if ($table->fetch()) {
            $device = $db->prepare(
                'UPDATE devices SET token_hash = ?, last_seen = ?
                 WHERE app_id = ? AND user_id = ? AND token_hash = ?'
            );
            $device->execute([$newHash, $now, 'y-dimensions', (int) $user['id'], $oldHash]);
        }
        $db->commit();
    } catch (Throwable $e) {
        if ($db->inTransaction()) {
            $db->rollBack();
        }
        throw $e;
    }
    respond([
        'token' => $newToken,
        'user' => [
            'id' => (int) $user['id'],
            'name' => (string) $user['name'],
            'email' => (string) $user['email'],
        ],
    ]);
}

function auth_logout()
{
    $token = bearer();
    if ($token !== '') {
        $db = db();
        $hash = hash('sha256', $token);
        try {
            $device = $db->prepare(
                'UPDATE devices SET revoked = 1 WHERE app_id = ? AND token_hash = ?'
            );
            $device->execute(['y-dimensions', $hash]);
        } catch (Throwable $e) {
            // The devices table is optional on older installations.
        }
        $delete = $db->prepare('DELETE FROM tokens WHERE token_hash = ?');
        $delete->execute([$hash]);
    }
    respond(['ok' => true]);
}

function auth_forgot(array $in)
{
    $email = strtolower(trim((string) ($in['email'] ?? '')));
    if ($email === '') {
        fail('email required', 422);
    }
    $db = db();
    $find = $db->prepare('SELECT id FROM users WHERE email = ? LIMIT 1');
    $find->execute([$email]);
    $user = $find->fetch();
    // يُستجاب بـ ok دائماً بغضّ النظر عن وجود الحساب، لمنع تسريب أي بريد مسجَّل (user enumeration).
    if ($user) {
        $userId = (int) $user['id'];
        $token = bin2hex(random_bytes(32));
        $now = time();
        $insert = $db->prepare(
            'INSERT INTO password_resets (user_id, token_hash, created_at, expires_at) VALUES (?, ?, ?, ?)'
        );
        $insert->execute([$userId, hash('sha256', $token), $now, $now + 1800]);
        global $config;
        $base = rtrim((string) ($config['base_url'] ?? ''), '/');
        $link = ($base !== '' ? $base : '') . '/reset-password?token=' . $token;
        queue_reset_email($email, $link);
    }
    respond(['ok' => true]);
}

function auth_reset(array $in)
{
    $token = (string) ($in['token'] ?? '');
    $password = (string) ($in['password'] ?? '');
    if ($token === '') {
        fail('token required', 422);
    }
    if (strlen($password) < 8) {
        fail('password too short', 422);
    }
    $db = db();
    $hash = hash('sha256', $token);
    $find = $db->prepare(
        'SELECT id, user_id FROM password_resets WHERE token_hash = ? AND used_at IS NULL AND expires_at > ? LIMIT 1'
    );
    $find->execute([$hash, time()]);
    $row = $find->fetch();
    if (!$row) {
        fail('invalid or expired token', 400);
    }
    $userId = (int) $row['user_id'];
    $newHash = password_hash($password, PASSWORD_DEFAULT);
    $update = $db->prepare('UPDATE users SET password_hash = ? WHERE id = ?');
    $update->execute([$newHash, $userId]);
    $markUsed = $db->prepare('UPDATE password_resets SET used_at = ? WHERE id = ?');
    $markUsed->execute([time(), (int) $row['id']]);
    // يلغي كل الجلسات القديمة لإجبار إعادة تسجيل الدخول في كل الأجهزة بعد تغيير كلمة المرور.
    $revoke = $db->prepare('DELETE FROM tokens WHERE user_id = ?');
    $revoke->execute([$userId]);
    respond(['ok' => true]);
}

function issue_token(PDO $db, int $userId, array $in = []): string
{
    $token = bin2hex(random_bytes(32));
    $hash = hash('sha256', $token);
    $now = time();
    $insert = $db->prepare(
        'INSERT INTO tokens (token_hash, user_id, created_at, last_used) VALUES (?, ?, ?, ?)'
    );
    $insert->execute([$hash, $userId, $now, $now]);
    try {
        $device = $db->prepare(
            'INSERT INTO devices (app_id, user_id, token_hash, label, model, last_seen, created_at, revoked)
             VALUES (?, ?, ?, ?, ?, ?, ?, 0)'
        );
        $device->execute([
            'y-dimensions', $userId, $hash,
            mb_substr(trim((string) ($in['device_label'] ?? '')), 0, 120),
            mb_substr(trim((string) ($in['device_model'] ?? '')), 0, 120),
            $now, $now,
        ]);
    } catch (Throwable $e) {
        // جدول devices غير مستورد بعد: يبقى التسجيل يعمل.
    }
    return $token;
}

function current_user(): array
{
    $token = bearer();
    if ($token === '') {
        fail('missing token', 401);
    }
    $db = db();
    $hash = hash('sha256', $token);
    $query = $db->prepare(
        'SELECT u.id, u.name, u.email, u.points, u.xp, u.level
         FROM tokens t JOIN users u ON u.id = t.user_id
         WHERE t.token_hash = ? LIMIT 1'
    );
    $query->execute([$hash]);
    $user = $query->fetch();
    if (!$user) {
        fail('invalid token', 401);
    }
    $touch = $db->prepare('UPDATE tokens SET last_used = ? WHERE token_hash = ?');
    $touch->execute([time(), $hash]);
    try {
        $seen = $db->prepare('UPDATE devices SET last_seen = ? WHERE app_id = ? AND token_hash = ?');
        $seen->execute([time(), 'y-dimensions', $hash]);
    } catch (Throwable $e) {}
    return [
        'id' => (int) $user['id'],
        'name' => (string) $user['name'],
        'email' => (string) $user['email'],
        'points' => (int) $user['points'],
        'xp' => (int) $user['xp'],
        'level' => (int) $user['level'],
    ];
}
