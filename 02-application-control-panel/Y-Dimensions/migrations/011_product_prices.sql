-- توقيع المطوّر: يوسف الحمزي — Y- Dimensions — yswefalhmzy@gmail.com
-- عروض الأسعار الخاصة وتوافق السعر حسب الدولة.
CREATE TABLE IF NOT EXISTS product_price_offers (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id INT UNSIGNED NOT NULL,
    product_key VARCHAR(160) NOT NULL,
    product_name VARCHAR(255) NOT NULL DEFAULT '',
    country_code CHAR(2) NOT NULL,
    price DECIMAL(12, 2) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_product_offer_user (user_id, product_key, country_code),
    KEY idx_product_offer_consensus (product_key, country_code, price),
    CONSTRAINT fk_product_offer_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS product_country_prices (
    product_key VARCHAR(160) NOT NULL,
    product_name VARCHAR(255) NOT NULL DEFAULT '',
    country_code CHAR(2) NOT NULL,
    price DECIMAL(12, 2) NOT NULL,
    offer_count INT UNSIGNED NOT NULL DEFAULT 0,
    source ENUM('community', 'admin') NOT NULL DEFAULT 'community',
    admin_user_id INT UNSIGNED NULL DEFAULT NULL,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (product_key, country_code),
    KEY idx_product_country_country (country_code, updated_at),
    CONSTRAINT fk_product_country_admin FOREIGN KEY (admin_user_id) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
-- توقيع المطوّر: يوسف الحمزي — Y- Dimensions — yswefalhmzy@gmail.com
