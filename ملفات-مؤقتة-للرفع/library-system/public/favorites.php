<?php
require __DIR__ . '/bootstrap.php';
$page_title = 'المفضلة - مكتبتي';
$books = $pdo->query("SELECT * FROM books WHERE is_favorite = 1 AND status != 'rejected' ORDER BY added_at DESC")->fetchAll();
$authors = $pdo->query('SELECT * FROM authors WHERE is_favorite = 1 ORDER BY name_ar')->fetchAll();
require __DIR__ . '/../includes/header.php';
?>
<h1>المفضلة</h1>

<h2>كتب مفضلة</h2>
<?php if (empty($books)): ?>
    <p style="color:var(--text-dim)">لا كتب مفضلة بعد.</p>
<?php endif; ?>
<?php foreach ($books as $book): ?>
    <?php $context = $book['status']; include __DIR__ . '/../includes/book-row.php'; ?>
<?php endforeach; ?>

<h2>مؤلفون مفضلون</h2>
<?php if (empty($authors)): ?>
    <p style="color:var(--text-dim)">لا مؤلفون مفضلون بعد.</p>
<?php endif; ?>
<?php foreach ($authors as $a): ?>
    <a href="/author.php?id=<?= (int)$a['id'] ?>" style="display:block; padding:8px 0; border-bottom:1px solid var(--border);">
        ★ <?= h($a['name_ar']) ?>
    </a>
<?php endforeach; ?>

<?php require __DIR__ . '/../includes/footer.php'; ?>
