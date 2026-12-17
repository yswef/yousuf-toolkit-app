<?php
require __DIR__ . '/bootstrap.php';
$page_title = 'المؤلفون - مكتبتي';
$authors = $pdo->query(
    "SELECT a.*, COUNT(b.id) AS book_count
     FROM authors a LEFT JOIN books b ON b.author_id = a.id AND b.status != 'rejected'
     GROUP BY a.id ORDER BY a.name_ar"
)->fetchAll();
require __DIR__ . '/../includes/header.php';
?>
<h1>المؤلفون</h1>
<?php foreach ($authors as $a): ?>
    <a href="/author.php?id=<?= (int)$a['id'] ?>" style="display:flex; justify-content:space-between; padding:10px 0; border-bottom:1px solid var(--border);">
        <span><?= $a['is_favorite'] ? '★ ' : '' ?><?= h($a['name_ar']) ?></span>
        <span class="badge"><?= (int)$a['book_count'] ?></span>
    </a>
<?php endforeach; ?>
<?php require __DIR__ . '/../includes/footer.php'; ?>
