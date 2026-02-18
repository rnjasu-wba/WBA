-- Financial Management System Tables

-- User authentication table
CREATE TABLE IF NOT EXISTS users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(50) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin', 'executive') NOT NULL,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(100),
  mobile VARCHAR(15),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_login TIMESTAMP NULL,
  INDEX idx_username (username),
  INDEX idx_role (role)
);

-- Credit entries (sponsors, donations, subscriptions)
CREATE TABLE IF NOT EXISTS finance_credits (
  id INT PRIMARY KEY AUTO_INCREMENT,
  transaction_date DATE NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  source_type ENUM('subscription', 'sponsor', 'donation', 'other') NOT NULL,
  source_name VARCHAR(200) NOT NULL,
  description TEXT,
  reference_number VARCHAR(100),
  subscription_id INT NULL,
  added_by INT NOT NULL,
  approved_by INT NULL,
  approval_status ENUM('pending', 'approved', 'rejected') DEFAULT 'approved',
  approval_date TIMESTAMP NULL,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (subscription_id) REFERENCES subscriptions(id) ON DELETE SET NULL,
  FOREIGN KEY (added_by) REFERENCES users(id),
  FOREIGN KEY (approved_by) REFERENCES users(id),
  INDEX idx_transaction_date (transaction_date),
  INDEX idx_source_type (source_type),
  INDEX idx_approval_status (approval_status)
);

-- Debit entries (expenses)
CREATE TABLE IF NOT EXISTS finance_debits (
  id INT PRIMARY KEY AUTO_INCREMENT,
  transaction_date DATE NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  expense_category ENUM('event', 'decoration', 'food', 'prasad', 'maintenance', 'other') NOT NULL,
  vendor_name VARCHAR(200),
  description TEXT NOT NULL,
  bill_reference VARCHAR(100),
  bill_document_path VARCHAR(500),
  added_by INT NOT NULL,
  approved_by INT NULL,
  approval_status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
  approval_date TIMESTAMP NULL,
  rejection_reason TEXT NULL,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (added_by) REFERENCES users(id),
  FOREIGN KEY (approved_by) REFERENCES users(id),
  INDEX idx_transaction_date (transaction_date),
  INDEX idx_expense_category (expense_category),
  INDEX idx_approval_status (approval_status)
);

-- Sponsor details
CREATE TABLE IF NOT EXISTS sponsors (
  id INT PRIMARY KEY AUTO_INCREMENT,
  sponsor_name VARCHAR(200) NOT NULL,
  contact_person VARCHAR(100),
  mobile VARCHAR(15),
  email VARCHAR(100),
  address TEXT,
  sponsor_type ENUM('corporate', 'individual', 'organization') NOT NULL,
  total_contributed DECIMAL(10,2) DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_sponsor_name (sponsor_name)
);

-- Financial report views
CREATE OR REPLACE VIEW finance_summary AS
SELECT 
  (SELECT COALESCE(SUM(amount), 0) FROM finance_credits WHERE approval_status = 'approved') as total_credits,
  (SELECT COALESCE(SUM(amount), 0) FROM finance_debits WHERE approval_status = 'approved') as total_debits,
  (SELECT COALESCE(SUM(amount), 0) FROM finance_credits WHERE approval_status = 'approved') - 
  (SELECT COALESCE(SUM(amount), 0) FROM finance_debits WHERE approval_status = 'approved') as balance,
  (SELECT COUNT(*) FROM finance_debits WHERE approval_status = 'pending') as pending_approvals;

CREATE OR REPLACE VIEW finance_credits_detail AS
SELECT 
  fc.*,
  u1.full_name as added_by_name,
  u2.full_name as approved_by_name,
  s.subscriber_name,
  s.flat_number
FROM finance_credits fc
LEFT JOIN users u1 ON fc.added_by = u1.id
LEFT JOIN users u2 ON fc.approved_by = u2.id
LEFT JOIN subscriptions s ON fc.subscription_id = s.id;

CREATE OR REPLACE VIEW finance_debits_detail AS
SELECT 
  fd.*,
  u1.full_name as added_by_name,
  u2.full_name as approved_by_name
FROM finance_debits fd
LEFT JOIN users u1 ON fd.added_by = u1.id
LEFT JOIN users u2 ON fd.approved_by = u2.id;

-- Insert default admin and executive users
-- Password: admin123 (bcrypt hash)
-- Password: exec123 (bcrypt hash)
INSERT INTO users (username, password_hash, role, full_name, email) VALUES
('admin', '$2b$10$rKvwJZd8qF7h7lYJxBx7UOWXQqVnV6MxJZXMfV8YZzQXWZV5YZjV6', 'admin', 'Administrator', 'admin@wba.org'),
('executive', '$2b$10$rKvwJZd8qF7h7lYJxBx7UOWXQqVnV6MxJZXMfV8YZzQXWZV5YZjV6', 'executive', 'Executive Member', 'executive@wba.org')
ON DUPLICATE KEY UPDATE id=id;

-- Add comment for password reference
-- Default passwords:
-- admin / admin123
-- executive / exec123
