<?php
require __DIR__ . '/bootstrap.php';
$page_title = 'إضافة كتاب - مكتبتي';
$presetTopicId = (int) ($_GET['topic_id'] ?? 0);
$presetAuthorId = (int) ($_GET['author_id'] ?? 0);
$categories = $pdo->query('SELECT id, name_ar FROM categories ORDER BY sort_order, name_ar')->fetchAll();

$presetTag = null; $presetCat = null;
if ($presetTopicId) {
    $stmt = $pdo->prepare('SELECT t.tag_id, tg.category_id FROM topics t JOIN tags tg ON tg.id = t.tag_id WHERE t.id = ?');
    $stmt->execute([$presetTopicId]);
    $r = $stmt->fetch();
    if ($r) { $presetTag = $r['tag_id']; $presetCat = $r['category_id']; }
}

require __DIR__ . '/../includes/header.php';
?>
<h1>إضافة كتاب</h1>
<form id="addBookForm">
    <div class="field-row">
        <label>اسم الكتاب (عربي) *</label>
        <input type="text" name="name_ar" required>
    </div>
    <div class="field-row">
        <label>اسم الكتاب (إنجليزي)</label>
        <input type="text" name="name_en">
    </div>

    <div class="field-row">
        <label>الفئة *</label>
        <select name="category_id" id="catSelect" required>
            <option value="">اختر</option>
            <?php foreach ($categories as $c): ?>
                <option value="<?= $c['id'] ?>" <?= $presetCat == $c['id'] ? 'selected' : '' ?>><?= h($c['name_ar']) ?></option>
            <?php endforeach; ?>
        </select>
    </div>
    <div class="field-row">
        <label>الوسم *</label>
        <select name="tag_id" id="tagSelect" required><option value="">اختر الفئة أولاً</option></select>
    </div>
    <div class="field-row">
        <label>الموضوع *</label>
        <select name="topic_id" id="topicSelect" required><option value="">اختر الوسم أولاً</option></select>
    </div>
    <div class="field-row">
        <label>موضوع جديد (إن لم يكن موجوداً)</label>
        <input type="text" name="new_topic_name" placeholder="اكتب اسم موضوع جديد ليُضاف تحت الوسم المختار">
    </div>

    <div class="field-row">
        <label>اسم المؤلف (عربي)</label>
        <input type="text" name="author_ar" value="<?= $presetAuthorId ? h($pdo->query('SELECT name_ar FROM authors WHERE id=' . $presetAuthorId)->fetchColumn()) : '' ?>">
    </div>
    <div class="field-row">
        <label>اسم المؤلف (إنجليزي)</label>
        <input type="text" name="author_en">
    </div>

    <div class="field-row">
        <label>لغة الكتاب *</label>
        <input type="text" name="language" placeholder="عربي / إنجليزي / ..." required>
    </div>
    <div class="field-row">
        <label><input type="checkbox" name="is_bilingual" value="1"> متوفر بلغتين</label>
    </div>

    <div class="field-row">
        <label>الوصف</label>
        <textarea name="description" rows="3"></textarea>
    </div>
    <div class="field-row">
        <label>التقييم (من 5)</label>
        <input type="number" step="0.01" min="0" max="5" name="rating" value="0">
    </div>
    <div class="field-row">
        <label>عدد النسخ المباعة</label>
        <input type="number" name="sales_count" value="0">
    </div>
    <div class="field-row">
        <label>عدد الصفحات (كما هو مسجل بالمصدر)</label>
        <input type="number" name="page_count" value="0">
    </div>
    <div class="field-row">
        <label>حجم الملف (كما هو مسجل بالمصدر، مثال: 12.4 MB)</label>
        <input type="text" name="file_size">
    </div>
    <div class="field-row">
        <label>تاريخ الإصدار</label>
        <input type="text" name="release_date" placeholder="YYYY أو YYYY-MM-DD">
    </div>
    <div class="field-row">
        <label>الناشر</label>
        <input type="text" name="publisher">
    </div>
    <div class="field-row">
        <label>ISBN</label>
        <input type="text" name="isbn">
    </div>
    <div class="field-row">
        <label>رابط التحميل / أين تجده</label>
        <input type="text" name="download_url">
    </div>
    <div class="field-row">
        <label><input type="checkbox" name="has_part2" value="1" id="hasPart2"> له جزء ثانٍ / تابع لسلسلة</label>
    </div>
    <div id="seriesFields" style="display:none;">
        <div class="field-row">
            <label>اسم السلسلة</label>
            <input type="text" name="series_name">
        </div>
        <div class="field-row">
            <label>رقم هذا الجزء</label>
            <input type="number" name="part_number" value="1">
        </div>
    </div>

    <button type="submit" class="btn">حفظ الكتاب</button>
</form>

<script>
document.getElementById('hasPart2').addEventListener('change', e => {
    document.getElementById('seriesFields').style.display = e.target.checked ? 'block' : 'none';
});

const catSelect = document.getElementById('catSelect');
const tagSelect = document.getElementById('tagSelect');
const topicSelect = document.getElementById('topicSelect');

async function loadTags(catId, preselect) {
    tagSelect.innerHTML = '<option value="">جاري التحميل...</option>';
    const r = await fetch('/actions/get_tags.php?category_id=' + catId).then(r => r.json());
    tagSelect.innerHTML = '<option value="">اختر</option>' +
        r.map(t => `<option value="${t.id}" ${t.id == preselect ? 'selected' : ''}>${t.name_ar}</option>`).join('');
}
async function loadTopics(tagId, preselect) {
    topicSelect.innerHTML = '<option value="">جاري التحميل...</option>';
    const r = await fetch('/actions/get_topics.php?tag_id=' + tagId).then(r => r.json());
    topicSelect.innerHTML = '<option value="">اختر (أو اترك فاضي إن كتبت موضوعاً جديداً)</option>' +
        r.map(t => `<option value="${t.id}" ${t.id == preselect ? 'selected' : ''}>${t.name_ar}</option>`).join('');
}

catSelect.addEventListener('change', () => catSelect.value && loadTags(catSelect.value));
tagSelect.addEventListener('change', () => tagSelect.value && loadTopics(tagSelect.value));

<?php if ($presetCat): ?>
loadTags(<?= (int)$presetCat ?>, <?= (int)$presetTag ?>).then(() => loadTopics(<?= (int)$presetTag ?>, <?= (int)$presetTopicId ?>));
<?php endif; ?>

document.getElementById('addBookForm').addEventListener('submit', async e => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const data = Object.fromEntries(fd.entries());
    try {
        const res = await fetch('/actions/add_book.php', {
            method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(data)
        });
        const out = await res.json();
        if (!res.ok) throw new Error(out.error || 'فشل الحفظ');
        window.location.href = '/topic.php?id=' + out.topic_id;
    } catch (err) {
        alert(err.message);
    }
});
</script>

<?php require __DIR__ . '/../includes/footer.php'; ?>
