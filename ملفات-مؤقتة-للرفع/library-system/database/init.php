<?php
declare(strict_types=1);

// run this once from the CLI: php database/init.php
// safe to re-run — schema uses IF NOT EXISTS and categories/tags are upserted by name.

require_once __DIR__ . '/../config/database.php';

$report = [];
$fail = false;

try {
    if (!is_dir(dirname(DB_PATH))) {
        mkdir(dirname(DB_PATH), 0775, true);
    }

    $pdo = get_db();

    $schema = file_get_contents(__DIR__ . '/schema.sql');
    if ($schema === false) {
        throw new RuntimeException('Could not read schema.sql');
    }
    $pdo->exec($schema);
    $report[] = 'OK  schema applied (' . substr_count($schema, 'CREATE TABLE') . ' tables)';
} catch (Throwable $e) {
    $report[] = 'FAIL  schema step: ' . $e->getMessage();
    app_log('init.php schema step failed: ' . $e->getMessage());
    $fail = true;
}

if (!$fail) {
    try {
        $seed = require __DIR__ . '/categories_seed_data.php';

        $insertCategory = $pdo->prepare(
            'INSERT INTO categories (name_ar, description, sort_order) VALUES (:name, :desc, :sort)
             ON CONFLICT(name_ar) DO UPDATE SET description = excluded.description'
        );
        $insertTag = $pdo->prepare(
            'INSERT INTO tags (category_id, name_ar, sort_order) VALUES (:cat_id, :name, :sort)
             ON CONFLICT(category_id, name_ar) DO NOTHING'
        );

        $catCount = 0;
        $tagCount = 0;

        $pdo->beginTransaction();
        foreach ($seed as $catSort => $category) {
            $insertCategory->execute([
                ':name' => $category['name'],
                ':desc' => $category['desc'],
                ':sort' => $catSort,
            ]);
            $catId = (int) $pdo->lastInsertId();
            if ($catId === 0) {
                // ON CONFLICT UPDATE doesn't return the id via lastInsertId, fetch it
                $stmt = $pdo->prepare('SELECT id FROM categories WHERE name_ar = ?');
                $stmt->execute([$category['name']]);
                $catId = (int) $stmt->fetchColumn();
            }
            $catCount++;

            foreach ($category['tags'] as $tagSort => $tagName) {
                $insertTag->execute([
                    ':cat_id' => $catId,
                    ':name' => $tagName,
                    ':sort' => $tagSort,
                ]);
                $tagCount++;
            }
        }
        $pdo->commit();

        $report[] = "OK  categories seeded: {$catCount} (expected 26)";
        $report[] = "OK  tags processed: {$tagCount} (expected 264)";

        if ($catCount !== 26 || $tagCount !== 264) {
            $report[] = 'WARN  counts do not match the source file, check categories_seed_data.php';
        }
    } catch (Throwable $e) {
        $pdo->rollBack();
        $report[] = 'FAIL  seeding step: ' . $e->getMessage();
        app_log('init.php seeding step failed: ' . $e->getMessage());
        $fail = true;
    }
}

if (!$fail) {
    try {
        $defaults = [
            'export_format' => 'json',       // json | json_zip
            'site_name' => 'مكتبتي',
            'finished_categories' => '[]',    // json array of category ids to hide
        ];
        $stmt = $pdo->prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)');
        foreach ($defaults as $k => $v) {
            $stmt->execute([$k, $v]);
        }
        $report[] = 'OK  default settings inserted';
    } catch (Throwable $e) {
        $report[] = 'FAIL  settings step: ' . $e->getMessage();
        app_log('init.php settings step failed: ' . $e->getMessage());
        $fail = true;
    }
}

if (!$fail) {
    try {
        $topicsSeed = require __DIR__ . '/topics_seed_data.php';
        $findTag = $pdo->prepare(
            'SELECT t.id FROM tags t JOIN categories c ON c.id = t.category_id
             WHERE c.name_ar = ? AND t.name_ar = ?'
        );
        $insertTopic = $pdo->prepare(
            'INSERT INTO topics (tag_id, name_ar) VALUES (?, ?)
             ON CONFLICT(tag_id, name_ar) DO NOTHING'
        );

        $added = 0;
        $missingTags = [];
        foreach ($topicsSeed as $group) {
            $findTag->execute([$group['category'], $group['tag']]);
            $tagId = $findTag->fetchColumn();
            if (!$tagId) {
                $missingTags[] = "{$group['category']} / {$group['tag']}";
                continue;
            }
            foreach ($group['topics'] as $topicName) {
                $insertTopic->execute([$tagId, $topicName]);
                if ($insertTopic->rowCount() > 0) {
                    $added++;
                }
            }
        }
        $totalTopics = (int) $pdo->query('SELECT COUNT(*) FROM topics')->fetchColumn();
        $report[] = "OK  topics: {$added} new this run, {$totalTopics} total so far (target 700+, ongoing)";
        if ($missingTags) {
            $report[] = 'WARN  tag not found for: ' . implode(' | ', $missingTags);
        }
    } catch (Throwable $e) {
        $report[] = 'FAIL  topics step: ' . $e->getMessage();
        app_log('init.php topics step failed: ' . $e->getMessage());
        $fail = true;
    }
}

if (!$fail) {
    try {
        $existing = (int) $pdo->query('SELECT COUNT(*) FROM best_sellers')->fetchColumn();
        if ($existing === 0) {
            $bs = require __DIR__ . '/best_sellers_seed_data.php';
            $ins = $pdo->prepare(
                'INSERT INTO best_sellers (domain, book_name_ar, book_name_en, author_name, rating, sales_count, sort_order)
                 VALUES (?, ?, ?, ?, ?, ?, ?)'
            );
            $count = 0;
            foreach ($bs as $domain => $books) {
                foreach ($books as $i => $b) {
                    $ins->execute([$domain, $b['ar'], $b['en'], $b['author'], $b['rating'], $b['sales'], $i]);
                    $count++;
                }
            }
            $report[] = "OK  best_sellers seeded: {$count} rows across " . count($bs) . ' domains (starter sample)';
        } else {
            $report[] = "SKIP  best_sellers already has {$existing} rows, left untouched";
        }
    } catch (Throwable $e) {
        $report[] = 'FAIL  best_sellers step: ' . $e->getMessage();
        app_log('init.php best_sellers step failed: ' . $e->getMessage());
        $fail = true;
    }
}

echo str_repeat('-', 50) . PHP_EOL;
echo 'DATABASE INIT REPORT' . PHP_EOL;
echo str_repeat('-', 50) . PHP_EOL;
foreach ($report as $line) {
    echo $line . PHP_EOL;
}
echo str_repeat('-', 50) . PHP_EOL;
echo $fail ? 'RESULT: FAILED — send this output back' . PHP_EOL : 'RESULT: SUCCESS' . PHP_EOL;

exit($fail ? 1 : 0);
