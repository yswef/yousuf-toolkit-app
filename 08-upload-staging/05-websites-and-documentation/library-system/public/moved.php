<?php
require __DIR__ . '/bootstrap.php';
$page_title = 'كتب منقولة - مكتبتي';

$rows = $pdo->query(
    "SELECT b.*, c.name_ar AS cat_name, tg.name_ar AS tag_name
     FROM books b
     LEFT JOIN categories c ON c.id = b.category_id
     LEFT JOIN tags tg ON tg.id = b.tag_id
     WHERE b.status = 'moved'
     ORDER BY c.sort_order, tg.sort_order, b.moved_at DESC"
)->fetchAll();

$grouped = [];
foreach ($rows as $r) {
    $cat = $r['cat_name'] ?? 'بدون فئة';
    $tag = $r['tag_name'] ?? 'بدون وسم';
    $grouped[$cat][$tag][] = $r;
}

require __DIR__ . '/../includes/header.php';
?>
<h1>كتب منقولة</h1>

<?php if (empty($grouped)): ?>
    <p style="color:var(--text-dim)">لا كتب منقولة بعد.</p>
<?php endif; ?>

<?php foreach ($grouped as $catName => $tags): ?>
    <details open>
        <summary style="font-weight:bold; padding:8px 0;"><?= h($catName) ?></summary>
        <?php foreach ($tags as $tagName => $books): ?>
            <details style="margin-right:14px;">
                <summary style="padding:6px 0;"><?= h($tagName) ?> (<?= count($books) ?>)</summary>
                <?php foreach ($books as $book): ?>
                    <?php $context = 'moved'; include __DIR__ . '/../includes/book-row.php'; ?>
                <?php endforeach; ?>
            </details>
        <?php endforeach; ?>
    </details>
<?php endforeach; ?>

<?php require __DIR__ . '/../includes/footer.php'; ?>
