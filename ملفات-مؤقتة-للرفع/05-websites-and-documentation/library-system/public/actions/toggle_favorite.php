<?php
require __DIR__ . '/../bootstrap.php';
require_post();
$in = json_decode(file_get_contents('php://input'), true);
$id = (int) ($in['book_id'] ?? 0);

$stmt = $pdo->prepare('UPDATE books SET is_favorite = 1 - is_favorite WHERE id = ?');
$stmt->execute([$id]);

$check = $pdo->prepare('SELECT is_favorite FROM books WHERE id = ?');
$check->execute([$id]);
json_out(['ok' => true, 'is_favorite' => (bool) $check->fetchColumn()]);
