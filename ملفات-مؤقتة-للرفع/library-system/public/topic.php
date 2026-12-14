<?php
require __DIR__ . '/bootstrap.php';

$topicId = (int) ($_GET['id'] ?? 0);
$stmt = $pdo->prepare(
    'SELECT t.*, tg.name_ar AS tag_name, c.name_ar AS cat_name
     FROM topics t JOIN tags tg ON tg.id = t.tag_id JOIN categories c ON c.id = tg.category_id
     WHERE t.id = ?'
);
$stmt->execute([$topicId]);
$topic = $stmt->fetch();
if (!$topic) {
    http_response_code(404);
    die('الموضوع غير موجود');
}

$booksStmt = $pdo->prepare("SELECT * FROM books WHERE topic_id = ? AND status = 'pending' ORDER BY rating DESC, added_at DESC");
$booksStmt->execute([$topicId]);
$books = $booksStmt->fetchAll();

$page_title = $topic['name_ar'] . ' - مكتبتي';
require __DIR__ . '/../includes/header.php';
?>
<p style="font-size:12px;color:var(--text-dim)"><?= h($topic['cat_name']) ?> / <?= h($topic['tag_name']) ?></p>
<h1><?= h($topic['name_ar']) ?></h1>
<a class="btn" href="/add-book.php?topic_id=<?= $topicId ?>" style="margin-bottom:14px; display:inline-block;">+ إضافة كتاب</a>

<?php if (empty($books)): ?>
    <p style="color:var(--text-dim)">لا كتب مضافة بعد لهذا الموضوع.</p>
<?php endif; ?>

<?php foreach ($books as $book): ?>
    <?php $context = 'pending'; include __DIR__ . '/../includes/book-row.php'; ?>
<?php endforeach; ?>

<?php require __DIR__ . '/../includes/modals.php'; ?>
<?php require __DIR__ . '/../includes/footer.php'; ?>
