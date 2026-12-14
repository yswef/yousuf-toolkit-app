<?php
declare(strict_types=1);

function h(?string $v): string
{
    return htmlspecialchars($v ?? '', ENT_QUOTES, 'UTF-8');
}

function json_out($data, int $code = 200): void
{
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function require_post(): void
{
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        json_out(['error' => 'POST required'], 405);
    }
}

function format_bytes(?int $bytes): string
{
    if (!$bytes) {
        return '-';
    }
    $units = ['B', 'KB', 'MB', 'GB'];
    $i = (int) floor(log($bytes, 1024));
    $i = min($i, count($units) - 1);
    return round($bytes / (1024 ** $i), 2) . ' ' . $units[$i];
}

function get_setting(PDO $pdo, string $key, string $default = ''): string
{
    $stmt = $pdo->prepare('SELECT value FROM settings WHERE key = ?');
    $stmt->execute([$key]);
    $val = $stmt->fetchColumn();
    return $val !== false ? $val : $default;
}

function set_setting(PDO $pdo, string $key, string $value): void
{
    $stmt = $pdo->prepare(
        'INSERT INTO settings (key, value) VALUES (?, ?)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value'
    );
    $stmt->execute([$key, $value]);
}

// categories -> tags -> topics, with a live book count per topic (only pending books count on the sidebar)
function build_sidebar_tree(PDO $pdo): array
{
    $cats = $pdo->query(
        'SELECT id, name_ar FROM categories WHERE is_hidden = 0 ORDER BY sort_order, name_ar'
    )->fetchAll();

    $tags = $pdo->query(
        'SELECT id, category_id, name_ar FROM tags WHERE is_hidden = 0 ORDER BY sort_order, name_ar'
    )->fetchAll();

    $topics = $pdo->query(
        "SELECT t.id, t.tag_id, t.name_ar,
                (SELECT COUNT(*) FROM books b WHERE b.topic_id = t.id AND b.status = 'pending') AS book_count
         FROM topics t WHERE t.is_hidden = 0 ORDER BY t.sort_order, t.name_ar"
    )->fetchAll();

    $topicsByTag = [];
    foreach ($topics as $t) {
        $topicsByTag[$t['tag_id']][] = $t;
    }

    $tagsByCategory = [];
    foreach ($tags as $t) {
        $t['topics'] = $topicsByTag[$t['id']] ?? [];
        $tagsByCategory[$t['category_id']][] = $t;
    }

    $tree = [];
    foreach ($cats as $c) {
        $c['tags'] = $tagsByCategory[$c['id']] ?? [];
        $tree[] = $c;
    }

    return $tree;
}

function home_stats(PDO $pdo): array
{
    $total = (int) $pdo->query("SELECT COUNT(*) FROM books WHERE status != 'rejected'")->fetchColumn();
    $categories = (int) $pdo->query('SELECT COUNT(*) FROM categories')->fetchColumn();
    $authors = (int) $pdo->query('SELECT COUNT(*) FROM authors')->fetchColumn();
    $pending = (int) $pdo->query("SELECT COUNT(*) FROM books WHERE status = 'pending'")->fetchColumn();
    $moved = (int) $pdo->query("SELECT COUNT(*) FROM books WHERE status = 'moved'")->fetchColumn();

    $perCategory = $pdo->query(
        "SELECT c.name_ar, COUNT(b.id) AS cnt
         FROM categories c LEFT JOIN books b ON b.category_id = c.id AND b.status != 'rejected'
         GROUP BY c.id ORDER BY cnt DESC"
    )->fetchAll();

    return [
        'total_books' => $total,
        'categories' => $categories,
        'authors' => $authors,
        'downloaded' => $moved,  // "تم تحميله للمكتبة" = قبل تأكيد النقل بعد المقارنة
        'remaining' => $pending,
        'per_category' => $perCategory,
    ];
}
