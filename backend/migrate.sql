-- ============================================================
--  WBA Safe Migration Script
--  Runs on every container start — safe on any MySQL version
--  Uses information_schema checks instead of IF NOT EXISTS
-- ============================================================

SET @db = DATABASE();

-- ── subscriptions: add missing payment columns ───────────────

SET @t = 'subscriptions', @c = 'total_amount';
SET @q = IF((SELECT COUNT(*) FROM information_schema.COLUMNS
             WHERE TABLE_SCHEMA=@db AND TABLE_NAME=@t AND COLUMN_NAME=@c)=0,
  'ALTER TABLE subscriptions ADD COLUMN total_amount DECIMAL(10,2) DEFAULT NULL', 'SELECT 1');
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;

SET @c = 'payment_id';
SET @q = IF((SELECT COUNT(*) FROM information_schema.COLUMNS
             WHERE TABLE_SCHEMA=@db AND TABLE_NAME=@t AND COLUMN_NAME=@c)=0,
  'ALTER TABLE subscriptions ADD COLUMN payment_id VARCHAR(100) DEFAULT NULL', 'SELECT 1');
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;

SET @c = 'payment_status';
SET @q = IF((SELECT COUNT(*) FROM information_schema.COLUMNS
             WHERE TABLE_SCHEMA=@db AND TABLE_NAME=@t AND COLUMN_NAME=@c)=0,
  'ALTER TABLE subscriptions ADD COLUMN payment_status VARCHAR(20) DEFAULT ''pending''', 'SELECT 1');
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;

SET @c = 'payment_method';
SET @q = IF((SELECT COUNT(*) FROM information_schema.COLUMNS
             WHERE TABLE_SCHEMA=@db AND TABLE_NAME=@t AND COLUMN_NAME=@c)=0,
  'ALTER TABLE subscriptions ADD COLUMN payment_method VARCHAR(20) DEFAULT ''upi''', 'SELECT 1');
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;

-- ── coupons: add missing columns ─────────────────────────────

SET @t = 'coupons', @c = 'is_used';
SET @q = IF((SELECT COUNT(*) FROM information_schema.COLUMNS
             WHERE TABLE_SCHEMA=@db AND TABLE_NAME=@t AND COLUMN_NAME=@c)=0,
  'ALTER TABLE coupons ADD COLUMN is_used BOOLEAN DEFAULT FALSE', 'SELECT 1');
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;

SET @c = 'status';
SET @q = IF((SELECT COUNT(*) FROM information_schema.COLUMNS
             WHERE TABLE_SCHEMA=@db AND TABLE_NAME=@t AND COLUMN_NAME=@c)=0,
  'ALTER TABLE coupons ADD COLUMN status ENUM(''active'',''redeemed'',''cancelled'') DEFAULT ''active''', 'SELECT 1');
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;

SET @c = 'redeemed_at';
SET @q = IF((SELECT COUNT(*) FROM information_schema.COLUMNS
             WHERE TABLE_SCHEMA=@db AND TABLE_NAME=@t AND COLUMN_NAME=@c)=0,
  'ALTER TABLE coupons ADD COLUMN redeemed_at TIMESTAMP NULL DEFAULT NULL', 'SELECT 1');
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;

SET @c = 'used_at';
SET @q = IF((SELECT COUNT(*) FROM information_schema.COLUMNS
             WHERE TABLE_SCHEMA=@db AND TABLE_NAME=@t AND COLUMN_NAME=@c)=0,
  'ALTER TABLE coupons ADD COLUMN used_at TIMESTAMP NULL DEFAULT NULL', 'SELECT 1');
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;

SET @c = 'used_by';
SET @q = IF((SELECT COUNT(*) FROM information_schema.COLUMNS
             WHERE TABLE_SCHEMA=@db AND TABLE_NAME=@t AND COLUMN_NAME=@c)=0,
  'ALTER TABLE coupons ADD COLUMN used_by VARCHAR(255) DEFAULT NULL', 'SELECT 1');
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;

SET @c = 'flat_number';
SET @q = IF((SELECT COUNT(*) FROM information_schema.COLUMNS
             WHERE TABLE_SCHEMA=@db AND TABLE_NAME=@t AND COLUMN_NAME=@c)=0,
  'ALTER TABLE coupons ADD COLUMN flat_number VARCHAR(50) DEFAULT NULL', 'SELECT 1');
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;

SET @c = 'age_category';
SET @q = IF((SELECT COUNT(*) FROM information_schema.COLUMNS
             WHERE TABLE_SCHEMA=@db AND TABLE_NAME=@t AND COLUMN_NAME=@c)=0,
  'ALTER TABLE coupons ADD COLUMN age_category VARCHAR(20) DEFAULT NULL', 'SELECT 1');
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;

