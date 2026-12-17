<?php
require __DIR__ . '/../bootstrap.php';
require_once __DIR__ . '/../../includes/pdf-helpers.php';
require_post();

$bookId = (int) ($_POST['book_id'] ?? 0);
$stmt = $pdo->prepare('SELECT * FROM books WHERE id = ?');
$stmt->execute([$bookId]);
$book = $stmt->fetch();
if (!$book) {
    json_out(['error' => 'book not found'], 404);
}

if (empty($_FILES['pdf_file']) || $_FILES['pdf_file']['error'] !== UPLOAD_ERR_OK) {
    json_out(['error' => 'upload failed, check php.ini upload_max_filesize/post_max_size'], 422);
}

$tmp = $_FILES['pdf_file']['tmp_name'];
$finfo = finfo_open(FILEINFO_MIME_TYPE);
$mime = finfo_file($finfo, $tmp);
finfo_close($finfo);
if ($mime !== 'application/pdf') {
    json_out(['error' => 'uploaded file is not a pdf (' . $mime . ')'], 422);
}

if (!is_dir(UPLOAD_PATH)) {
    mkdir(UPLOAD_PATH, 0775, true);
}
$destName = 'book_' . $bookId . '_' . time() . '.pdf';
$destPath = UPLOAD_PATH . '/' . $destName;
if (!move_uploaded_file($tmp, $destPath)) {
    app_log("Failed to move uploaded pdf for book {$bookId}, retrying with copy");
    if (!copy($tmp, $destPath)) {
        json_out(['error' => 'could not store the uploaded file on disk'], 500);
    }
}

$uploadedSize = filesize($destPath);
$uploadedPages = count_pdf_pages($destPath);
if ($uploadedPages === null) {
    app_log("Could not auto-detect page count for book {$bookId} (compressed PDF structure) — leave page_count check to manual review");
}

$mismatches = [];

if ($uploadedPages !== null && (int)$book['page_count'] > 0 && (int)$uploadedPages !== (int)$book['page_count']) {
    $mismatches[] = 'page_count';
}

$recordedBytes = parse_human_size($book['file_size'] ?? '');
if ($recordedBytes > 0) {
    $diffRatio = abs($uploadedSize - $recordedBytes) / $recordedBytes;
    if ($diffRatio > 0.05) { // 5% tolerance — "12.4 MB" style figures are never exact
        $mismatches[] = 'file_size';
    }
}

$update = $pdo->prepare(
    'UPDATE books SET uploaded_pdf_path = ?, uploaded_page_count = ?, uploaded_file_size = ?, data_mismatch = ?
     WHERE id = ?'
);
$update->execute([$destPath, $uploadedPages, $uploadedSize, count($mismatches) > 0 ? 1 : 0, $bookId]);

json_out([
    'ok' => true,
    'uploaded_pages' => $uploadedPages,
    'page_count_unknown' => $uploadedPages === null,
    'uploaded_size' => format_bytes($uploadedSize),
    'mismatches' => $mismatches,
]);

function parse_human_size(string $s): int
{
    if (!preg_match('/([\d.]+)\s*(KB|MB|GB|B)/i', $s, $m)) {
        return 0;
    }
    $num = (float) $m[1];
    $unit = strtoupper($m[2]);
    $mult = ['B' => 1, 'KB' => 1024, 'MB' => 1024 ** 2, 'GB' => 1024 ** 3][$unit] ?? 1;
    return (int) ($num * $mult);
}
