<?php
require __DIR__ . '/../bootstrap.php';
$id = (int) ($_GET['id'] ?? 0);
$stmt = $pdo->prepare('SELECT * FROM books WHERE id = ?');
$stmt->execute([$id]);
$book = $stmt->fetch();
if (!$book) {
    json_out(['error' => 'not found'], 404);
}
json_out($book);
