<?php
require __DIR__ . '/bootstrap.php';
$page_title = 'الرئيسية - مكتبتي';
$stats = home_stats($pdo);
$totalForProgress = $stats['downloaded'] + $stats['remaining'];
$progressPct = $totalForProgress > 0 ? round($stats['downloaded'] / $totalForProgress * 100) : 0;
require __DIR__ . '/../includes/header.php';
?>
<h1>نظرة عامة</h1>

<div class="stats-grid">
    <div class="stat-card"><div class="num"><?= $stats['total_books'] ?></div><div class="label">إجمالي الكتب</div></div>
    <div class="stat-card"><div class="num"><?= $stats['categories'] ?></div><div class="label">الفئات</div></div>
    <div class="stat-card"><div class="num"><?= $stats['authors'] ?></div><div class="label">المؤلفون</div></div>
    <div class="stat-card"><div class="num"><?= $stats['downloaded'] ?></div><div class="label">تم تحميله للمكتبة</div></div>
</div>

<h2>تقدّم التحميل</h2>
<p style="font-size:13px;color:var(--text-dim)">
    <?= $stats['downloaded'] ?> تم تحميله من أصل <?= $totalForProgress ?> (<?= $stats['remaining'] ?> متبقٍ)
</p>
<div class="progress-bar"><div style="width:<?= $progressPct ?>%"></div></div>

<h2>توزيع الكتب على الفئات</h2>
<?php foreach ($stats['per_category'] as $row): ?>
    <div style="display:flex; justify-content:space-between; font-size:13px; padding:4px 0; border-bottom:1px solid var(--border)">
        <span><?= h($row['name_ar']) ?></span>
        <span><?= (int)$row['cnt'] ?></span>
    </div>
<?php endforeach; ?>

<?php require __DIR__ . '/../includes/footer.php'; ?>
