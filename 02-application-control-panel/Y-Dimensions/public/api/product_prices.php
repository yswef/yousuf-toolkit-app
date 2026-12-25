<?php

declare(strict_types=1);

require dirname(__DIR__, 2) . '/src/bootstrap.php';

$method = strtoupper((string) ($_SERVER['REQUEST_METHOD'] ?? 'GET'));
$action = (string) ($_GET['action'] ?? 'list');
$db = db();

const PRODUCT_PRICE_CONSENSUS = 3;

function product_price_country_code(string $value): string
{
    $country = strtoupper(trim($value));
    if (preg_match('/^[A-Z]{2}$/', $country) !== 1) {
        fail('valid country_code required', 422);
    }
    return $country;
}

function product_price_input(array $in): array
{
    $key = mb_substr(trim((string) ($in['product_key'] ?? '')), 0, 160);
    $barcode = mb_substr(trim((string) ($in['barcode'] ?? '')), 0, 80);
    $name = mb_substr(trim((string) ($in['product_name'] ?? ($in['name'] ?? ''))), 0, 255);
    if ($key === '') {
        if ($barcode !== '') {
            $key = 'barcode:' . $barcode;
        } elseif ($name !== '') {
            $key = 'name:' . mb_strtolower($name);
        }
    }
    if ($key === '' || preg_match('/[\x00-\x1F\x7F]/', $key) === 1) {
        fail('product_key or barcode required', 422);
    }
    $key = mb_substr($key, 0, 160);
    if ($name === '') $name = $key;
    $country = product_price_country_code((string) ($in['country_code'] ?? ''));
    $rawPrice = $in['price'] ?? null;
    if (!is_numeric($rawPrice) || (float) $rawPrice <= 0 || (float) $rawPrice > 10000000) {
        fail('valid price required', 422);
    }
    return [
        'key' => $key,
        'name' => $name,
        'country' => $country,
        'price' => number_format((float) $rawPrice, 2, '.', ''),
    ];
}

function product_price_public_row(array $row): array
{
    return [
        'product_key' => (string) $row['product_key'],
        'product_name' => (string) $row['product_name'],
        'country_code' => (string) $row['country_code'],
        'price' => (float) $row['price'],
        'offer_count' => (int) $row['offer_count'],
        'source' => (string) $row['source'],
        'updated_at' => (string) $row['updated_at'],
    ];
}

function product_price_require_admin(): void
{
    global $config;
    $expected = (string) ($config['admin_token'] ?? '');
    $provided = (string) ($_SERVER['HTTP_X_ADMIN_TOKEN'] ?? '');
    if ($expected === '' || $provided === '' || !hash_equals($expected, $provided)) {
        fail('forbidden', 403);
    }
}

