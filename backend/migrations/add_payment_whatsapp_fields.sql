-- Add payment fields to subscriptions table
ALTER TABLE subscriptions 
ADD COLUMN payment_id VARCHAR(100) AFTER total_amount,
ADD COLUMN payment_status ENUM('pending', 'completed', 'failed') DEFAULT 'pending' AFTER payment_id,
ADD COLUMN payment_method VARCHAR(50) AFTER payment_status,
ADD COLUMN payment_date TIMESTAMP NULL AFTER payment_method,
ADD COLUMN whatsapp_sent BOOLEAN DEFAULT FALSE AFTER whatsapp,
ADD COLUMN whatsapp_sent_at TIMESTAMP NULL AFTER whatsapp_sent;

-- Update existing records
UPDATE subscriptions SET payment_status = 'completed' WHERE payment_id IS NULL;

-- Add index for payment lookups
CREATE INDEX idx_payment_id ON subscriptions(payment_id);
CREATE INDEX idx_payment_status ON subscriptions(payment_status);

-- Add columns for additional guests if not exists
ALTER TABLE subscriptions 
ADD COLUMN additional_guests_0_5 INT DEFAULT 0 AFTER members_10_plus,
ADD COLUMN additional_guests_6_9 INT DEFAULT 0 AFTER additional_guests_0_5,
ADD COLUMN additional_guests_10_plus INT DEFAULT 0 AFTER additional_guests_6_9;

COMMIT;
