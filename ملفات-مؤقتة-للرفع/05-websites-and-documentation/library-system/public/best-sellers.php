<?php
require __DIR__ . '/bootstrap.php';
$page_title = 'الأكثر مبيعاً - مكتبتي';
$rows = $pdo->query('SELECT * FROM best_sellers ORDER BY domain, sort_order')->fetchAll();
$byDomain = [];
foreach ($rows as $r) {
    $byDomain[$r['domain']][] = $r;
}
require __DIR__ . '/../includes/header.php';
?>
<h1>الأكثر مبيعاً وتقييماً</h1>
<p style="font-size:12px; color:var(--text-dim)">
    قائمة أولية مرجعية (تقييمات ومبيعات تقريبية) — تُوسّع تدريجياً لتغطي بقية المجالات.
</p>

<?php foreach ($byDomain as $domain => $books): ?>
    <h2><?= h($domain) ?></h2>
    <?php foreach ($books as $b): ?>
        <div class="book-row">
            <div class="book-cover-placeholder">لا غلاف</div>
            <div class="book-info">
                <div class="book-title copyable" data-copy="<?= h($b['book_name_ar']) ?>"><?= h($b['book_name_ar']) ?></div>
                <div class="book-meta">
                    <span class="rating-pill">★ <?= h((string)$b['rating']) ?></span>
                    <span class="copyable" data-copy="<?= h($b['book_name_en']) ?>"><?= h($b['book_name_en']) ?></span>
                    · <?= h($b['author_name']) ?>
                    · <?= number_format((float)$b['sales_count']) ?> نسخة
                </div>
            </div>
        </div>
    <?php endforeach; ?>
<?php endforeach; ?>

<?php require __DIR__ . '/../includes/footer.php'; ?>
