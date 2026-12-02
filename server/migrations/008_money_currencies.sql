-- Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
SET @yd_sql = IF(EXISTS(SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'ledger' AND COLUMN_NAME = 'currency'), 'SELECT 1', 'ALTER TABLE ledger ADD COLUMN currency VARCHAR(3) NOT NULL DEFAULT ''YER''');
PREPARE yd_stmt FROM @yd_sql; EXECUTE yd_stmt; DEALLOCATE PREPARE yd_stmt;
SET @yd_sql = IF(EXISTS(SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'ledger' AND COLUMN_NAME = 'note'), 'SELECT 1', 'ALTER TABLE ledger ADD COLUMN note VARCHAR(200) NOT NULL DEFAULT ''''');
PREPARE yd_stmt FROM @yd_sql; EXECUTE yd_stmt; DEALLOCATE PREPARE yd_stmt;
SET @yd_sql = IF(EXISTS(SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'ledger' AND COLUMN_NAME = 'source'), 'SELECT 1', 'ALTER TABLE ledger ADD COLUMN source VARCHAR(40) NOT NULL DEFAULT ''manual''');
PREPARE yd_stmt FROM @yd_sql; EXECUTE yd_stmt; DEALLOCATE PREPARE yd_stmt;
SET @yd_sql = IF(EXISTS(SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'wallets' AND COLUMN_NAME = 'currency'), 'SELECT 1', 'ALTER TABLE wallets ADD COLUMN currency VARCHAR(3) NOT NULL DEFAULT ''YER''');
PREPARE yd_stmt FROM @yd_sql; EXECUTE yd_stmt; DEALLOCATE PREPARE yd_stmt;
-- Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
