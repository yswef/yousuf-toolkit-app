<?php
require __DIR__ . '/bootstrap.php';
$page_title = 'المتبقي - مكتبتي';

$rows = $pdo->query(
    "SELECT r.*, c.name_ar AS cat_name, s.name_ar AS series_name, s.color_code
     FROM remaining_books r
     LEFT JOIN categories c ON c.id = r.category_id
     LEFT JOIN series s ON s.id = r.series_id
     WHERE r.fulfilled = 0
     ORDER BY c.sort_order, r.series_id, r.part_number"
)->fetchAll();

$byCategory = [];
foreach ($rows as $r) {
    $byCategory[$r['cat_name'] ?? 'بدون فئة'][] = $r;
}

require __DIR__ . '/../includes/header.php';
?>
<h1>المتبقي</h1>
<p style="font-size:13px; color:var(--text-dim)">أجزاء سلاسل لم تُضف بعد، وترجمات ناقصة لكتب أضفتها.</p>

<?php if (empty($rows)): ?>
    <p style="color:var(--text-dim)">لا يوجد متبقي حالياً 🎉</p>
<?php endif; ?>

<?php foreach ($byCategory as $catName => $items): ?>
    <h2><?= h($catName) ?></h2>
    <?php
    $seriesGroups = [];
    $loose = [];
    foreach ($items as $it) {
        if ($it['series_id']) {
            $seriesGroups[$it['series_id']]['name'] = $it['series_name'];
            $seriesGroups[$it['series_id']]['color'] = $it['color_code'];
            $seriesGroups[$it['series_id']]['items'][] = $it;
        } else {
            $loose[] = $it;
        }
    }
    ?>
    <?php foreach ($seriesGroups as $sg): ?>
        <details class="series-group" style="border-color: <?= h($sg['color']) ?>; padding:8px;">
            <summary><?= h($sg['name']) ?> — <?= count($sg['items']) ?> جزء متبقٍ</summary>
            <?php foreach ($sg['items'] as $it): ?>
                <div style="padding:6px 0; display:flex; justify-content:space-between;">
                    <span><?= h($it['name_ar'] ?: $it['name_en']) ?> <?= $it['part_number'] ? '— جزء ' . (int)$it['part_number'] : '' ?></span>
                    <span class="badge"><?= h($it['reason'] === 'missing_translation' ? 'ترجمة ' . h($it['language_needed']) : 'جزء ناقص') ?></span>
                </div>
            <?php endforeach; ?>
        </details>
    <?php endforeach; ?>
    <?php foreach ($loose as $it): ?>
        <div class="book-row" style="padding:10px;">
            <div class="book-info">
                <div class="book-title"><?= h($it['name_ar'] ?: $it['name_en']) ?></div>
                <div class="book-meta"><?= h($it['reason'] === 'missing_translation' ? 'بحاجة لترجمة: ' . h($it['language_needed']) : 'جزء ناقص') ?></div>
            </div>
        </div>
    <?php endforeach; ?>
<?php endforeach; ?>

<?php require __DIR__ . '/../includes/footer.php'; ?>
