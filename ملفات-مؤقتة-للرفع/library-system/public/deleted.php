<?php
require __DIR__ . '/bootstrap.php';
$page_title = 'المحذوفات - مكتبتي';
$books = $pdo->query("SELECT * FROM books WHERE status = 'deleted' ORDER BY deleted_at DESC")->fetchAll();
require __DIR__ . '/../includes/header.php';
?>
<h1>المحذوفات</h1>
<?php if (empty($books)): ?>
    <p style="color:var(--text-dim)">السلة فارغة.</p>
<?php endif; ?>
<?php foreach ($books as $book): ?>
    <?php $context = 'deleted'; include __DIR__ . '/../includes/book-row.php'; ?>
<?php endforeach; ?>
<?php require __DIR__ . '/../includes/footer.php'; ?>
