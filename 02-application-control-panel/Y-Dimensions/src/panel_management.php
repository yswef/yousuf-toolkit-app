<?php

declare(strict_types=1);

// Functional panel actions only. The visual design remains a separate task.
function yd_panel_valid_url(string $value): bool
{
    if ($value === '' || strlen($value) > 512 || filter_var($value, FILTER_VALIDATE_URL) === false) return false;
    $parts = parse_url($value);
    if (!is_array($parts)) return false;
    $scheme = strtolower((string) ($parts['scheme'] ?? ''));
    return !empty($parts['host']) && in_array($scheme, ['http', 'https'], true) &&
        !isset($parts['user']) && !isset($parts['pass']) && !isset($parts['query']) && !isset($parts['fragment']);
}

function yd_panel_int($value, string $field, int $max = 1000000): int
{
    if (!is_numeric($value) || (float) $value != (int) $value) {
        throw new InvalidArgumentException($field . ' must be an integer');
    }
    $number = (int) $value;
    if ($number < 0 || $number > $max) throw new InvalidArgumentException($field . ' is out of range');
    return $number;
}

function yd_panel_course_review(PDO $pdo, int $uploadId, string $status, string $note): int
{
    if ($uploadId <= 0) throw new InvalidArgumentException('upload_id required');
    if (!in_array($status, ['approved', 'rejected'], true)) throw new InvalidArgumentException('invalid review status');
    $pdo->beginTransaction();
    try {
        $query = $pdo->prepare('SELECT * FROM course_uploads WHERE id=? FOR UPDATE');
        $query->execute([$uploadId]);
        $upload = $query->fetch(PDO::FETCH_ASSOC);
        if (!is_array($upload)) throw new RuntimeException('upload not found');
        if ($upload['status'] !== 'pending') throw new RuntimeException('upload already reviewed');
        $courseId = null;
        if ($status === 'approved') {
            if (!yd_panel_valid_url((string) $upload['site_url'])) throw new InvalidArgumentException('invalid site_url');
            $course = $pdo->prepare("INSERT INTO courses
                (category,title,description,rating,lessons_count,quizzes_count,assignments_count,status,site_url)
                VALUES (?,?,?,?,?,?,?,'published',?)");
            $course->execute([
                $upload['category'], $upload['title'], $upload['description'], $upload['rating'],
                $upload['lessons_count'], $upload['quizzes_count'], $upload['assignments_count'], $upload['site_url'],
            ]);
            $courseId = (int) $pdo->lastInsertId();
        }
        $update = $pdo->prepare('UPDATE course_uploads SET status=?,course_id=?,review_note=?,updated_at=NOW() WHERE id=?');
        $update->execute([$status, $courseId, mb_substr($note, 0, 500), $uploadId]);
        $pdo->commit();
        return $courseId === null ? 0 : $courseId;
    } catch (Throwable $error) {
        if ($pdo->inTransaction()) $pdo->rollBack();
        throw $error;
    }
}

function yd_panel_set_price(PDO $pdo, array $in): void
{
    $key = mb_substr(trim((string) ($in['product_key'] ?? '')), 0, 160);
    $barcode = mb_substr(trim((string) ($in['barcode'] ?? '')), 0, 80);
    $name = mb_substr(trim((string) ($in['product_name'] ?? ($in['name'] ?? ''))), 0, 255);
    if ($key === '' && $barcode !== '') $key = 'barcode:' . $barcode;
    if ($key === '' && $name !== '') $key = 'name:' . mb_strtolower($name);
    $key = mb_substr($key, 0, 160);
    if ($key === '' || preg_match('/[\x00-\x1F\x7F]/', $key) === 1) throw new InvalidArgumentException('product_key or barcode required');
    if ($name === '') $name = $key;
    $country = strtoupper(trim((string) ($in['country_code'] ?? '')));
    if (preg_match('/^[A-Z]{2}$/', $country) !== 1) throw new InvalidArgumentException('valid country_code required');
    $rawPrice = $in['price'] ?? null;
    if (!is_numeric($rawPrice) || (float) $rawPrice <= 0 || (float) $rawPrice > 10000000) {
        throw new InvalidArgumentException('valid price required');
    }
    $price = number_format((float) $rawPrice, 2, '.', '');
    $save = $pdo->prepare("INSERT INTO product_country_prices
        (product_key,product_name,country_code,price,offer_count,source,admin_user_id)
        VALUES (?,?,?,?,0,'admin',NULL) ON DUPLICATE KEY UPDATE product_name=VALUES(product_name),
        price=VALUES(price),offer_count=0,source='admin',admin_user_id=NULL,updated_at=NOW()");
    $save->execute([$key, $name, $country, $price]);
}

function yd_panel_update_settings(PDO $pdo, array $in): void
{
    $maintenance = !empty($in['maintenance_mode']) ? 1 : 0;
    $message = mb_substr(trim((string) ($in['maintenance_message'] ?? '')), 0, 500);
    $minimum = yd_panel_int($in['minimum_version_code'] ?? 0, 'minimum_version_code', 2147483647);
    $url = trim((string) ($in['required_update_url'] ?? ''));
    if ($url !== '' && !yd_panel_valid_url($url)) throw new InvalidArgumentException('invalid required_update_url');
    $features = [];
    foreach (['alarms', 'media', 'learning', 'health', 'widgets', 'rewards', 'wallet', 'app_lock'] as $key) {
        $features[$key] = !empty($in['feature_' . $key]);
    }
    $json = json_encode($features, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    $save = $pdo->prepare('INSERT INTO app_settings
        (id,maintenance_mode,maintenance_message,minimum_version_code,required_update_url,features_json)
        VALUES (1,?,?,?,?,?) ON DUPLICATE KEY UPDATE maintenance_mode=VALUES(maintenance_mode),
        maintenance_message=VALUES(maintenance_message),minimum_version_code=VALUES(minimum_version_code),
        required_update_url=VALUES(required_update_url),features_json=VALUES(features_json),updated_at=NOW()');
    $save->execute([$maintenance, $message, $minimum, $url, $json]);
}

function yd_panel_issue_license(PDO $pdo, int $userId, string $secret): string
{
    if ($userId <= 0) throw new InvalidArgumentException('valid user_id required');
    if ($secret === '') throw new RuntimeException('license_secret is not configured');
    $user = $pdo->prepare('SELECT id FROM users WHERE id=? LIMIT 1');
    $user->execute([$userId]);
    if (!$user->fetch()) throw new InvalidArgumentException('user not found');
    $code = license_code($userId, $secret);
    $save = $pdo->prepare('INSERT INTO licenses (user_id,code_hash,activated_at) VALUES (?,?,?)
        ON DUPLICATE KEY UPDATE code_hash=VALUES(code_hash),activated_at=VALUES(activated_at)');
    $save->execute([$userId, hash('sha256', $code), time()]);
    return $code;
}

function yd_panel_set_subscription(PDO $pdo, array $in): void
{
    $userId = yd_panel_int($in['user_id'] ?? 0, 'user_id');
    if ($userId <= 0) throw new InvalidArgumentException('valid user_id required');
    $plan = (string) ($in['plan'] ?? '');
    if (!in_array($plan, ['free', 'pro', 'lifetime'], true)) throw new InvalidArgumentException('invalid plan');
    $status = (string) ($in['status'] ?? 'active');
    if (!in_array($status, ['active', 'revoked', 'expired'], true)) throw new InvalidArgumentException('invalid status');
    $days = yd_panel_int($in['duration_days'] ?? 0, 'duration_days', 36500);
    $startsAt = isset($in['starts_at']) && $in['starts_at'] !== ''
        ? yd_panel_int($in['starts_at'], 'starts_at', 4102444800) : time();
    if ($startsAt <= 0) throw new InvalidArgumentException('starts_at required');
    $user = $pdo->prepare('SELECT id FROM users WHERE id=? LIMIT 1');
    $user->execute([$userId]);
    if (!$user->fetch()) throw new InvalidArgumentException('user not found');
    $endsAt = $days === 0 ? 0 : $startsAt + $days * 86400;
    $save = $pdo->prepare('INSERT INTO subscriptions (user_id,plan,status,starts_at,ends_at,updated_at)
        VALUES (?,?,?,?,?,?) ON DUPLICATE KEY UPDATE plan=VALUES(plan),status=VALUES(status),
        starts_at=VALUES(starts_at),ends_at=VALUES(ends_at),updated_at=VALUES(updated_at)');
    $save->execute([$userId, $plan, $status, $startsAt, $endsAt, time()]);
}

function yd_panel_revoke_subscription(PDO $pdo, int $userId): bool
{
    if ($userId <= 0) throw new InvalidArgumentException('valid user_id required');
    $update = $pdo->prepare("UPDATE subscriptions SET status='revoked',updated_at=? WHERE user_id=?");
    $update->execute([time(), $userId]);
    return $update->rowCount() > 0;
}
