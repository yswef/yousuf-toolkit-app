<?php
require __DIR__ . '/bootstrap.php';
$page_title = 'استخراج دفعة - مكتبتي';

$batch = $pdo->query("SELECT * FROM extraction_batches WHERE status = 'open' ORDER BY id DESC LIMIT 1")->fetch();
$books = [];
if ($batch) {
    $stmt = $pdo->prepare("SELECT b.*, a.name_ar AS author_ar FROM books b LEFT JOIN authors a ON a.id = b.author_id WHERE b.extraction_batch_id = ?");
    $stmt->execute([$batch['id']]);
    $books = $stmt->fetchAll();
}
$exportFormat = get_setting($pdo, 'export_format', 'json');

require __DIR__ . '/../includes/header.php';
?>
<h1>استخراج دفعة</h1>

<?php if (!$batch || empty($books)): ?>
    <p style="color:var(--text-dim)">لا توجد دفعة مفتوحة حالياً — الدفعة تتكوّن تلقائياً عند تأكيد نقل أول كتاب.</p>
<?php else: ?>
    <p>الدفعة الحالية: <strong><?= count($books) ?></strong> كتاب · صيغة التصدير الحالية: <strong><?= h($exportFormat === 'json_zip' ? 'JSON + ZIP' : 'JSON فقط') ?></strong>
        (<a href="/settings.php">تغيير</a>)</p>

    <?php foreach ($books as $book): ?>
        <?php $context = 'moved'; include __DIR__ . '/../includes/book-row.php'; ?>
    <?php endforeach; ?>

    <button class="btn" id="exportBtn" data-batch-id="<?= (int)$batch['id'] ?>">تصدير هذه الدفعة</button>
<?php endif; ?>

<script>
document.getElementById('exportBtn')?.addEventListener('click', async (e) => {
    const btn = e.target;
    btn.disabled = true;
    btn.textContent = 'جاري التصدير...';
    try {
        const r = await fetch('/actions/export_batch.php', {
            method: 'POST', headers: {'Content-Type':'application/json'},
            body: JSON.stringify({ batch_id: btn.dataset.batchId })
        }).then(r => r.json());
        if (r.error) throw new Error(r.error);
        window.location.href = r.download_url;
        setTimeout(() => window.location.reload(), 800);
    } catch (err) {
        alert('فشل التصدير: ' + err.message);
        btn.disabled = false;
        btn.textContent = 'تصدير هذه الدفعة';
    }
});
</script>

<?php require __DIR__ . '/../includes/footer.php'; ?>
