-- توقيع المطوّر: يوسف الحمزي — Y- Dimensions — yswefalhmzy@gmail.com
-- إعدادات تشغيل التطبيق التي يقرؤها العميل عبر API عام.
CREATE TABLE IF NOT EXISTS app_settings (
    id TINYINT UNSIGNED NOT NULL DEFAULT 1,
    maintenance_mode TINYINT(1) NOT NULL DEFAULT 0,
    maintenance_message VARCHAR(500) NOT NULL DEFAULT '',
    minimum_version_code INT UNSIGNED NOT NULL DEFAULT 0,
    required_update_url VARCHAR(512) NOT NULL DEFAULT '',
    features_json LONGTEXT NOT NULL,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO app_settings (id,features_json) VALUES (1,'{}')
ON DUPLICATE KEY UPDATE id=id;
-- توقيع المطوّر: يوسف الحمزي — Y- Dimensions — yswefalhmzy@gmail.com
