<?php

declare(strict_types=1);

// توقيع المطوّر: يوسف الحمزي — Y- Dimensions — yswefalhmzy@gmail.com

require dirname(__DIR__, 2) . '/src/bootstrap.php';
$learningStore = dirname(__DIR__, 2) . '/src/learning_store.php';
if (!is_file($learningStore)) fail('learning store is unavailable', 500);
require_once $learningStore;

$method = strtoupper((string) ($_SERVER['REQUEST_METHOD'] ?? 'GET'));
$action = (string) ($_GET['action'] ?? '');
$publicRoot = dirname(__DIR__);

if ($action === 'upload' && $method === 'POST') {
    $user = current_user();
    $in = input();
    $planJson = (string) ($in['plan_json'] ?? '');
    $siteHtml = (string) ($in['site_html'] ?? '');
    $courseMd = (string) ($in['course_md'] ?? '');
    $roadmapXml = (string) ($in['roadmap_xml'] ?? '');
    $sizes = array_map('strlen', [$planJson, $siteHtml, $courseMd, $roadmapXml]);
    if (max($sizes) > 8 * 1024 * 1024 || array_sum($sizes) > 16 * 1024 * 1024) {
        fail('learning plan is too large', 413);
    }
    if (trim($planJson) === '' || trim($siteHtml) === '' || !is_array(json_decode($planJson, true))) {
        fail('learning plan is incomplete', 422);
    }
    $goals = is_array($in['goals'] ?? null) ? array_slice(array_values(array_filter($in['goals'], 'is_string')), 0, 100) : [];
    $goals = array_map(static fn(string $goal): string => mb_substr($goal, 0, 255), $goals);
    $category = mb_substr((string) ($in['category'] ?? ''), 0, 100);
    $courseType = mb_substr((string) (($in['course_type'] ?? '') !== '' ? $in['course_type'] : $category), 0, 100);
    $insert = db()->prepare('INSERT INTO learning_plans (user_id, title, subject, category, course_type, level, mode, minutes, goals_json, plan_json, course_md, roadmap_xml, site_html, status, site_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
    $insert->execute([
        (int) $user['id'],
        mb_substr((string) ($in['title'] ?? ''), 0, 255),
        mb_substr((string) ($in['subject'] ?? ''), 0, 255),
        $category,
        $courseType,
        mb_substr((string) ($in['level'] ?? ''), 0, 100),
        (string) ($in['mode'] ?? '') === 'time' ? 'time' : 'daily',
        max(0, (int) ($in['minutes'] ?? 0)),
        (string) json_encode($goals, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
        $planJson,
        $courseMd,
        $roadmapXml,
        $siteHtml,
        'pending',
        '',
    ]);
    $id = (int) db()->lastInsertId();
    respond(['ok' => true, 'id' => $id, 'status' => 'pending'], 201);
}

if ($action === 'ready' && $method === 'GET') {
    respond(['ok' => true, 'plans' => learning_published(db())]);
}

if ($action === 'plan' && $method === 'GET') {
    $id = (int) ($_GET['id'] ?? 0);
    $query = db()->prepare("SELECT * FROM learning_plans WHERE id = ? AND status = 'published' LIMIT 1");
    $query->execute([$id]);
    $row = $query->fetch(PDO::FETCH_ASSOC);
    if (!is_array($row)) fail('published plan not found', 404);
    respond(['ok' => true] + $row);
}

if ($action === 'site' && $method === 'GET') {
    $id = (int) ($_GET['id'] ?? 0);
    $query = db()->prepare("SELECT site_html FROM learning_plans WHERE id = ? AND status = 'published' LIMIT 1");
    $query->execute([$id]);
    $row = $query->fetch(PDO::FETCH_ASSOC);
    if (!is_array($row)) fail('published site not found', 404);
    header('Content-Type: text/html; charset=UTF-8');
    header("Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:; font-src data:; frame-src 'none'; connect-src 'none'; form-action 'none'; base-uri 'none'");
    header('X-Content-Type-Options: nosniff');
    echo learning_sandbox_page((string) $row['site_html']);
    exit;
}

fail('unknown learning action', 404);
// توقيع المطوّر: يوسف الحمزي — Y- Dimensions — yswefalhmzy@gmail.com
