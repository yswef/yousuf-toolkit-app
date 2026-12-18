<?php
require __DIR__ . '/bootstrap.php';
$authorId = (int) ($_GET['id'] ?? 0);
$stmt = $pdo->prepare('SELECT * FROM authors WHERE id = ?');
$stmt->execute([$authorId]);
$author = $stmt->fetch();
if (!$author) {
    http_response_code(404);
    die('المؤلف غير موجود');
}
$booksStmt = $pdo->prepare("SELECT * FROM books WHERE author_id = ? AND status != 'rejected' ORDER BY release_date DESC");
$booksStmt->execute([$authorId]);
$books = $booksStmt->fetchAll();

$page_title = $author['name_ar'] . ' - مكتبتي';
require __DIR__ . '/../includes/header.php';
?>
<h1>
    <span class="copyable" data-copy="<?= h($author['name_ar']) ?>"><?= h($author['name_ar']) ?></span>
    <button class="btn-icon author-favorite-toggle<?= $author['is_favorite'] ? ' active' : '' ?>"
            data-author-id="<?= (int)$author['id'] ?>" title="مفضلة">★</button>
</h1>
<?php if (!empty($author['name_en'])): ?>
    <p class="copyable" data-copy="<?= h($author['name_en']) ?>" style="color:var(--text-dim)"><?= h($author['name_en']) ?></p>
<?php endif; ?>
<?php if (!empty($author['bio'])): ?><p><?= nl2br(h($author['bio'])) ?></p><?php endif; ?>
<p style="font-size:13px; color:var(--text-dim)">
    <?= h($author['nationality'] ?? '') ?> <?= $author['birth_year'] ? '· ' . h($author['birth_year']) : '' ?>
</p>

<h2>كتب المؤلف (<?= count($books) ?>)</h2>
<a class="btn" href="/add-book.php?author_id=<?= $authorId ?>" style="margin-bottom:14px; display:inline-block;">+ إضافة كتاب لهذا المؤلف</a>
<?php foreach ($books as $book): ?>
    <?php $context = $book['status']; include __DIR__ . '/../includes/book-row.php'; ?>
<?php endforeach; ?>

<?php require __DIR__ . '/../includes/footer.php'; ?>