/// ينشر السعر فقط عندما يعرضه ثلاثة مستخدمين مختلفين على القيمة نفسها.
function product_price_refresh_consensus(PDO $db, string $key, string $country): ?array
{
    $query = $db->prepare('SELECT price,COUNT(DISTINCT user_id) AS supporters
        FROM product_price_offers WHERE product_key=? AND country_code=?
        GROUP BY price HAVING COUNT(DISTINCT user_id)>=? ORDER BY price ASC LIMIT 1');
    $query->execute([$key, $country, PRODUCT_PRICE_CONSENSUS]);
    $consensus = $query->fetch(PDO::FETCH_ASSOC);
    $existingQuery = $db->prepare('SELECT source FROM product_country_prices WHERE product_key=? AND country_code=? LIMIT 1');
    $existingQuery->execute([$key, $country]);
    $existing = $existingQuery->fetch(PDO::FETCH_ASSOC);
    // تثبيت الأدمن له الأسبقية ولا يستبدله توافق المستخدمين.
    if (is_array($existing) && $existing['source'] === 'admin') return null;
    if (!is_array($consensus)) {
        // إلغاء نشر السعر المجتمعي إذا لم يعد لديه توافق؛ تثبيت الأدمن يبقى.
        if (is_array($existing) && $existing['source'] === 'community') {
            $delete = $db->prepare('DELETE FROM product_country_prices WHERE product_key=? AND country_code=?');
            $delete->execute([$key, $country]);
        }
        return null;
    }
    $nameQuery = $db->prepare('SELECT product_name FROM product_price_offers WHERE product_key=? AND country_code=? ORDER BY updated_at DESC,id DESC LIMIT 1');
    $nameQuery->execute([$key, $country]);
    $name = (string) ($nameQuery->fetchColumn() ?: $key);
    $upsert = $db->prepare("INSERT INTO product_country_prices
        (product_key,product_name,country_code,price,offer_count,source,admin_user_id)
        VALUES (?,?,?,?,?,'community',NULL)
        ON DUPLICATE KEY UPDATE product_name=VALUES(product_name),price=VALUES(price),
        offer_count=VALUES(offer_count),source='community',admin_user_id=NULL,updated_at=NOW()");
    $upsert->execute([$key, $name, $country, $consensus['price'], (int) $consensus['supporters']]);
    return [
        'product_key' => $key,
        'product_name' => $name,
        'country_code' => $country,
        'price' => (float) $consensus['price'],
        'offer_count' => (int) $consensus['supporters'],
        'source' => 'community',
    ];
}

if ($action === 'list' && $method === 'GET') {
    $country = product_price_country_code((string) ($_GET['country_code'] ?? ($_GET['country'] ?? '')));
    $key = trim((string) ($_GET['product_key'] ?? ''));
    $sql = 'SELECT product_key,product_name,country_code,price,offer_count,source,updated_at
        FROM product_country_prices WHERE country_code=?';
    $params = [$country];
    if ($key !== '') {
        $sql .= ' AND product_key=?';
        $params[] = $key;
    }
    $sql .= ' ORDER BY product_name ASC, product_key ASC LIMIT 200';
    $query = $db->prepare($sql);
    $query->execute($params);
    respond(['ok' => true, 'prices' => array_map('product_price_public_row', $query->fetchAll(PDO::FETCH_ASSOC))]);
}

if ($action === 'mine' && $method === 'GET') {
    $user = current_user();
    $country = product_price_country_code((string) ($_GET['country_code'] ?? ($_GET['country'] ?? '')));
    $query = $db->prepare('SELECT o.id,o.product_key,o.product_name,o.country_code,o.price,
        CASE WHEN p.product_key IS NOT NULL AND p.price=o.price THEN 1 ELSE 0 END AS published
        FROM product_price_offers o LEFT JOIN product_country_prices p
        ON p.product_key=o.product_key AND p.country_code=o.country_code
        WHERE o.user_id=? AND o.country_code=? ORDER BY o.updated_at DESC,o.id DESC');
    $query->execute([$user['id'], $country]);
    $rows = array_map(static function (array $row): array {
        return [
            'id' => (int) $row['id'],
            'product_key' => (string) $row['product_key'],
            'product_name' => (string) $row['product_name'],
            'country_code' => (string) $row['country_code'],
            'price' => (float) $row['price'],
            'published' => (bool) $row['published'],
        ];
    }, $query->fetchAll(PDO::FETCH_ASSOC));
    respond(['ok' => true, 'offers' => $rows]);
}

if ($action === 'offer') {
    if ($method !== 'POST') fail('use POST', 405);
    $user = current_user();
    $input = product_price_input(input());
    $db->beginTransaction();
    try {
        $upsert = $db->prepare('INSERT INTO product_price_offers
            (user_id,product_key,product_name,country_code,price) VALUES (?,?,?,?,?)
            ON DUPLICATE KEY UPDATE product_name=VALUES(product_name),price=VALUES(price),updated_at=NOW()');
        $upsert->execute([$user['id'], $input['key'], $input['name'], $input['country'], $input['price']]);
        product_price_refresh_consensus($db, $input['key'], $input['country']);
        $db->commit();
    } catch (Throwable $error) {
        if ($db->inTransaction()) $db->rollBack();
        fail('could not save price offer', 500);
    }
    $published = $db->prepare('SELECT price,source FROM product_country_prices WHERE product_key=? AND country_code=? LIMIT 1');
    $published->execute([$input['key'], $input['country']]);
    $countryPrice = $published->fetch(PDO::FETCH_ASSOC);
    respond(['ok' => true, 'offer' => [
        'product_key' => $input['key'],
        'product_name' => $input['name'],
        'country_code' => $input['country'],
        'price' => (float) $input['price'],
    ], 'published' => is_array($countryPrice) &&
        (float) $countryPrice['price'] === (float) $input['price']]);
}

if ($action === 'admin_set') {
    if ($method !== 'POST') fail('use POST', 405);
    product_price_require_admin();
    $input = product_price_input(input());
    $upsert = $db->prepare("INSERT INTO product_country_prices
        (product_key,product_name,country_code,price,offer_count,source,admin_user_id)
        VALUES (?,?,?,?,0,'admin',NULL)
        ON DUPLICATE KEY UPDATE product_name=VALUES(product_name),price=VALUES(price),
        offer_count=0,source='admin',admin_user_id=NULL,updated_at=NOW()");
    $upsert->execute([$input['key'], $input['name'], $input['country'], $input['price']]);
    respond(['ok' => true, 'price' => product_price_public_row([
        'product_key' => $input['key'],
        'product_name' => $input['name'],
        'country_code' => $input['country'],
        'price' => $input['price'],
        'offer_count' => 0,
        'source' => 'admin',
        'updated_at' => date('Y-m-d H:i:s'),
    ])]);
}

fail('unknown product price action', 404);
