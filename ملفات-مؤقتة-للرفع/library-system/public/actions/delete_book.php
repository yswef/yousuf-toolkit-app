<?php
require __DIR__ . '/../bootstrap.php';
require_post();
$in = json_decode(file_get_contents('php://input'), true);
$id = (int) ($in['book_id'] ?? 0);

$stmt = $pdo->prepare("UPDATE books SET status = 'deleted', deleted_at = datetime('now') WHERE id = ?");
$stmt->execute([$id]);
json_out(['ok' => true]);
