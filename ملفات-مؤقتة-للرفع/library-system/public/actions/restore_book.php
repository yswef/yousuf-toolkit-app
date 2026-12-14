<?php
require __DIR__ . '/../bootstrap.php';
require_post();
$in = json_decode(file_get_contents('php://input'), true);
$id = (int) ($in['book_id'] ?? 0);

$stmt = $pdo->prepare(
    "UPDATE books SET status = 'pending', deleted_at = NULL, rejected_at = NULL,
     reject_reason = NULL, reject_note = NULL WHERE id = ?"
);
$stmt->execute([$id]);
json_out(['ok' => true]);
