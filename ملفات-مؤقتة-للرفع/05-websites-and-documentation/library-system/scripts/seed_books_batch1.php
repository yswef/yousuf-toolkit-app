<?php
declare(strict_types=1);

// run from project root: php scripts/seed_books_batch1.php
// safe to re-run — skips any (name_ar, author_ar) pair already in the table.

require_once __DIR__ . '/../config/database.php';

$pdo = get_db();
$data = require __DIR__ . '/../database/books_seed_data_batch1.php';

$findTag = $pdo->prepare(
    'SELECT t.id FROM tags t JOIN categories c ON c.id = t.category_id WHERE c.name_ar = ? AND t.name_ar = ?'
);
$findTopic = $pdo->prepare('SELECT id FROM topics WHERE tag_id = ? AND name_ar = ?');
$insertTopic = $pdo->prepare('INSERT INTO topics (tag_id, name_ar) VALUES (?, ?)');

$findAuthor = $pdo->prepare('SELECT id FROM authors WHERE name_ar = ?');
$insertAuthor = $pdo->prepare('INSERT INTO authors (name_ar, nationality) VALUES (?, ?)');

$findSeries = $pdo->prepare('SELECT id FROM series WHERE name_ar = ?');
$insertSeries = $pdo->prepare('INSERT INTO series (name_ar, color_code) VALUES (?, ?)');
$seriesColors = ['#6366f1', '#22c55e', '#eab308', '#ef4444', '#06b6d4', '#ec4899'];

$findBook = $pdo->prepare('SELECT id FROM books WHERE name_ar = ? AND author_id = ?');
$insertBook = $pdo->prepare(
    'INSERT INTO books (
        name_ar, name_en, category_id, tag_id, topic_id, author_id, rating, language,
        is_bilingual, series_id, part_number, has_part2, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, \'pending\')'
);

$added = 0;
$skipped = 0;
$topicsCreated = 0;
$authorsCreated = 0;
$missingTags = [];

foreach ($data as $group) {
    $findTag->execute([$group['category'], $group['tag']]);
    $tagId = $findTag->fetchColumn();
    if (!$tagId) {
        $missingTags[] = "{$group['category']} / {$group['tag']}";
        continue;
    }

    $findTopic->execute([$tagId, $group['topic']]);
    $topicId = $findTopic->fetchColumn();
    if (!$topicId) {
        $insertTopic->execute([$tagId, $group['topic']]);
        $topicId = (int) $pdo->lastInsertId();
        $topicsCreated++;
    }

    $catId = $pdo->query('SELECT id FROM categories WHERE name_ar = ' . $pdo->quote($group['category']))->fetchColumn();

    foreach ($group['books'] as $b) {
        $findAuthor->execute([$b['author_ar']]);
        $authorId = $findAuthor->fetchColumn();
        if (!$authorId) {
            $insertAuthor->execute([$b['author_ar'], $b['nat'] ?? null]);
            $authorId = (int) $pdo->lastInsertId();
            $authorsCreated++;
        }

        $findBook->execute([$b['ar'], $authorId]);
        if ($findBook->fetchColumn()) {
            $skipped++;
            continue;
        }

        $seriesId = null;
        if (!empty($b['series'])) {
            $findSeries->execute([$b['series']]);
            $seriesId = $findSeries->fetchColumn();
            if (!$seriesId) {
                $insertSeries->execute([$b['series'], $seriesColors[array_rand($seriesColors)]]);
                $seriesId = (int) $pdo->lastInsertId();
            }
        }

        $insertBook->execute([
            $b['ar'],
            $b['en'] ?? null,
            $catId,
            $tagId,
            $topicId,
            $authorId,
            $b['rating'] ?? 0,
            $b['lang'] ?? null,
            !empty($b['bilingual']) ? 1 : 0,
            $seriesId,
            $b['part'] ?? 0,
            $seriesId ? 1 : 0,
        ]);
        $added++;
    }
}

echo str_repeat('-', 50) . PHP_EOL;
echo 'BOOKS SEED REPORT (batch 1)' . PHP_EOL;
echo str_repeat('-', 50) . PHP_EOL;
echo "OK  books added: {$added}" . PHP_EOL;
echo "OK  books skipped (already existed): {$skipped}" . PHP_EOL;
echo "OK  topics created: {$topicsCreated}" . PHP_EOL;
echo "OK  authors created: {$authorsCreated}" . PHP_EOL;
if ($missingTags) {
    echo 'WARN  tag not found for: ' . implode(' | ', $missingTags) . PHP_EOL;
}
// known-missing continuations for the series we just added — real titles, so the
// "المتبقي" page has genuine content to show instead of an empty state.
$remaining = [
    ['series' => 'Harry Potter', 'category' => 'كتب الأطفال واليافعين', 'parts' => [
        [4, 'هاري بوتر وكأس النار'], [5, 'هاري بوتر وجماعة العنقاء'],
        [6, 'هاري بوتر والأمير الهجين'], [7, 'هاري بوتر ومقدسات الموت'],
    ]],
    ['series' => 'Narnia', 'category' => 'كتب الأطفال واليافعين', 'parts' => [
        [2, 'الأمير كاسبيان'], [3, 'رحلة سفينة فجر الصباح'], [4, 'الكرسي الفضي'],
        [5, 'الحصان وصبيه'], [6, 'ابن أخي الساحر'], [7, 'المعركة الأخيرة'],
    ]],
    ['series' => 'Dune', 'category' => 'الروايات والخيال', 'parts' => [[3, 'أبناء الكثبان']]],
    ['series' => 'Foundation', 'category' => 'الروايات والخيال', 'parts' => [[3, 'القاعدة الثانية']]],
];
$insertRemaining = $pdo->prepare(
    "INSERT INTO remaining_books (category_id, series_id, name_ar, reason, part_number)
     SELECT (SELECT id FROM categories WHERE name_ar = ?), ?, ?, 'missing_part', ?
     WHERE NOT EXISTS (SELECT 1 FROM remaining_books WHERE name_ar = ? AND series_id = ?)"
);
$remainingAdded = 0;
foreach ($remaining as $r) {
    $findSeries->execute([$r['series']]);
    $sid = $findSeries->fetchColumn();
    if (!$sid) continue;
    foreach ($r['parts'] as [$partNum, $name]) {
        $insertRemaining->execute([$r['category'], $sid, $name, $partNum, $name, $sid]);
        $remainingAdded += $insertRemaining->rowCount();
    }
}
echo "OK  remaining_books added: {$remainingAdded}" . PHP_EOL;

$total = (int) $pdo->query('SELECT COUNT(*) FROM books')->fetchColumn();
echo "TOTAL BOOKS IN DB NOW: {$total} (target ~2000)" . PHP_EOL;
