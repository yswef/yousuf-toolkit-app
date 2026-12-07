<?php

declare(strict_types=1);

// توقيع المطوّر: يوسف الحمزي — Y- Dimensions — yswefalhmzy@gmail.com

function learning_ensure_dir(string $path): void
{
    if (!is_dir($path) && !@mkdir($path, 0755, true) && !is_dir($path)) {
        throw new RuntimeException('could not create learning directory');
    }
}

function learning_write(string $path, string $contents): void
{
    if (@file_put_contents($path, $contents, LOCK_EX) === false) {
        throw new RuntimeException('could not write learning file');
    }
}

function learning_published(PDO $db): array
{
    try {
        $query = $db->prepare('SELECT id, title, subject, category, level, course_type, mode, minutes, site_url FROM learning_plans WHERE status = ? ORDER BY updated_at DESC');
        $query->execute(['published']);
        $rows = $query->fetchAll(PDO::FETCH_ASSOC);
        if (!is_array($rows)) return [];
        return array_values(array_map(static function (array $row): array {
            return [
                'id' => (int) $row['id'],
                'title' => (string) $row['title'],
                'subject' => (string) $row['subject'],
                'category' => (string) $row['category'],
                'level' => (string) $row['level'],
                'course_type' => (string) $row['course_type'],
                'mode' => (string) $row['mode'],
                'minutes' => (int) $row['minutes'],
                'site_url' => (string) $row['site_url'],
            ];
        }, $rows));
    } catch (Throwable $error) {
        return [];
    }
}

function learning_plans_json(PDO $db, string $publicRoot): void
{
    $directory = rtrim($publicRoot, '/\\') . '/learn';
    learning_ensure_dir($directory);
    learning_write($directory . '/plans.json', (string) json_encode([
        'developer' => 'يوسف الحمزي — Y- Dimensions — yswefalhmzy@gmail.com',
        'plans' => learning_published($db),
        'signature' => 'يوسف الحمزي — Y- Dimensions — yswefalhmzy@gmail.com',
    ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT));
}

function learning_site_issues(string $siteHtml): array
{
    $needles = ['©', 'copyright', 'all rights reserved', 'حقوق النشر', 'جميع الحقوق'];
    $issues = [];
    foreach ($needles as $needle) {
        if (stripos($siteHtml, $needle) !== false) $issues[] = $needle;
    }
    return $issues;
}

function learning_sandbox_page(string $siteHtml): string
{
    $storage = '<script>(function(){function storage(){var m=Object.create(null);return {'
        . 'getItem:function(k){return Object.prototype.hasOwnProperty.call(m,k)?m[k]:null},'
        . 'setItem:function(k,v){m[k]=String(v)},removeItem:function(k){delete m[k]},'
        . 'clear:function(){m=Object.create(null)},key:function(i){return Object.keys(m)[i]||null},'
        . 'get length(){return Object.keys(m).length}}} '
        . '["localStorage","sessionStorage"].forEach(function(n){try{Object.defineProperty(window,n,{value:storage(),configurable:true})}catch(e){}})})();</script>';
    $inserted = preg_replace('/<head\b[^>]*>/i', '$0' . $storage, $siteHtml, 1, $count);
    $content = $count ? $inserted : $storage . $siteHtml;
    $content = htmlspecialchars((string) $content, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    $policy = "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:; font-src data:; frame-src 'none'; connect-src 'none'; form-action 'none'; base-uri 'none'";
    return '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">'
        . '<meta name="viewport" content="width=device-width,initial-scale=1">'
        . '<meta http-equiv="Content-Security-Policy" content="' . htmlspecialchars($policy, ENT_QUOTES, 'UTF-8') . '">'
        . '<title>موقع تعليمي</title><style>html,body{margin:0;height:100%}body{display:flex;flex-direction:column}.notice{font:14px system-ui;background:#f2f0fa;padding:8px 16px}iframe{border:0;width:100%;flex:1;min-height:0}</style>'
        . '</head><body><div class="notice">التقدم داخل الصفحة مؤقت؛ سجّل إتمام الدروس في التطبيق لحفظه. الموارد والروابط الخارجية محجوبة للأمان.</div><iframe title="المحتوى التعليمي" sandbox="allow-scripts" referrerpolicy="no-referrer" srcdoc="'
        . $content . '"></iframe></body></html>';
}

function learning_site_url(string $baseUrl, int $id): string
{
    $base = rtrim(trim($baseUrl), '/');
    $parts = parse_url($base);
    $scheme = strtolower((string) ($parts['scheme'] ?? ''));
    if ($id <= 0 || strlen($base) > 470 || filter_var($base, FILTER_VALIDATE_URL) === false ||
        !is_array($parts) || empty($parts['host']) || !in_array($scheme, ['http', 'https'], true) ||
        isset($parts['user']) || isset($parts['pass']) || isset($parts['query']) || isset($parts['fragment'])) {
        throw new RuntimeException('valid base_url is required to publish learning sites');
    }
    return $base . '/learn/' . $id . '/';
}

function learning_publish_plan(PDO $db, int $id, string $publicRoot, string $baseUrl): array
{
    $siteUrl = learning_site_url($baseUrl, $id);
    $query = $db->prepare('SELECT * FROM learning_plans WHERE id = ? LIMIT 1');
    $query->execute([$id]);
    $row = $query->fetch(PDO::FETCH_ASSOC);
    if (!is_array($row)) {
        throw new RuntimeException('learning plan not found');
    }
    $siteHtml = (string) $row['site_html'];
    if (stripos($siteHtml, '<!doctype html') === false && stripos($siteHtml, '<html') === false) {
        throw new RuntimeException('learning site is incomplete');
    }
    $directory = rtrim($publicRoot, '/\\') . '/learn/' . $id;
    learning_ensure_dir($directory);
    learning_write($directory . '/index.html', learning_sandbox_page($siteHtml));
    learning_write($directory . '/course.md', (string) $row['course_md']);
    learning_write($directory . '/roadmap.xml', (string) $row['roadmap_xml']);
    learning_write($directory . '/plan.json', (string) $row['plan_json']);
    $update = $db->prepare("UPDATE learning_plans SET status = 'published', site_url = ?, updated_at = NOW() WHERE id = ?");
    $update->execute([$siteUrl, $id]);
    learning_plans_json($db, $publicRoot);
    return ['id' => $id, 'status' => 'published', 'site_url' => $siteUrl];
}

function learning_reject_plan(PDO $db, int $id, string $publicRoot): void
{
    $update = $db->prepare("UPDATE learning_plans SET status = 'rejected', site_url = '', updated_at = NOW() WHERE id = ?");
    $update->execute([$id]);
    learning_plans_json($db, $publicRoot);
    $directory = rtrim($publicRoot, '/\\') . '/learn/' . $id;
    foreach (['index.html', 'course.md', 'roadmap.xml', 'plan.json'] as $name) {
        $path = $directory . '/' . $name;
        if (is_file($path) && !@unlink($path)) {
            throw new RuntimeException('could not remove published learning file');
        }
    }
    if (is_dir($directory) && !@rmdir($directory)) {
        throw new RuntimeException('could not remove published learning directory');
    }
}
// توقيع المطوّر: يوسف الحمزي — Y- Dimensions — yswefalhmzy@gmail.com
