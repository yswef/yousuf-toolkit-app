<?php
// expects $pdo and optional $page_title to already be set by the including page
$page_title = $page_title ?? 'مكتبتي';
$tree = build_sidebar_tree($pdo);
?>
<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title><?= h($page_title) ?></title>
<link rel="stylesheet" href="/assets/css/style.css">
</head>
<body>
<button id="sidebarToggle" class="sidebar-toggle" aria-label="القائمة">☰</button>

<aside id="sidebar" class="sidebar">
    <div class="sidebar-head">
        <a href="/index.php" class="brand">مكتبتي</a>
    </div>
    <nav class="sidebar-top-links">
        <a href="/index.php">الرئيسية</a>
        <a href="/best-sellers.php">الأكثر مبيعاً</a>
        <a href="/search.php">بحث</a>
        <a href="/authors.php">المؤلفون</a>
        <a href="/favorites.php">المفضلة</a>
        <a href="/remaining.php">المتبقي</a>
        <a href="/moved.php">كتب منقولة</a>
        <a href="/deleted.php">المحذوفات</a>
        <a href="/rejected.php">المرفوضات</a>
        <a href="/extract.php">استخراج دفعة</a>
        <a href="/settings.php">الإعدادات</a>
    </nav>
    <div class="sidebar-tree">
    <?php foreach ($tree as $cat): ?>
        <details class="tree-category">
            <summary><?= h($cat['name_ar']) ?></summary>
            <?php foreach ($cat['tags'] as $tag): ?>
                <details class="tree-tag">
                    <summary><?= h($tag['name_ar']) ?></summary>
                    <div class="tree-topics">
                        <?php if (empty($tag['topics'])): ?>
                            <span class="tree-empty">لا توجد مواضيع بعد</span>
                        <?php endif; ?>
                        <?php foreach ($tag['topics'] as $topic): ?>
                            <a href="/topic.php?id=<?= (int)$topic['id'] ?>" class="tree-topic">
                                <?= h($topic['name_ar']) ?>
                                <span class="badge"><?= (int)$topic['book_count'] ?></span>
                            </a>
                        <?php endforeach; ?>
                    </div>
                </details>
            <?php endforeach; ?>
        </details>
    <?php endforeach; ?>
    </div>
</aside>

<div id="sidebarOverlay" class="sidebar-overlay"></div>

<main class="content">
