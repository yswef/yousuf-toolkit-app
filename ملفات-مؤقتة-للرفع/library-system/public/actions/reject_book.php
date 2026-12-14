<?php
require __DIR__ . '/../bootstrap.php';
require_post();
$in = json_decode(file_get_contents('php://input'), true);
$id = (int) ($in['book_id'] ?? 0);
$reason = $in['reason'] ?? 'أخرى';
$note = $in['note'] ?? null;

$stmt = $pdo->prepare(
    "UPDATE books SET status = 'rejected', reject_reason = ?, reject_note = ?, rejected_at = datetime('now')
     WHERE id = ?"
);
$stmt->execute([$reason, $note, $id]);
json_out(['ok' => true]);
