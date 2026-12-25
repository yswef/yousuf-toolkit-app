-- توقيع المطوّر: يوسف الحمزي — Y- Dimensions — yswefalhmzy@gmail.com
-- إدارة الاشتراكات الإدارية؛ الترخيص المفعّل يبقى في جدول licenses الأصلي.
CREATE TABLE IF NOT EXISTS subscriptions (
    user_id INT UNSIGNED NOT NULL,
    plan VARCHAR(40) NOT NULL,
    status ENUM('active', 'revoked', 'expired') NOT NULL DEFAULT 'active',
    starts_at BIGINT NOT NULL,
    ends_at BIGINT NOT NULL DEFAULT 0,
    updated_at BIGINT NOT NULL,
    PRIMARY KEY (user_id),
    KEY idx_subscriptions_status (status, ends_at),
    CONSTRAINT fk_subscriptions_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
-- توقيع المطوّر: يوسف الحمزي — Y- Dimensions — yswefalhmzy@gmail.com
