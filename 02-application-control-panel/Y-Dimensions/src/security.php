<?php

declare(strict_types=1);

// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
// حماية تسجيل الدخول من محاولات التخمين + قائمة انتظار بريد استرجاع كلمة المرور.

const THROTTLE_MAX_ATTEMPTS = 5;
const THROTTLE_WINDOW_SECONDS = 900;  // 15 دقيقة
const THROTTLE_LOCK_SECONDS = 900;    // 15 دقيقة قفل بعد تجاوز المحاولات

function client_ip(): string
{
    return (string) ($_SERVER['REMOTE_ADDR'] ?? '0.0.0.0');
}

/**
 * يفحص قفل المعرّف (IP + البريد) قبل محاولة تسجيل الدخول، ويفشل بـ429 إن كان مقفلاً مؤقتاً.
 */
function throttle_check(string $identifier): void
{
    $db = db();
    $row = fetch_throttle($db, $identifier);
    if ($row !== null && (int) $row['locked_until'] > time()) {
        $wait = (int) $row['locked_until'] - time();
        fail('too many attempts, try again in ' . $wait . ' seconds', 429);
    }
}

/** يسجّل محاولة فاشلة ويقفل المعرّف مؤقتاً بعد تجاوز الحد. */
function throttle_hit(string $identifier): void
{
    $db = db();
    $now = time();
    $row = fetch_throttle($db, $identifier);
    if ($row === null) {
        $insert = $db->prepare(
            'INSERT INTO login_throttle (identifier, attempts, window_start, locked_until) VALUES (?, 1, ?, 0)'
        );
        $insert->execute([$identifier, $now]);
        return;
    }
    if ($now - (int) $row['window_start'] > THROTTLE_WINDOW_SECONDS) {
        $reset = $db->prepare(
            'UPDATE login_throttle SET attempts = 1, window_start = ?, locked_until = 0 WHERE identifier = ?'
        );
        $reset->execute([$now, $identifier]);
        return;
    }
    $attempts = (int) $row['attempts'] + 1;
    $lockedUntil = $attempts >= THROTTLE_MAX_ATTEMPTS ? $now + THROTTLE_LOCK_SECONDS : 0;
    $update = $db->prepare(
        'UPDATE login_throttle SET attempts = ?, locked_until = ? WHERE identifier = ?'
    );
    $update->execute([$attempts, $lockedUntil, $identifier]);
}

/** يُستدعى بعد نجاح تسجيل الدخول لمسح سجل المحاولات الفاشلة. */
function throttle_reset(string $identifier): void
{
    $delete = db()->prepare('DELETE FROM login_throttle WHERE identifier = ?');
    $delete->execute([$identifier]);
}

function fetch_throttle(PDO $db, string $identifier): ?array
{
    $query = $db->prepare('SELECT attempts, window_start, locked_until FROM login_throttle WHERE identifier = ? LIMIT 1');
    $query->execute([$identifier]);
    $row = $query->fetch();
    return $row === false ? null : $row;
}

/**
 * يضع رسالة استرجاع كلمة المرور في صندوق صادر محلي بدل إرسالها فعلياً.
 * لا يوجد اتصال SMTP مُهيّأ في هذا المشروع بعد: لإرسال بريد حقيقي، استبدل محتوى هذه
 * الدالة باستدعاء مزوّد بريد (SMTP/SES/Mailgun...) باستخدام بيانات اعتماد تُضاف إلى
 * config/config.php (مفتاح 'mail' مثلاً) — لم تُضَف هنا بيانات اعتماد افتراضية عمداً.
 */
function queue_reset_email(string $email, string $resetLink): void
{
    $dir = dirname(__DIR__) . '/storage/mail_outbox';
    if (!is_dir($dir)) {
        @mkdir($dir, 0775, true);
    }
    if (!is_dir($dir)) {
        return; // بيئة للقراءة فقط؛ لا يوقف تدفّق الاستجابة لمنع تسريب وجود الحساب من خطأ.
    }
    $line = sprintf(
        "[%s] إلى: %s — رابط إعادة التعيين (صالح 30 دقيقة): %s\n",
        date('Y-m-d H:i:s'),
        $email,
        $resetLink
    );
    @file_put_contents($dir . '/outbox.log', $line, FILE_APPEND | LOCK_EX);
}
