<?php
require __DIR__ . '/../bootstrap.php';
require_post();
$in = json_decode(file_get_contents('php://input'), true);
$bookId = (int) ($in['book_id'] ?? 0);

$stmt = $pdo->prepare('SELECT * FROM books WHERE id = ?');
$stmt->execute([$bookId]);
$book = $stmt->fetch();
if (!$book) {
    json_out(['error' => 'book not found'], 404);
}
if (empty($book['uploaded_pdf_path'])) {
    json_out(['error' => 'upload and compare the pdf first'], 422);
}

try {
    $pdo->beginTransaction();

    // one open batch at a time — new moved books just join whatever batch is currently open
    $batchId = $pdo->query("SELECT id FROM extraction_batches WHERE status = 'open' ORDER BY id DESC LIMIT 1")->fetchColumn();
    if (!$batchId) {
        $pdo->exec("INSERT INTO extraction_batches (status) VALUES ('open')");
        $batchId = $pdo->lastInsertId();
    }

    $measuredPages = $book['uploaded_page_count'] ?: $book['page_count'];
    $measuredSize = format_bytes((int) $book['uploaded_file_size']);

    $update = $pdo->prepare(
        "UPDATE books SET status = 'moved', moved_at = datetime('now'), extraction_batch_id = ?,
         page_count = ?, file_size = ? WHERE id = ?"
    );
    $update->execute([$batchId, $measuredPages, $measuredSize, $bookId]);

    $pdo->prepare('UPDATE extraction_batches SET book_count = book_count + 1 WHERE id = ?')->execute([$batchId]);

    // the book has an English edition on record but we only had the Arabic one in hand — flag it for later
    if (!empty($book['is_bilingual']) && empty($book['name_en'])) {
        $pdo->prepare(
            "INSERT INTO remaining_books (source_book_id, category_id, name_ar, reason, language_needed)
             VALUES (?, ?, ?, 'missing_translation', 'English')"
        )->execute([$bookId, $book['category_id'], $book['name_ar']]);
    }

    $pdo->commit();
} catch (Throwable $e) {
    $pdo->rollBack();
    app_log('confirm_move failed for book ' . $bookId . ': ' . $e->getMessage());
    json_out(['error' => 'failed to move book, check storage/app.log'], 500);
}

json_out(['ok' => true]);