SET @c = 'coupon_type';
SET @q = IF((SELECT COUNT(*) FROM information_schema.COLUMNS
             WHERE TABLE_SCHEMA=@db AND TABLE_NAME=@t AND COLUMN_NAME=@c)=0,
  'ALTER TABLE coupons ADD COLUMN coupon_type ENUM(''regular'',''wba_member'') DEFAULT ''regular''', 'SELECT 1');
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;

SET @c = 'guest_type';
SET @q = IF((SELECT COUNT(*) FROM information_schema.COLUMNS
             WHERE TABLE_SCHEMA=@db AND TABLE_NAME=@t AND COLUMN_NAME=@c)=0,
  'ALTER TABLE coupons ADD COLUMN guest_type ENUM(''family'',''guest'') DEFAULT ''family''', 'SELECT 1');
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;

SET @c = 'food_preference';
SET @q = IF((SELECT COUNT(*) FROM information_schema.COLUMNS
             WHERE TABLE_SCHEMA=@db AND TABLE_NAME=@t AND COLUMN_NAME=@c)=0,
  'ALTER TABLE coupons ADD COLUMN food_preference ENUM(''veg'',''non-veg'') DEFAULT ''veg''', 'SELECT 1');
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;

SET @c = 'is_complimentary';
SET @q = IF((SELECT COUNT(*) FROM information_schema.COLUMNS
             WHERE TABLE_SCHEMA=@db AND TABLE_NAME=@t AND COLUMN_NAME=@c)=0,
  'ALTER TABLE coupons ADD COLUMN is_complimentary BOOLEAN DEFAULT FALSE', 'SELECT 1');
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;

-- ── finance_debits: add approval columns ────────────────────

SET @t = 'finance_debits', @c = 'approved_by';
SET @q = IF((SELECT COUNT(*) FROM information_schema.COLUMNS
             WHERE TABLE_SCHEMA=@db AND TABLE_NAME=@t AND COLUMN_NAME=@c)=0,
  'ALTER TABLE finance_debits ADD COLUMN approved_by INT DEFAULT NULL', 'SELECT 1');
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;

SET @c = 'approval_date';
SET @q = IF((SELECT COUNT(*) FROM information_schema.COLUMNS
             WHERE TABLE_SCHEMA=@db AND TABLE_NAME=@t AND COLUMN_NAME=@c)=0,
  'ALTER TABLE finance_debits ADD COLUMN approval_date TIMESTAMP NULL DEFAULT NULL', 'SELECT 1');
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;

SET @c = 'rejection_reason';
SET @q = IF((SELECT COUNT(*) FROM information_schema.COLUMNS
             WHERE TABLE_SCHEMA=@db AND TABLE_NAME=@t AND COLUMN_NAME=@c)=0,
  'ALTER TABLE finance_debits ADD COLUMN rejection_reason TEXT DEFAULT NULL', 'SELECT 1');
PREPARE s FROM @q; EXECUTE s; DEALLOCATE PREPARE s;

-- ── ensure all supporting tables exist ──────────────────────

CREATE TABLE IF NOT EXISTS finance_credits (
    id INT AUTO_INCREMENT PRIMARY KEY,
    transaction_date DATE NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    source_type VARCHAR(50) NOT NULL,
    source_name VARCHAR(255) NOT NULL,
    description TEXT,
    reference_number VARCHAR(100),
    subscription_id INT DEFAULT NULL,
    added_by INT DEFAULT NULL,
    approval_status VARCHAR(20) DEFAULT 'approved',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS finance_debits (
    id INT AUTO_INCREMENT PRIMARY KEY,
    transaction_date DATE NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    expense_category VARCHAR(100) NOT NULL,
    vendor_name VARCHAR(255),
    description TEXT NOT NULL,
    bill_reference VARCHAR(100),
    bill_document_path VARCHAR(500),
    added_by INT DEFAULT NULL,
    approved_by INT DEFAULT NULL,
    approval_status VARCHAR(20) DEFAULT 'pending',
    approval_date TIMESTAMP NULL,
    rejection_reason TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS sponsors (
    id INT AUTO_INCREMENT PRIMARY KEY,
    sponsor_name VARCHAR(255) NOT NULL,
    contact_person VARCHAR(255),
    mobile VARCHAR(15),
    email VARCHAR(255),
    address TEXT,
    sponsor_type VARCHAR(50) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('admin','executive','validator') DEFAULT 'executive',
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    mobile VARCHAR(15),
    is_active BOOLEAN DEFAULT TRUE,
    last_login TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Default admin user — password: admin123  (CHANGE AFTER FIRST LOGIN)
INSERT IGNORE INTO users (username, password_hash, role, full_name)
VALUES ('admin', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin', 'System Admin');

SELECT 'WBA Migration complete ✅' AS status;
