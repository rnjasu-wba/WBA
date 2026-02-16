// Authentication and Finance Management Routes
// Add this to server.js

import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// JWT Secret (change in production!)
const JWT_SECRET = process.env.JWT_SECRET || 'wba-secret-key-change-in-production';

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const uploadDir = path.join(__dirname, '../uploads/bills', String(year), month);
    
    // Create directory if it doesn't exist
    fs.mkdirSync(uploadDir, { recursive: true });
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'bill-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: function (req, file, cb) {
    const allowedTypes = /jpeg|jpg|png|pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only PDF and image files (JPEG, JPG, PNG) are allowed!'));
    }
  }
});

// Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ success: false, message: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ success: false, message: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Admin-only middleware
const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Admin access required' });
  }
  next();
};

// Export setup function
export function setupAuthAndFinance(app, pool) {

// ==================== AUTHENTICATION ROUTES ====================

// Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ success: false, message: 'Username and password required' });
    }

    // Get user from database
    const [users] = await pool.query(
      'SELECT * FROM users WHERE username = ? AND is_active = TRUE',
      [username]
    );

    if (users.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const user = users[0];

    // Verify password
    const validPassword = await bcrypt.compare(password, user.password_hash);

    if (!validPassword) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Update last login
    await pool.query('UPDATE users SET last_login = NOW() WHERE id = ?', [user.id]);

    // Generate JWT token
    const token = jwt.sign(
      { 
        id: user.id, 
        username: user.username, 
        role: user.role,
        fullName: user.full_name
      },
      JWT_SECRET,
      { expiresIn: '8h' }
    );

    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        fullName: user.full_name,
        email: user.email
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Change password
app.post('/api/auth/change-password', authenticateToken, async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Old and new passwords required' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'New password must be at least 6 characters' });
    }

    // Get current user
    const [users] = await pool.query('SELECT * FROM users WHERE id = ?', [req.user.id]);
    
    if (users.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const user = users[0];

    // Verify old password
    const validPassword = await bcrypt.compare(oldPassword, user.password_hash);

    if (!validPassword) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect' });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password
    await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [hashedPassword, req.user.id]);

    res.json({ success: true, message: 'Password changed successfully' });

  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Logout (client-side mainly, server just validates token still works)
app.post('/api/auth/logout', authenticateToken, (req, res) => {
  res.json({ success: true, message: 'Logged out successfully' });
});

// Verify token
app.get('/api/auth/verify', authenticateToken, (req, res) => {
  res.json({ 
    success: true, 
    user: {
      id: req.user.id,
      username: req.user.username,
      role: req.user.role,
      fullName: req.user.fullName
    }
  });
});

// ==================== FINANCE CREDITS ROUTES ====================

// Get all credits
app.get('/api/finance/credits', authenticateToken, async (req, res) => {
  try {
    const { source_type, year, month, status } = req.query;
    
    let query = 'SELECT * FROM finance_credits_detail WHERE 1=1';
    const params = [];
    
    if (source_type) {
      query += ' AND source_type = ?';
      params.push(source_type);
    }
    
    if (year) {
      query += ' AND YEAR(transaction_date) = ?';
      params.push(year);
    }
    
    if (month) {
      query += ' AND MONTH(transaction_date) = ?';
      params.push(month);
    }
    
    if (status) {
      query += ' AND approval_status = ?';
      params.push(status);
    }
    
    query += ' ORDER BY transaction_date DESC, created_at DESC';
    
    const [credits] = await pool.query(query, params);
    
    res.json({ success: true, credits });
    
  } catch (error) {
    console.error('Error fetching credits:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Add credit entry
app.post('/api/finance/credits', authenticateToken, async (req, res) => {
  try {
    const {
      transaction_date,
      amount,
      source_type,
      source_name,
      description,
      reference_number,
      subscription_id
    } = req.body;

    if (!transaction_date || !amount || !source_type || !source_name) {
      return res.status(400).json({ 
        success: false, 
        message: 'Transaction date, amount, source type, and source name are required' 
      });
    }

    const [result] = await pool.query(
      `INSERT INTO finance_credits 
       (transaction_date, amount, source_type, source_name, description, 
        reference_number, subscription_id, added_by, approval_status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'approved')`,
      [transaction_date, amount, source_type, source_name, description, 
       reference_number, subscription_id, req.user.id]
    );

    res.json({ 
      success: true, 
      message: 'Credit entry added successfully',
      creditId: result.insertId
    });

  } catch (error) {
    console.error('Error adding credit:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// ==================== FINANCE DEBITS ROUTES ====================

// Get all debits
app.get('/api/finance/debits', authenticateToken, async (req, res) => {
  try {
    const { category, year, month, status } = req.query;
    
    let query = 'SELECT * FROM finance_debits_detail WHERE 1=1';
    const params = [];
    
    // Executives can only see their own entries unless admin
    if (req.user.role === 'executive') {
      query += ' AND added_by = ?';
      params.push(req.user.id);
    }
    
    if (category) {
      query += ' AND expense_category = ?';
      params.push(category);
    }
    
    if (year) {
      query += ' AND YEAR(transaction_date) = ?';
      params.push(year);
    }
    
    if (month) {
      query += ' AND MONTH(transaction_date) = ?';
      params.push(month);
    }
    
    if (status) {
      query += ' AND approval_status = ?';
      params.push(status);
    }
    
    query += ' ORDER BY transaction_date DESC, created_at DESC';
    
    const [debits] = await pool.query(query, params);
    
    res.json({ success: true, debits });
    
  } catch (error) {
    console.error('Error fetching debits:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Add debit entry
app.post('/api/finance/debits', authenticateToken, async (req, res) => {
  try {
    const {
      transaction_date,
      amount,
      expense_category,
      vendor_name,
      description,
      bill_reference,
      notes
    } = req.body;

    if (!transaction_date || !amount || !expense_category || !description) {
      return res.status(400).json({ 
        success: false, 
        message: 'Transaction date, amount, category, and description are required' 
      });
    }

    const [result] = await pool.query(
      `INSERT INTO finance_debits 
       (transaction_date, amount, expense_category, vendor_name, description, 
        bill_reference, added_by, approval_status, notes) 
       VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', ?)`,
      [transaction_date, amount, expense_category, vendor_name, description, 
       bill_reference, req.user.id, notes]
    );

    res.json({ 
      success: true, 
      message: 'Expense entry added successfully. Pending admin approval.',
      debitId: result.insertId
    });

  } catch (error) {
    console.error('Error adding debit:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Upload bill for debit
app.post('/api/finance/debits/:id/upload-bill', authenticateToken, upload.single('bill'), async (req, res) => {
  try {
    const debitId = req.params.id;
    
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    // Check if debit exists and user has permission
    const [debits] = await pool.query(
      'SELECT * FROM finance_debits WHERE id = ?',
      [debitId]
    );

    if (debits.length === 0) {
      return res.status(404).json({ success: false, message: 'Debit entry not found' });
    }

    const debit = debits[0];

    // Only the creator or admin can upload bill
    if (req.user.role !== 'admin' && debit.added_by !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Permission denied' });
    }

    // Store relative path from /app/uploads
    const relativePath = req.file.path.split('/uploads/')[1];
    
    // Update debit with bill path
    await pool.query(
      'UPDATE finance_debits SET bill_document_path = ? WHERE id = ?',
      [relativePath, debitId]
    );

    res.json({ 
      success: true, 
      message: 'Bill uploaded successfully',
      filePath: relativePath,
      fileName: req.file.filename
    });

  } catch (error) {
    console.error('Error uploading bill:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Download bill
app.get('/api/finance/debits/:id/bill', authenticateToken, async (req, res) => {
  try {
    const debitId = req.params.id;

    const [debits] = await pool.query(
      'SELECT bill_document_path FROM finance_debits WHERE id = ?',
      [debitId]
    );

    if (debits.length === 0 || !debits[0].bill_document_path) {
      return res.status(404).json({ success: false, message: 'Bill not found' });
    }

    const filePath = path.join(__dirname, '../uploads', debits[0].bill_document_path);
    
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ success: false, message: 'Bill file not found on server' });
    }

    res.sendFile(filePath);

  } catch (error) {
    console.error('Error downloading bill:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Approve debit (admin only)
app.post('/api/finance/debits/:id/approve', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const debitId = req.params.id;
    const { notes } = req.body;

    await pool.query(
      `UPDATE finance_debits 
       SET approval_status = 'approved', approved_by = ?, approval_date = NOW(), notes = ?
       WHERE id = ?`,
      [req.user.id, notes, debitId]
    );

    res.json({ success: true, message: 'Expense approved successfully' });

  } catch (error) {
    console.error('Error approving debit:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Reject debit (admin only)
app.post('/api/finance/debits/:id/reject', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const debitId = req.params.id;
    const { reason } = req.body;

    if (!reason) {
      return res.status(400).json({ success: false, message: 'Rejection reason is required' });
    }

    await pool.query(
      `UPDATE finance_debits 
       SET approval_status = 'rejected', approved_by = ?, approval_date = NOW(), rejection_reason = ?
       WHERE id = ?`,
      [req.user.id, reason, debitId]
    );

    res.json({ success: true, message: 'Expense rejected' });

  } catch (error) {
    console.error('Error rejecting debit:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// ==================== FINANCIAL REPORTS ====================

// Get financial summary
app.get('/api/finance/summary', authenticateToken, async (req, res) => {
  try {
    const [summary] = await pool.query('SELECT * FROM finance_summary');
    
    res.json({ 
      success: true, 
      summary: summary[0] 
    });

  } catch (error) {
    console.error('Error fetching financial summary:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get detailed financial report
app.get('/api/finance/report', authenticateToken, async (req, res) => {
  try {
    const { startDate, endDate, groupBy } = req.query;
    
    let dateFilter = '';
    const params = [];
    
    if (startDate && endDate) {
      dateFilter = 'WHERE transaction_date BETWEEN ? AND ?';
      params.push(startDate, endDate);
    }

    // Get credits breakdown
    const [credits] = await pool.query(
      `SELECT source_type, SUM(amount) as total, COUNT(*) as count
       FROM finance_credits 
       ${dateFilter} AND approval_status = 'approved'
       GROUP BY source_type`,
      params
    );

    // Get debits breakdown
    const [debits] = await pool.query(
      `SELECT expense_category, SUM(amount) as total, COUNT(*) as count
       FROM finance_debits 
       ${dateFilter} AND approval_status = 'approved'
       GROUP BY expense_category`,
      params
    );

    // Get monthly trend if requested
    let monthlyTrend = null;
    if (groupBy === 'month') {
      const [trend] = await pool.query(
        `SELECT 
           DATE_FORMAT(transaction_date, '%Y-%m') as month,
           SUM(CASE WHEN approval_status = 'approved' THEN amount ELSE 0 END) as credits,
           (SELECT SUM(amount) FROM finance_debits WHERE DATE_FORMAT(transaction_date, '%Y-%m') = month AND approval_status = 'approved') as debits
         FROM finance_credits
         ${dateFilter}
         GROUP BY month
         ORDER BY month`,
        params
      );
      monthlyTrend = trend;
    }

    res.json({
      success: true,
      report: {
        credits,
        debits,
        monthlyTrend
      }
    });

  } catch (error) {
    console.error('Error generating report:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// ==================== SPONSORS ROUTES ====================

// Get all sponsors
app.get('/api/sponsors', authenticateToken, async (req, res) => {
  try {
    const { active } = req.query;
    
    let query = 'SELECT * FROM sponsors';
    const params = [];
    
    if (active !== undefined) {
      query += ' WHERE is_active = ?';
      params.push(active === 'true' ? 1 : 0);
    }
    
    query += ' ORDER BY sponsor_name';
    
    const [sponsors] = await pool.query(query, params);
    
    res.json({ success: true, sponsors });

  } catch (error) {
    console.error('Error fetching sponsors:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Add sponsor
app.post('/api/sponsors', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const {
      sponsor_name,
      contact_person,
      mobile,
      email,
      address,
      sponsor_type,
      notes
    } = req.body;

    if (!sponsor_name || !sponsor_type) {
      return res.status(400).json({ 
        success: false, 
        message: 'Sponsor name and type are required' 
      });
    }

    const [result] = await pool.query(
      `INSERT INTO sponsors 
       (sponsor_name, contact_person, mobile, email, address, sponsor_type, notes) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [sponsor_name, contact_person, mobile, email, address, sponsor_type, notes]
    );

    res.json({ 
      success: true, 
      message: 'Sponsor added successfully',
      sponsorId: result.insertId
    });

  } catch (error) {
    console.error('Error adding sponsor:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Update sponsor
app.put('/api/sponsors/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const sponsorId = req.params.id;
    const {
      sponsor_name,
      contact_person,
      mobile,
      email,
      address,
      sponsor_type,
      is_active,
      notes
    } = req.body;

    await pool.query(
      `UPDATE sponsors 
       SET sponsor_name = ?, contact_person = ?, mobile = ?, email = ?, 
           address = ?, sponsor_type = ?, is_active = ?, notes = ?
       WHERE id = ?`,
      [sponsor_name, contact_person, mobile, email, address, sponsor_type, is_active, notes, sponsorId]
    );

    res.json({ success: true, message: 'Sponsor updated successfully' });

  } catch (error) {
    console.error('Error updating sponsor:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// ==================== USER MANAGEMENT (Admin Only) ====================

// Get all users
app.get('/api/users', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const [users] = await pool.query(
      'SELECT id, username, role, full_name, email, mobile, is_active, created_at, last_login FROM users ORDER BY created_at DESC'
    );
    
    res.json({ success: true, users });

  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Add user
app.post('/api/users', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { username, password, role, full_name, email, mobile } = req.body;

    if (!username || !password || !role || !full_name) {
      return res.status(400).json({ 
        success: false, 
        message: 'Username, password, role, and full name are required' 
      });
    }

    if (password.length < 6) {
      return res.status(400).json({ 
        success: false, 
        message: 'Password must be at least 6 characters' 
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await pool.query(
      `INSERT INTO users (username, password_hash, role, full_name, email, mobile) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [username, hashedPassword, role, full_name, email, mobile]
    );

    res.json({ 
      success: true, 
      message: 'User created successfully',
      userId: result.insertId
    });

  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ success: false, message: 'Username already exists' });
    }
    console.error('Error creating user:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Update user
app.put('/api/users/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const userId = req.params.id;
    const { full_name, email, mobile, is_active, role } = req.body;

    await pool.query(
      `UPDATE users 
       SET full_name = ?, email = ?, mobile = ?, is_active = ?, role = ?
       WHERE id = ?`,
      [full_name, email, mobile, is_active, role, userId]
    );

    res.json({ success: true, message: 'User updated successfully' });

  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Reset user password (admin)
app.post('/api/users/:id/reset-password', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const userId = req.params.id;
    const { newPassword } = req.body;

    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ 
        success: false, 
        message: 'Password must be at least 6 characters' 
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await pool.query(
      'UPDATE users SET password_hash = ? WHERE id = ?',
      [hashedPassword, userId]
    );

    res.json({ success: true, message: 'Password reset successfully' });

  } catch (error) {
    console.error('Error resetting password:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

} // End of setupAuthAndFinance function
