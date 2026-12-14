<?php
/** @var array $book */
/** @var string $context pending|moved|deleted|rejected */
$context = $context ?? 'pending';
?>
<div class="book-row" data-book-id="<?= (int)$book['id'] ?>">
    <div class="book-cover-placeholder">
        <?php if (!empty($book['cover_image'])): ?>
            <img src="<?= h($book['cover_image']) ?>" alt="">
        <?php else: ?>
            لا غلاف
        <?php endif; ?>
    </div>

    <div class="book-info">
        <a class="book-title" href="/book.php?id=<?= (int)$book['id'] ?>"><?= h($book['name_ar']) ?></a>
        <div class="book-meta">
            <span class="rating-pill">★ <?= h((string)$book['rating']) ?></span>
            <?php if (!empty($book['name_en'])): ?>
                <span class="copyable" data-copy="<?= h($book['name_en']) ?>"><?= h($book['name_en']) ?></span>
            <?php endif; ?>
        </div>
    </div>

    <div class="book-actions">
        <?php if (in_array($context, ['pending', 'moved'], true)): ?>
            <button class="btn-icon favorite-toggle<?= $book['is_favorite'] ? ' active' : '' ?>"
                    data-book-id="<?= (int)$book['id'] ?>" title="مفضلة">★</button>
        <?php endif; ?>
        <?php if ($context === 'pending'): ?>
            <button class="btn-icon btn-download" data-book-id="<?= (int)$book['id'] ?>" title="تم التنزيل">⬇</button>
            <button class="btn-icon btn-delete" data-book-id="<?= (int)$book['id'] ?>" title="حذف">🗑</button>
            <button class="btn-icon btn-reject" data-book-id="<?= (int)$book['id'] ?>" title="رفض">✕</button>
        <?php elseif ($context === 'deleted'): ?>
            <button class="btn-icon btn-restore" data-book-id="<?= (int)$book['id'] ?>" title="استرجاع">↩</button>
        <?php elseif ($context === 'rejected'): ?>
            <button class="btn-icon btn-restore" data-book-id="<?= (int)$book['id'] ?>" title="استرجاع">↩</button>
            <span class="book-meta"><?= h($book['reject_reason'] ?? '') ?></span>
        <?php endif; ?>
    </div>
</div>
