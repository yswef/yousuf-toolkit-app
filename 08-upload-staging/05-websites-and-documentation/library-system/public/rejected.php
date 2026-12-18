<?php
require __DIR__ . '/bootstrap.php';
$page_title = 'المرفوضات - مكتبتي';
$books = $pdo->query("SELECT * FROM books WHERE status = 'rejected' ORDER BY rejected_at DESC")->fetchAll();
require __DIR__ . '/../includes/header.php';
?>
<h1>المرفوضات</h1>
<?php if (empty($books)): ?>
    <p style="color:var(--text-dim)">لا كتب مرفوضة.</p>
<?php endif; ?>
<?php foreach ($books as $book): ?>
    <?php $context = 'rejected'; include __DIR__ . '/../includes/book-row.php'; ?>
    <?php if (!empty($book['reject_note'])): ?>
        <p style="font-size:12px;color:var(--text-dim);margin-top:-6px;"><?= h($book['reject_note']) ?></p>
    <?php endif; ?>
<?php endforeach; ?>
<?php require __DIR__ . '/../includes/footer.php'; ?>
