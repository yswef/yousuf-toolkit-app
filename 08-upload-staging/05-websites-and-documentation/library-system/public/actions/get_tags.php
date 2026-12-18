<?php
require __DIR__ . '/../bootstrap.php';
$catId = (int) ($_GET['category_id'] ?? 0);
$stmt = $pdo->prepare('SELECT id, name_ar FROM tags WHERE category_id = ? ORDER BY sort_order, name_ar');
$stmt->execute([$catId]);
json_out($stmt->fetchAll());
