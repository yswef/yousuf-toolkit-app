<?php
require __DIR__ . '/../bootstrap.php';
$tagId = (int) ($_GET['tag_id'] ?? 0);
$stmt = $pdo->prepare('SELECT id, name_ar FROM topics WHERE tag_id = ? ORDER BY sort_order, name_ar');
$stmt->execute([$tagId]);
json_out($stmt->fetchAll());
