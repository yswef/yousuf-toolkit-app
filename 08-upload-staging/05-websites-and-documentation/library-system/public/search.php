<?php
require __DIR__ . '/bootstrap.php';
$page_title = 'بحث - مكتبتي';
$q = trim($_GET['q'] ?? '');
$results = [];
if ($q !== '') {
    $stmt = $pdo->prepare(
        "SELECT * FROM books WHERE status != 'rejected' AND (name_ar LIKE ? OR name_en LIKE ?)
         ORDER BY rating DESC LIMIT 50"
    );
    $like = '%' . $q . '%';
    $stmt->execute([$like, $like]);
    $results = $stmt->fetchAll();
}
require __DIR__ . '/../includes/header.php';
?>
<h1>بحث</h1>
<form method="get" style="display:flex; gap:8px; margin-bottom:16px;">
    <input type="text" name="q" value="<?= h($q) ?>" placeholder="اسم الكتاب..." style="flex:1; padding:10px; border-radius:8px; border:1px solid var(--border); background:var(--surface-2); color:var(--text);">
    <button class="btn" type="submit">بحث</button>
</form>

<?php if ($q !== '' && empty($results)): ?>
    <p style="color:var(--text-dim)">لا نتائج لـ "<?= h($q) ?>"</p>
<?php endif; ?>
<?php foreach ($results as $book): ?>
    <?php $context = $book['status']; include __DIR__ . '/../includes/book-row.php'; ?>
<?php endforeach; ?>

<?php require __DIR__ . '/../includes/footer.php'; ?>
