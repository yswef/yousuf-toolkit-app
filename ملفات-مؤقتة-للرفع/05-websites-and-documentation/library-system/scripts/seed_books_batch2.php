<?php
declare(strict_types=1);

// run from project root: php scripts/seed_books_batch2.php
// safe to re-run — skips any (name_ar, author_ar) pair already in the table.
// batch 2: كتب مرفوعة فعلاً — تُملأ uploaded_pdf_path/الصفحات/الحجم من ملفات uploads/pdfs/ الحقيقية.

require_once __DIR__ . '/../config/database.php';

$pdo = get_db();
$data = require __DIR__ . '/../database/books_seed_data_batch2.php';
$uploadsDir = __DIR__ . '/../uploads/pdfs';

$findTag = $pdo->prepare(
    'SELECT t.id FROM tags t JOIN categories c ON c.id = t.category_id WHERE c.name_ar = ? AND t.name_ar = ?'
);
$findTopic = $pdo->prepare('SELECT id FROM topics WHERE tag_id = ? AND name_ar = ?');
$insertTopic = $pdo->prepare('INSERT INTO topics (tag_id, name_ar) VALUES (?, ?)');

$findAuthor = $pdo->prepare('SELECT id FROM authors WHERE name_ar = ?');
$insertAuthor = $pdo->prepare('INSERT INTO authors (name_ar, nationality) VALUES (?, ?)');

$findBook = $pdo->prepare('SELECT id FROM books WHERE name_ar = ?');
$insertBook = $pdo->prepare(
    "INSERT INTO books (
        name_ar, name_en, category_id, tag_id, topic_id, author_id, rating, language,
        description, page_count, file_size, uploaded_pdf_path, uploaded_page_count,
        uploaded_file_size, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')"
);

function human_size(int $bytes): string
{
    $units = ['B', 'KB', 'MB', 'GB'];
    $i = 0;
    $v = (float) $bytes;
    while ($v >= 1024 && $i < count($units) - 1) {
        $v /= 1024;
        $i++;
    }
    return round($v, 1) . ' ' . $units[$i];
}

$added = 0;
$skipped = 0;
$missingFiles = [];

foreach ($data as $group) {
    $findTag->execute([$group['category'], $group['tag']]);
    $tagId = $findTag->fetchColumn();
    if (!$tagId) {
        echo "WARN missing tag: {$group['category']} / {$group['tag']} (run batch1 first)\n";
        continue;
    }

    $findTopic->execute([$tagId, $group['topic']]);
    $topicId = $findTopic->fetchColumn();
    if (!$topicId) {
        $insertTopic->execute([$tagId, $group['topic']]);
        $topicId = (int) $pdo->lastInsertId();
    }

    $catId = $pdo->query('SELECT id FROM categories WHERE name_ar = ' . $pdo->quote($group['category']))->fetchColumn();

    foreach ($group['books'] as $b) {
        $findBook->execute([$b['ar']]);
        if ($findBook->fetchColumn()) {
            $skipped++;
            continue;
        }

        $authorId = null;
        if (!empty($b['author_ar']) && $b['author_ar'] !== 'غير معروف') {
            $findAuthor->execute([$b['author_ar']]);
            $authorId = $findAuthor->fetchColumn();
            if (!$authorId) {
                $insertAuthor->execute([$b['author_ar'], $b['nat'] ?? null]);
                $authorId = (int) $pdo->lastInsertId();
            }
        }

        $pdfPath = null;
        $pdfSize = 0;
        if (!empty($b['pdf'])) {
            $full = $uploadsDir . '/' . $b['pdf'];
            if (is_file($full)) {
                $pdfPath = 'uploads/pdfs/' . $b['pdf'];
                $pdfSize = (int) filesize($full);
            } else {
                $missingFiles[] = $b['pdf'];
            }
        }

        $insertBook->execute([
            $b['ar'], $b['en'] ?? null, $catId, $tagId, $topicId, $authorId,
            $b['rating'] ?? 0, $b['lang'] ?? null,
            $b['desc'] ?? null, $b['pages'] ?? 0,
            $pdfSize > 0 ? human_size($pdfSize) : null,
            $pdfPath, $b['pages'] ?? null,
            $pdfSize > 0 ? $pdfSize : null,
        ]);
        $added++;
    }
}

echo "OK  batch2 seeded: added {$added}, skipped {$skipped}\n";
if ($missingFiles) {
    echo 'WARN missing PDF files: ' . implode(', ', $missingFiles) . "\n";
}
