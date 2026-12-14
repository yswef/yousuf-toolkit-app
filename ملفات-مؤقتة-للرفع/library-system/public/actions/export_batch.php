<?php
require __DIR__ . '/../bootstrap.php';
require_post();

$in = json_decode(file_get_contents('php://input'), true);
$batchId = (int) ($in['batch_id'] ?? 0);

$stmt = $pdo->prepare("SELECT * FROM extraction_batches WHERE id = ? AND status = 'open'");
$stmt->execute([$batchId]);
$batch = $stmt->fetch();
if (!$batch) {
    json_out(['error' => 'batch not found or already extracted'], 404);
}

$booksStmt = $pdo->prepare('SELECT b.*, a.name_ar AS author_ar, a.name_en AS author_en, a.bio, a.birth_year, a.nationality, a.website FROM books b LEFT JOIN authors a ON a.id = b.author_id WHERE b.extraction_batch_id = ?');
$booksStmt->execute([$batchId]);
$books = $booksStmt->fetchAll();

if (empty($books)) {
    json_out(['error' => 'batch has no books'], 422);
}

$payload = [];
foreach ($books as $b) {
    $payload[] = [
        'اسم_الكتاب' => $b['name_ar'],
        'فئة_الكتاب' => $pdo->query('SELECT name_ar FROM categories WHERE id = ' . (int)$b['category_id'])->fetchColumn() ?: '',
        'تصنيفات_الكتاب' => json_decode($b['keywords'] ?? '[]', true) ?: [],
        'تاريخ_الاصدار' => $b['release_date'] ?? '',
        'اسم_المؤلف' => $b['author_ar'] ?? '',
        'وصف_الكتاب' => $b['description'] ?? '',
        'تقييم_الكتاب' => (float) $b['rating'],
        'عدد_النسخ_المباعة' => (int) $b['sales_count'],
        'عدد_الصفحات' => (int) $b['page_count'],
        'يتوفر_جزء_ثاني' => (bool) $b['has_part2'],
        'اسم_السلسلة' => $b['series_id'] ? ($pdo->query('SELECT name_ar FROM series WHERE id = ' . (int)$b['series_id'])->fetchColumn() ?: '') : '',
        'رقم_الجزء_في_السلسلة' => (int) $b['part_number'],
        'كتب_المؤلف_الاخرى' => [],
        'بيانات_المؤلف' => [
            'الاسم' => $b['author_ar'] ?? '',
            'السيرة' => $b['bio'] ?? '',
            'سنة_الميلاد' => $b['birth_year'] ?? '',
            'الجنسية' => $b['nationality'] ?? '',
            'الموقع_الرسمي' => $b['website'] ?? '',
        ],
        'كتب_مشابهة' => json_decode($b['similar_books'] ?? '[]', true) ?: [],
        'كلمات_بحث_مفتاحية' => json_decode($b['keywords'] ?? '[]', true) ?: [],
        'لغة_الكتاب' => $b['language'] ?? '',
        'الناشر' => $b['publisher'] ?? '',
        'رقم_isbn' => $b['isbn'] ?? '',
        'صيغة_الملف' => $b['file_format'] ?? 'PDF',
        'حجم_الملف' => $b['file_size'] ?? '',
        'رابط_التحميل' => $b['download_url'] ?? '',
        'حالة_القراءة' => $b['read_status'] ?? 'غير_مقروء',
        'تقييمي_الشخصي' => (int) $b['my_rating'],
        'ملاحظاتي' => $b['my_notes'] ?? '',
        'عدد_مرات_القراءة' => (int) $b['read_count'],
        'مستوى_الصعوبة' => $b['difficulty_level'] ?? '',
        'الجمهور_المستهدف' => $b['target_audience'] ?? '',
        'تاريخ_الاضافة' => $b['added_at'] ?? '',
    ];
}

if (!is_dir(EXPORT_BATCH_DIR)) {
    mkdir(EXPORT_BATCH_DIR, 0775, true);
}

$stamp = date('Ymd_His');
$jsonName = "batch_{$batchId}_{$stamp}.json";
$jsonPath = EXPORT_BATCH_DIR . '/' . $jsonName;
file_put_contents($jsonPath, json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));

$exportFormat = get_setting($pdo, 'export_format', 'json');
$downloadFile = $jsonName;

if ($exportFormat === 'json_zip' && class_exists('ZipArchive')) {
    $zipName = "batch_{$batchId}_{$stamp}.zip";
    $zipPath = EXPORT_BATCH_DIR . '/' . $zipName;
    $zip = new ZipArchive();
    if ($zip->open($zipPath, ZipArchive::CREATE) === true) {
        $zip->addFile($jsonPath, $jsonName);
        foreach ($books as $b) {
            if (!empty($b['uploaded_pdf_path']) && file_exists($b['uploaded_pdf_path'])) {
                $zip->addFile($b['uploaded_pdf_path'], 'pdfs/' . basename($b['uploaded_pdf_path']));
            }
        }
        $zip->close();
        $downloadFile = $zipName;
    } else {
        app_log("Failed to create zip for batch {$batchId}, falling back to json-only download");
    }
}

$postExport = get_setting($pdo, 'post_export_action', 'keep_as_extracted');
try {
    $pdo->beginTransaction();
    if ($postExport === 'delete_batch') {
        $pdo->prepare('UPDATE books SET extraction_batch_id = NULL WHERE extraction_batch_id = ?')->execute([$batchId]);
        $pdo->prepare('DELETE FROM extraction_batches WHERE id = ?')->execute([$batchId]);
    } else {
        $pdo->prepare("UPDATE extraction_batches SET status = 'extracted', extracted_at = datetime('now') WHERE id = ?")->execute([$batchId]);
    }
    $pdo->commit();
} catch (Throwable $e) {
    $pdo->rollBack();
    app_log('export_batch post-export step failed: ' . $e->getMessage());
    json_out(['error' => 'export file was created but closing the batch failed, check storage/app.log'], 500);
}

json_out(['ok' => true, 'download_url' => '/actions/download_export.php?file=' . urlencode($downloadFile)]);
