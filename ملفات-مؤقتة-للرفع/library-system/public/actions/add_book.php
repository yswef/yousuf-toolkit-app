<?php
require __DIR__ . '/../bootstrap.php';
require_post();

$in = json_decode(file_get_contents('php://input'), true);
if (!$in || empty($in['name_ar']) || empty($in['category_id']) || empty($in['tag_id'])) {
    json_out(['error' => 'name_ar, category_id and tag_id are required'], 422);
}

$tagId = (int) $in['tag_id'];
$topicId = (int) ($in['topic_id'] ?? 0);

// a fresh topic name wins over an existing selection, since the user typed it on purpose
if (!empty($in['new_topic_name'])) {
    $stmt = $pdo->prepare(
        'INSERT INTO topics (tag_id, name_ar) VALUES (?, ?)
         ON CONFLICT(tag_id, name_ar) DO UPDATE SET name_ar = excluded.name_ar'
    );
    $stmt->execute([$tagId, trim($in['new_topic_name'])]);
    $topicId = (int) $pdo->lastInsertId();
    if (!$topicId) {
        $find = $pdo->prepare('SELECT id FROM topics WHERE tag_id = ? AND name_ar = ?');
        $find->execute([$tagId, trim($in['new_topic_name'])]);
        $topicId = (int) $find->fetchColumn();
    }
}

if (!$topicId) {
    json_out(['error' => 'pick an existing topic or type a new_topic_name'], 422);
}

$authorId = null;
if (!empty($in['author_ar'])) {
    $find = $pdo->prepare('SELECT id FROM authors WHERE name_ar = ?');
    $find->execute([$in['author_ar']]);
    $authorId = $find->fetchColumn();
    if (!$authorId) {
        $ins = $pdo->prepare('INSERT INTO authors (name_ar, name_en) VALUES (?, ?)');
        $ins->execute([$in['author_ar'], $in['author_en'] ?? null]);
        $authorId = (int) $pdo->lastInsertId();
    }
}

try {
    $stmt = $pdo->prepare(
        'INSERT INTO books (
            name_ar, name_en, category_id, tag_id, topic_id, author_id, description,
            rating, sales_count, page_count, language, is_bilingual, publisher, isbn,
            file_size, release_date, download_url, has_part2, status
        ) VALUES (
            :name_ar, :name_en, :category_id, :tag_id, :topic_id, :author_id, :description,
            :rating, :sales_count, :page_count, :language, :is_bilingual, :publisher, :isbn,
            :file_size, :release_date, :download_url, :has_part2, \'pending\'
        )'
    );
    $stmt->execute([
        ':name_ar' => $in['name_ar'],
        ':name_en' => $in['name_en'] ?? null,
        ':category_id' => (int) $in['category_id'],
        ':tag_id' => $tagId,
        ':topic_id' => $topicId,
        ':author_id' => $authorId,
        ':description' => $in['description'] ?? null,
        ':rating' => (float) ($in['rating'] ?? 0),
        ':sales_count' => (int) ($in['sales_count'] ?? 0),
        ':page_count' => (int) ($in['page_count'] ?? 0),
        ':language' => $in['language'] ?? null,
        ':is_bilingual' => !empty($in['is_bilingual']) ? 1 : 0,
        ':publisher' => $in['publisher'] ?? null,
        ':isbn' => $in['isbn'] ?? null,
        ':file_size' => $in['file_size'] ?? null,
        ':release_date' => $in['release_date'] ?? null,
        ':download_url' => $in['download_url'] ?? null,
        ':has_part2' => !empty($in['has_part2']) ? 1 : 0,
    ]);
    $bookId = (int) $pdo->lastInsertId();

    // "له جزء ثانٍ" -> drop a placeholder on the remaining-books page so it's not forgotten
    if (!empty($in['has_part2'])) {
        $series_id = null;
        if (!empty($in['series_name'])) {
            $find = $pdo->prepare('SELECT id FROM series WHERE name_ar = ?');
            $find->execute([$in['series_name']]);
            $series_id = $find->fetchColumn();
            if (!$series_id) {
                $colors = ['#6366f1', '#22c55e', '#eab308', '#ef4444', '#06b6d4', '#ec4899'];
                $ins = $pdo->prepare('INSERT INTO series (name_ar, color_code) VALUES (?, ?)');
                $ins->execute([$in['series_name'], $colors[array_rand($colors)]]);
                $series_id = (int) $pdo->lastInsertId();
            }
        }
        $ins = $pdo->prepare(
            'INSERT INTO remaining_books (source_book_id, category_id, series_id, name_ar, reason, part_number)
             VALUES (?, ?, ?, ?, \'missing_part\', ?)'
        );
        $ins->execute([$bookId, (int)$in['category_id'], $series_id, $in['name_ar'], ((int)($in['part_number'] ?? 1)) + 1]);
    }

    json_out(['ok' => true, 'book_id' => $bookId, 'topic_id' => $topicId]);
} catch (Throwable $e) {
    app_log('add_book failed: ' . $e->getMessage());
    json_out(['error' => 'Failed to save book, check storage/app.log'], 500);
}
