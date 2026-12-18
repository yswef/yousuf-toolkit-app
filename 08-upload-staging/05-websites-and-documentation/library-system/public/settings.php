<?php
require __DIR__ . '/bootstrap.php';
$page_title = 'الإعدادات - مكتبتي';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    set_setting($pdo, 'export_format', $_POST['export_format'] ?? 'json');
    set_setting($pdo, 'post_export_action', $_POST['post_export_action'] ?? 'keep_as_extracted');

    $hiddenIds = $_POST['hidden_categories'] ?? [];
    $pdo->exec('UPDATE categories SET is_hidden = 0');
    if (!empty($hiddenIds)) {
        $placeholders = implode(',', array_fill(0, count($hiddenIds), '?'));
        $pdo->prepare("UPDATE categories SET is_hidden = 1 WHERE id IN ({$placeholders})")
            ->execute(array_map('intval', $hiddenIds));
    }
    header('Location: /settings.php?saved=1');
    exit;
}

$exportFormat = get_setting($pdo, 'export_format', 'json');
$postExport = get_setting($pdo, 'post_export_action', 'keep_as_extracted');
$categories = $pdo->query('SELECT id, name_ar, is_hidden FROM categories ORDER BY sort_order, name_ar')->fetchAll();

require __DIR__ . '/../includes/header.php';
?>
<h1>الإعدادات</h1>
<?php if (!empty($_GET['saved'])): ?><p style="color:var(--green)">تم الحفظ.</p><?php endif; ?>

<form method="post">
    <h2>صيغة الاستخراج</h2>
    <div class="field-row">
        <label><input type="radio" name="export_format" value="json" <?= $exportFormat === 'json' ? 'checked' : '' ?>> JSON فقط</label>
    </div>
    <div class="field-row">
        <label><input type="radio" name="export_format" value="json_zip" <?= $exportFormat === 'json_zip' ? 'checked' : '' ?>> JSON + ZIP (مع ملفات الـPDF)</label>
    </div>

    <h2>بعد التصدير</h2>
    <div class="field-row">
        <label><input type="radio" name="post_export_action" value="keep_as_extracted" <?= $postExport === 'keep_as_extracted' ? 'checked' : '' ?>> تسجيل الدفعة كمُصدَّرة (تبقى بالسجل)</label>
    </div>
    <div class="field-row">
        <label><input type="radio" name="post_export_action" value="delete_batch" <?= $postExport === 'delete_batch' ? 'checked' : '' ?>> حذف الدفعة نهائياً بعد التصدير</label>
    </div>

    <h2>الفئات المنتهية (تُخفى من الموقع مع كتبها)</h2>
    <?php foreach ($categories as $c): ?>
        <div class="field-row">
            <label><input type="checkbox" name="hidden_categories[]" value="<?= $c['id'] ?>" <?= $c['is_hidden'] ? 'checked' : '' ?>> <?= h($c['name_ar']) ?></label>
        </div>
    <?php endforeach; ?>

    <button type="submit" class="btn">حفظ الإعدادات</button>
</form>

<?php require __DIR__ . '/../includes/footer.php'; ?>
