-- Test Data for Subscription System
-- Run this after setting up the database to populate with sample data

USE subscription_system;

-- Sample Subscriptions
INSERT INTO subscriptions (name, flat_number, mobile, whatsapp, members_0_5, members_6_9, members_10_plus, subscription_amount) VALUES
('Rajesh Kumar', 'A-101', '9876543210', '9876543210', 2, 1, 2, 2001.00),
('Priya Sharma', 'A-102', '9876543211', '9876543211', 0, 2, 3, 6501.00),
('Amit Patel', 'B-201', '9876543212', '9876543212', 1, 0, 2, 2001.00),
('Sneha Reddy', 'B-202', '9876543213', '9876543213', 1, 2, 2, 6501.00),
('Vikram Singh', 'C-301', '9876543214', '9876543214', 0, 1, 1, 2001.00);

-- Sample Coupons for A-101 (2001 plan - 2 kids 0-5, 1 kid 6-9, 2 adults 10+)
-- 2 complimentary for 0-5 years
INSERT INTO coupons (subscription_id, coupon_code, flat_number, age_category, is_complimentary, is_used) VALUES
(1, 'A101-ABC123-001', 'A-101', '0-5 years', TRUE, FALSE),
(1, 'A101-ABC123-002', 'A-101', '0-5 years', TRUE, FALSE),
(1, 'A101-ABC123-003', 'A-101', '6-9 years', FALSE, FALSE),
(1, 'A101-ABC123-004', 'A-101', '10+ years', FALSE, TRUE),
(1, 'A101-ABC123-005', 'A-101', '10+ years', FALSE, FALSE);

-- Sample Coupons for A-102 (6501 plan - 2 kids 6-9, 3 adults 10+)
INSERT INTO coupons (subscription_id, coupon_code, flat_number, age_category, is_complimentary, is_used) VALUES
(2, 'A102-DEF456-001', 'A-102', '6-9 years', FALSE, FALSE),
(2, 'A102-DEF456-002', 'A-102', '6-9 years', FALSE, TRUE),
(2, 'A102-DEF456-003', 'A-102', '10+ years', FALSE, FALSE),
(2, 'A102-DEF456-004', 'A-102', '10+ years', FALSE, FALSE),
(2, 'A102-DEF456-005', 'A-102', '10+ years', FALSE, TRUE);

-- Sample Coupons for B-201 (2001 plan - 1 kid 0-5, 2 adults 10+)
INSERT INTO coupons (subscription_id, coupon_code, flat_number, age_category, is_complimentary, is_used) VALUES
(3, 'B201-GHI789-001', 'B-201', '0-5 years', TRUE, FALSE),
(3, 'B201-GHI789-002', 'B-201', '10+ years', FALSE, FALSE),
(3, 'B201-GHI789-003', 'B-201', '10+ years', FALSE, FALSE);

-- Sample Coupons for B-202 (6501 plan - 1 kid 0-5, 2 kids 6-9, 2 adults 10+)
INSERT INTO coupons (subscription_id, coupon_code, flat_number, age_category, is_complimentary, is_used) VALUES
(4, 'B202-JKL012-001', 'B-202', '0-5 years', FALSE, FALSE),
(4, 'B202-JKL012-002', 'B-202', '6-9 years', FALSE, TRUE),
(4, 'B202-JKL012-003', 'B-202', '6-9 years', FALSE, FALSE),
(4, 'B202-JKL012-004', 'B-202', '10+ years', FALSE, FALSE),
(4, 'B202-JKL012-005', 'B-202', '10+ years', FALSE, FALSE);

-- Sample Coupons for C-301 (2001 plan - 1 kid 6-9, 1 adult 10+)
INSERT INTO coupons (subscription_id, coupon_code, flat_number, age_category, is_complimentary, is_used) VALUES
(5, 'C301-MNO345-001', 'C-301', '6-9 years', FALSE, FALSE),
(5, 'C301-MNO345-002', 'C-301', '10+ years', FALSE, FALSE);

-- Sample Usage Log for redeemed coupons
INSERT INTO coupon_usage_log (coupon_id, coupon_code, action, action_by, notes) VALUES
(4, 'A101-ABC123-004', 'REDEEMED', 'Security Guard - Ram', 'Gate Entry'),
(7, 'A102-DEF456-002', 'REDEEMED', 'Security Guard - Ram', 'Gate Entry'),
(12, 'B202-JKL012-002', 'REDEEMED', 'Event Coordinator - Sita', 'Community Event');

-- Verification Queries
SELECT 'Total Subscriptions:', COUNT(*) FROM subscriptions;
SELECT 'Total Coupons:', COUNT(*) FROM coupons;
SELECT 'Used Coupons:', COUNT(*) FROM coupons WHERE is_used = TRUE;
SELECT 'Unused Coupons:', COUNT(*) FROM coupons WHERE is_used = FALSE;
SELECT 'Complimentary Coupons:', COUNT(*) FROM coupons WHERE is_complimentary = TRUE;
SELECT 'Total Revenue:', SUM(subscription_amount) FROM subscriptions;

-- Display sample data
SELECT 
    s.name,
    s.flat_number,
    s.subscription_amount,
    COUNT(c.id) as total_coupons,
    SUM(CASE WHEN c.is_used = TRUE THEN 1 ELSE 0 END) as used_coupons,
    SUM(CASE WHEN c.is_complimentary = TRUE THEN 1 ELSE 0 END) as free_coupons
FROM subscriptions s
LEFT JOIN coupons c ON s.id = c.subscription_id
GROUP BY s.id
ORDER BY s.flat_number;
