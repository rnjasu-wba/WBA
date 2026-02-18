-- Create Database
CREATE DATABASE IF NOT EXISTS subscription_system;
USE subscription_system;

-- Table for storing subscription details
CREATE TABLE IF NOT EXISTS subscriptions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    flat_number VARCHAR(50) NOT NULL,
    mobile VARCHAR(15) NOT NULL,
    whatsapp VARCHAR(15) NOT NULL,
    members_0_5 INT DEFAULT 0,
    members_6_9 INT DEFAULT 0,
    members_10_plus INT DEFAULT 0,
    subscription_amount DECIMAL(10, 2) NOT NULL,
    is_wba_member BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_flat_number (flat_number),
    INDEX idx_mobile (mobile),
    INDEX idx_wba_member (is_wba_member)
);

-- Table for Webcity Bengali Association Members (₹6,501 plan members only)
CREATE TABLE IF NOT EXISTS wba_members (
    id INT AUTO_INCREMENT PRIMARY KEY,
    subscription_id INT NOT NULL,
    member_name VARCHAR(255) NOT NULL,
    flat_number VARCHAR(50) NOT NULL,
    mobile VARCHAR(15) NOT NULL,
    whatsapp VARCHAR(15) NOT NULL,
    total_family_members INT DEFAULT 0,
    total_coupons INT DEFAULT 0,
    membership_year INT NOT NULL,
    membership_start_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    membership_end_date TIMESTAMP NULL,
    is_active BOOLEAN DEFAULT TRUE,
    saraswati_puja_access BOOLEAN DEFAULT TRUE,
    bijoya_sammilani_access BOOLEAN DEFAULT TRUE,
    all_events_access BOOLEAN DEFAULT TRUE,
    notes TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (subscription_id) REFERENCES subscriptions(id) ON DELETE CASCADE,
    INDEX idx_flat_number (flat_number),
    INDEX idx_mobile (mobile),
    INDEX idx_membership_year (membership_year),
    INDEX idx_is_active (is_active),
    UNIQUE KEY unique_member_year (flat_number, membership_year)
);

-- Table for WBA member family details
CREATE TABLE IF NOT EXISTS wba_member_family (
    id INT AUTO_INCREMENT PRIMARY KEY,
    wba_member_id INT NOT NULL,
    age_category ENUM('0-5 years', '6-9 years', '10+ years') NOT NULL,
    member_count INT DEFAULT 0,
    food_preferences JSON NULL COMMENT 'Array of food preferences: ["veg", "non-veg", ...]',
    FOREIGN KEY (wba_member_id) REFERENCES wba_members(id) ON DELETE CASCADE,
    INDEX idx_wba_member (wba_member_id)
);

-- Table for storing coupons
CREATE TABLE IF NOT EXISTS coupons (
    id INT AUTO_INCREMENT PRIMARY KEY,
    subscription_id INT NOT NULL,
    coupon_code VARCHAR(100) UNIQUE NOT NULL,
    flat_number VARCHAR(50) NOT NULL,
    age_category VARCHAR(20) NOT NULL,
    guest_type ENUM('family', 'guest') DEFAULT 'family',
    food_preference ENUM('veg', 'non-veg') DEFAULT 'veg',
    is_complimentary BOOLEAN DEFAULT FALSE,
    is_used BOOLEAN DEFAULT FALSE,
    used_at TIMESTAMP NULL,
    used_by VARCHAR(255) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (subscription_id) REFERENCES subscriptions(id) ON DELETE CASCADE,
    INDEX idx_coupon_code (coupon_code),
    INDEX idx_flat_number (flat_number),
    INDEX idx_is_used (is_used),
    INDEX idx_guest_type (guest_type),
    INDEX idx_food_preference (food_preference)
);

-- Table for coupon usage log
CREATE TABLE IF NOT EXISTS coupon_usage_log (
    id INT AUTO_INCREMENT PRIMARY KEY,
    coupon_id INT NOT NULL,
    coupon_code VARCHAR(100) NOT NULL,
    action VARCHAR(50) NOT NULL,
    action_by VARCHAR(255) NULL,
    action_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    notes TEXT NULL,
    FOREIGN KEY (coupon_id) REFERENCES coupons(id) ON DELETE CASCADE,
    INDEX idx_coupon_code (coupon_code),
    INDEX idx_action_at (action_at)
);

-- View for easy coupon lookup with subscription details
CREATE OR REPLACE VIEW coupon_details AS
SELECT 
    c.id AS coupon_id,
    c.coupon_code,
    c.flat_number,
    c.age_category,
    c.guest_type,
    c.food_preference,
    c.is_complimentary,
    c.is_used,
    c.used_at,
    c.used_by,
    c.created_at AS coupon_created_at,
    s.name AS subscriber_name,
    s.mobile,
    s.whatsapp,
    s.subscription_amount,
    s.is_wba_member,
    s.created_at AS subscription_created_at
FROM coupons c
INNER JOIN subscriptions s ON c.subscription_id = s.id;

-- View for WBA member details with family information
CREATE OR REPLACE VIEW wba_member_details AS
SELECT 
    w.id AS wba_member_id,
    w.member_name,
    w.flat_number,
    w.mobile,
    w.whatsapp,
    w.total_family_members,
    w.total_coupons,
    w.membership_year,
    w.membership_start_date,
    w.membership_end_date,
    w.is_active,
    w.saraswati_puja_access,
    w.bijoya_sammilani_access,
    w.all_events_access,
    s.subscription_amount,
    s.created_at AS subscription_date,
    GROUP_CONCAT(
        CONCAT(f.age_category, ':', f.member_count) 
        SEPARATOR '; '
    ) AS family_breakdown
FROM wba_members w
INNER JOIN subscriptions s ON w.subscription_id = s.id
LEFT JOIN wba_member_family f ON w.id = f.wba_member_id
GROUP BY w.id;

-- ── Migrations: add payment columns if they don't exist ─────────────────
ALTER TABLE subscriptions
  ADD COLUMN IF NOT EXISTS total_amount DECIMAL(10,2) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS payment_id VARCHAR(100) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS payment_status VARCHAR(20) DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS payment_method VARCHAR(20) DEFAULT 'upi';
