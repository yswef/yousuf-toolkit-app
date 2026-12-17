<?php
require __DIR__ . '/bootstrap.php';
$bookId = (int) ($_GET['id'] ?? 0);
$stmt = $pdo->prepare(
    'SELECT b.*, a.name_ar AS author_ar, a.name_en AS author_en, a.id AS author_id
     FROM books b LEFT JOIN authors a ON a.id = b.author_id WHERE b.id = ?'
);
$stmt->execute([$bookId]);
$book = $stmt->fetch();
if (!$book) {
    http_response_code(404);
    die('الكتاب غير موجود');
}
$keywords = json_decode($book['keywords'] ?? '[]', true) ?: [];
$similar = json_decode($book['similar_books'] ?? '[]', true) ?: [];

$page_title = $book['name_ar'] . ' - مكتبتي';
require __DIR__ . '/../includes/header.php';
?>
<div class="book-cover-placeholder" style="width:100px; height:140px; margin-bottom:12px;">
    <?php if (!empty($book['cover_image'])): ?>
        <img src="<?= h($book['cover_image']) ?>" alt="">
    <?php else: ?>لا غلاف<?php endif; ?>
</div>

<h1 class="copyable" data-copy="<?= h($book['name_ar']) ?>"><?= h($book['name_ar']) ?></h1>
<?php if (!empty($book['name_en'])): ?>
    <p class="copyable" data-copy="<?= h($book['name_en']) ?>" style="color:var(--text-dim)"><?= h($book['name_en']) ?></p>
<?php endif; ?>

<p>
    <span class="rating-pill">★ <?= h((string)$book['rating']) ?></span>
    <?php if (!empty($book['author_ar'])): ?>
        · <a class="copyable" data-copy="<?= h($book['author_ar']) ?>" href="/author.php?id=<?= (int)$book['author_id'] ?>"><?= h($book['author_ar']) ?></a>
    <?php endif; ?>
</p>

<?php if (!empty($book['description'])): ?><p><?= nl2br(h($book['description'])) ?></p><?php endif; ?>

<h2>بيانات تقنية</h2>
<table style="width:100%; font-size:13px; border-collapse:collapse;">
    <?php
    $rows = [
        'اللغة' => $book['language'],
        'متوفر بلغتين' => $book['is_bilingual'] ? 'نعم' : 'لا',
        'عدد الصفحات' => $book['page_count'],
        'حجم الملف' => $book['file_size'],
        'الصيغة' => $book['file_format'],
        'الناشر' => $book['publisher'],
        'ISBN' => $book['isbn'],
        'تاريخ الإصدار' => $book['release_date'],
        'عدد النسخ المباعة' => number_format((float)$book['sales_count']),
        'مستوى الصعوبة' => $book['difficulty_level'],
        'الجمهور المستهدف' => $book['target_audience'],
    ];
    foreach ($rows as $label => $val):
        if ($val === null || $val === '') continue;
    ?>
        <tr style="border-bottom:1px solid var(--border);">
            <td style="padding:6px 0; color:var(--text-dim);"><?= h($label) ?></td>
            <td style="padding:6px 0; text-align:left;"><?= h((string)$val) ?></td>
        </tr>
    <?php endforeach; ?>
</table>

<?php if (!empty($book['download_url'])): ?>
    <h2>مصدر التحميل</h2>
    <p style="word-break:break-all;"><a href="<?= h($book['download_url']) ?>" target="_blank"><?= h($book['download_url']) ?></a></p>
<?php endif; ?>

<?php if (!empty($keywords)): ?>
    <h2>كلمات مفتاحية</h2>
    <p><?= h(implode('، ', $keywords)) ?></p>
<?php endif; ?>

<?php if (!empty($similar)): ?>
    <h2>كتب مشابهة</h2>
    <p><?= h(implode('، ', $similar)) ?></p>
<?php endif; ?>

<?php require __DIR__ . '/../includes/footer.php'; ?>
