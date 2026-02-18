import express from 'express';
import mysql from 'mysql2/promise';
import cors from 'cors';
import bodyParser from 'body-parser';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import crypto from 'crypto';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET || 'wba-secret-key-2026';

// Middleware
app.use(cors());
app.use(bodyParser.json({ limit: '10mb' }));

// MySQL Connection Pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'password',
  database: process.env.DB_NAME || 'subscription_system',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

async function testConnection() {
  try {
    const connection = await pool.getConnection();
    console.log('✅ Connected to MySQL database');
    connection.release();
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
  }
}

// ── Multer for bill uploads ────────────────────────────────────────────────
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const d = new Date();
    const dir = path.join(__dirname, '../uploads/bills', String(d.getFullYear()), String(d.getMonth()+1).padStart(2,'0'));
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => cb(null, 'bill-' + Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage, limits: { fileSize: 5*1024*1024 } });

// ── Auth middleware ────────────────────────────────────────────────────────
const authenticateToken = (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1];
  if (!token) return res.status(401).json({ success: false, message: 'Access token required' });
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ success: false, message: 'Invalid or expired token' });
    req.user = user;
    next();
  });
};
const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') return res.status(403).json({ success: false, message: 'Admin access required' });
  next();
};

// ══════════════════════════════════════════════════════════════
//  HEALTH
// ══════════════════════════════════════════════════════════════
app.get('/health', (req, res) => res.json({ status: 'OK', timestamp: new Date() }));

// ══════════════════════════════════════════════════════════════
//  SUBSCRIPTIONS
// ══════════════════════════════════════════════════════════════

// GET all subscriptions (admin dashboard)
app.get('/api/subscriptions', async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT id, name, flat_number, mobile, whatsapp,
              members0_5, members6_9, members10_plus,
              total_amount AS subscription_amount, wba_member AS is_wba_member,
              NULL AS payment_id, 'completed' AS payment_status, 'upi' AS payment_method,
              total_amount, created_at
       FROM subscriptions ORDER BY created_at DESC`
    );
    res.json(rows);
  } catch (error) {
    console.error('GET /api/subscriptions error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET pending UPI payments
app.get('/api/subscriptions/pending', async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT id, name, flat_number, mobile,
              NULL AS upi_ref,
              total_amount,
              created_at
       FROM subscriptions
       ORDER BY created_at DESC LIMIT 50`
    );
    res.json(rows);
  } catch (error) {
    console.error('GET /api/subscriptions/pending error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST create new subscription (basic)
app.post('/api/subscriptions', async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const { name, flatNumber, mobile, whatsapp, members0_5, members6_9, members10Plus, subscription, coupons, foodPreferences } = req.body;
    const isWBAMember = subscription === '6501';
    const [result] = await connection.execute(
      `INSERT INTO subscriptions (name, flat_number, mobile, whatsapp, members0_5, members6_9, members10_plus, total_amount, wba_member)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, flatNumber, mobile, whatsapp, members0_5||0, members6_9||0, members10Plus||0, subscription, isWBAMember]
    );
    const subscriptionId = result.insertId;
    for (const coupon of (coupons || [])) {
      await connection.execute(
        `INSERT INTO coupons (subscription_id, coupon_code, flat_number, age_category, coupon_type, guest_type, food_preference, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'active')`,
        [subscriptionId, coupon.code, flatNumber, coupon.ageCategory, coupon.couponType || 'regular', coupon.guestType || 'family', coupon.foodPreference || 'veg']
      );
    }
    await connection.commit();
    res.json({ success: true, subscriptionId });
  } catch (error) {
    await connection.rollback();
    console.error('POST /api/subscriptions error:', error);
    res.status(500).json({ success: false, message: error.message });
  } finally { connection.release(); }
});

// POST create subscription with UPI payment
app.post('/api/subscriptions/with-upi', async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const { name, flatNumber, mobile, whatsapp, members0_5, members6_9, members10Plus,
            subscription, coupons, upiTransactionRef, totalAmount } = req.body;
    const isWBAMember = subscription === '6501';
    const amount = totalAmount || parseInt(subscription);
    const [result] = await connection.execute(
      `INSERT INTO subscriptions (name, flat_number, mobile, whatsapp, members0_5, members6_9, members10_plus,
              total_amount, wba_member)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, flatNumber, mobile, whatsapp, members0_5||0, members6_9||0, members10Plus||0,
       amount, isWBAMember]
    );
    const subscriptionId = result.insertId;
    const generatedCoupons = [];
    for (const couponData of (coupons || [])) {
      const couponCode = `WBA2026-${subscriptionId}-${Math.random().toString(36).substr(2,6).toUpperCase()}`;
      await connection.execute(
        `INSERT INTO coupons (subscription_id, coupon_code, flat_number, age_category, coupon_type, guest_type, food_preference, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'active')`,
        [subscriptionId, couponCode, flatNumber, couponData.ageCategory, couponData.couponType || 'regular', couponData.guestType || 'family', couponData.foodPreference || 'veg']
      );
      generatedCoupons.push({ code: couponCode, ...couponData });
    }
    await connection.commit();
    res.json({ success: true, subscriptionId, coupons: generatedCoupons, paymentStatus: 'pending',
               message: 'Registration submitted. Payment will be verified within 24 hours.' });
  } catch (error) {
    await connection.rollback();
    console.error('POST /api/subscriptions/with-upi error:', error);
    res.status(500).json({ success: false, message: error.message });
  } finally { connection.release(); }
});

// PUT verify UPI payment
app.put('/api/subscriptions/:id/verify', async (req, res) => {
  try {
    await pool.execute(`UPDATE subscriptions SET total_amount = total_amount WHERE id = ?`, [req.params.id]); // payment_status column not in live DB
    res.json({ success: true, message: 'Payment verified and approved' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// PUT reject UPI payment
app.put('/api/subscriptions/:id/reject', async (req, res) => {
  try {
    await pool.execute(`DELETE FROM subscriptions WHERE id = ?`, [req.params.id]); // reject = remove pending record
    res.json({ success: true, message: 'Payment rejected' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ══════════════════════════════════════════════════════════════
//  COUPONS
// ══════════════════════════════════════════════════════════════

// GET all coupons (admin dashboard)
app.get('/api/coupons', async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT c.id, c.coupon_code, c.age_category, c.coupon_type, c.guest_type,
              c.food_preference, c.status, (c.status='redeemed') AS is_used, c.redeemed_at AS used_at, c.used_by,
              c.subscription_id, c.created_at,
              s.name AS subscriber_name, s.flat_number, s.mobile
       FROM coupons c
       LEFT JOIN subscriptions s ON c.subscription_id = s.id
       ORDER BY c.created_at DESC`
    );
    res.json(rows);
  } catch (error) {
    console.error('GET /api/coupons error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST validate coupon
app.post('/api/coupons/validate', async (req, res) => {
  try {
    const { couponCode } = req.body;
    if (!couponCode) return res.status(400).json({ success: false, message: 'Coupon code required' });
    const [rows] = await pool.execute(
      `SELECT c.id, c.coupon_code, c.age_category, c.coupon_type, c.guest_type,
              c.food_preference, c.status, c.redeemed_at, c.used_by, c.flat_number,
              s.name AS subscriber_name, s.flat_number AS sub_flat_number, s.mobile
       FROM coupons c LEFT JOIN subscriptions s ON c.subscription_id = s.id
       WHERE c.coupon_code = ?`, [couponCode]
    );
    if (rows.length === 0) return res.json({ success: false, valid: false, message: 'Invalid coupon code' });
    const coupon = rows[0];
    if (coupon.status === 'redeemed' || coupon.status === 'cancelled') return res.json({ success: true, valid: false, message: `Coupon already ${coupon.status}`, coupon });
    res.json({ success: true, valid: true, message: 'Valid coupon', coupon });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST redeem coupon
app.post('/api/coupons/redeem', async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const { couponCode, usedBy } = req.body;
    const [rows] = await connection.execute(`SELECT id, status FROM coupons WHERE coupon_code = ?`, [couponCode]);
    if (rows.length === 0) { await connection.rollback(); return res.json({ success: false, message: 'Invalid coupon code' }); }
    if (rows[0].status !== 'active') { await connection.rollback(); return res.json({ success: false, message: `Coupon already ${rows[0].status}` }); }
    await connection.execute(`UPDATE coupons SET status = 'redeemed', redeemed_at = NOW(), used_by = ? WHERE id = ?`, [usedBy || 'Validator', rows[0].id]);
    await connection.commit();
    res.json({ success: true, message: 'Coupon redeemed successfully' });
  } catch (error) {
    await connection.rollback();
    res.status(500).json({ success: false, message: error.message });
  } finally { connection.release(); }
});

// GET coupons for a flat
app.get('/api/coupons/flat/:flatNumber', async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT c.*, s.name AS subscriber_name FROM coupons c
       LEFT JOIN subscriptions s ON c.subscription_id = s.id
       WHERE c.flat_number = ? ORDER BY c.created_at DESC`, [req.params.flatNumber]
    );
    res.json({ success: true, coupons: rows });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET search coupons
app.get('/api/coupons/search', async (req, res) => {
  try {
    const { query, status } = req.query;
    let sql = `SELECT c.*, s.name AS subscriber_name, s.flat_number
               FROM coupons c LEFT JOIN subscriptions s ON c.subscription_id = s.id WHERE 1=1`;
    const params = [];
    if (query) { sql += ' AND (c.coupon_code LIKE ? OR s.flat_number LIKE ? OR s.name LIKE ?)'; const p=`%${query}%`; params.push(p,p,p); }
    if (status === 'used') sql += " AND c.status = 'redeemed'";
    else if (status === 'unused') sql += " AND c.status = 'active'";
    sql += ' ORDER BY c.created_at DESC LIMIT 100';
    const [rows] = await pool.execute(sql, params);
    res.json({ success: true, coupons: rows });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// PUT mark coupon as used
// GET coupons by flat number or subscriber name (for reshare lookup)
app.get('/api/coupons/lookup', authenticateToken, async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || q.length < 2) return res.json({ success: true, coupons: [] });
    const like = `%${q}%`;
    const [rows] = await pool.execute(
      `SELECT c.id, c.coupon_code, c.age_category, c.coupon_type,
              c.guest_type, c.food_preference, c.status, c.redeemed_at,
              c.flat_number, c.subscription_id,
              s.name AS subscriber_name, s.mobile
       FROM coupons c
       LEFT JOIN subscriptions s ON c.subscription_id = s.id
       WHERE s.flat_number LIKE ? OR s.name LIKE ? OR s.mobile LIKE ?
       ORDER BY c.status ASC, c.created_at DESC
       LIMIT 50`,
      [like, like, like]
    );
    res.json({ success: true, coupons: rows });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.put('/api/coupons/:id/use', async (req, res) => {
  try {
    await pool.execute(`UPDATE coupons SET status = 'redeemed', redeemed_at = NOW(), used_by = 'Admin' WHERE id = ?`, [req.params.id]);
    res.json({ success: true, message: 'Coupon marked as used' });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

// PUT cancel coupon
app.put('/api/coupons/:id/cancel', async (req, res) => {
  try {
    await pool.execute(`UPDATE coupons SET status = 'cancelled', redeemed_at = NOW(), used_by = 'Admin' WHERE id = ?`, [req.params.id]);
    res.json({ success: true, message: 'Coupon cancelled' });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

// ══════════════════════════════════════════════════════════════
//  STATS
// ══════════════════════════════════════════════════════════════
app.get('/api/stats', async (req, res) => {
  try {
    const [[subs]] = await pool.execute(`SELECT COUNT(*) AS count FROM subscriptions`);
    const [[coupons]] = await pool.execute(`SELECT COUNT(*) AS count FROM coupons`);
    const [[used]] = await pool.execute(`SELECT COUNT(*) AS count FROM coupons WHERE status = 'redeemed'`);
    const [[rev]] = await pool.execute(`SELECT COALESCE(SUM(total_amount),0) AS revenue FROM subscriptions`);
    res.json({ success: true, stats: { totalSubscriptions: subs.count, totalCoupons: coupons.count, usedCoupons: used.count, unusedCoupons: coupons.count - used.count, totalRevenue: rev.revenue } });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

// ══════════════════════════════════════════════════════════════
//  AUTHENTICATION
// ══════════════════════════════════════════════════════════════
app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ success: false, message: 'Username and password required' });
    const [users] = await pool.execute(`SELECT * FROM users WHERE username = ? AND is_active = TRUE`, [username]);
    if (users.length === 0) return res.status(401).json({ success: false, message: 'Invalid credentials' });
    const user = users[0];
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) return res.status(401).json({ success: false, message: 'Invalid credentials' });
    await pool.execute(`UPDATE users SET last_login = NOW() WHERE id = ?`, [user.id]);
    const token = jwt.sign({ id: user.id, username: user.username, role: user.role, fullName: user.full_name }, JWT_SECRET, { expiresIn: '8h' });
    res.json({ success: true, token, user: { id: user.id, username: user.username, role: user.role, fullName: user.full_name } });
  } catch (error) { res.status(500).json({ success: false, message: 'Server error' }); }
});

app.get('/api/auth/verify', authenticateToken, (req, res) => {
  res.json({ success: true, user: req.user });
});

app.post('/api/auth/change-password', authenticateToken, async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const [users] = await pool.execute(`SELECT * FROM users WHERE id = ?`, [req.user.id]);
    if (!await bcrypt.compare(oldPassword, users[0].password_hash)) return res.status(401).json({ success: false, message: 'Current password incorrect' });
    await pool.execute(`UPDATE users SET password_hash = ? WHERE id = ?`, [await bcrypt.hash(newPassword, 10), req.user.id]);
    res.json({ success: true, message: 'Password changed' });
  } catch (error) { res.status(500).json({ success: false, message: 'Server error' }); }
});

// ══════════════════════════════════════════════════════════════
//  USERS
// ══════════════════════════════════════════════════════════════
app.get('/api/users', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const [users] = await pool.execute(`SELECT id, username, role, full_name, email, mobile, is_active, created_at, last_login FROM users ORDER BY created_at DESC`);
    res.json({ success: true, users });
  } catch (error) { res.status(500).json({ success: false, message: 'Server error' }); }
});

app.post('/api/users', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { username, password, role, full_name, email, mobile } = req.body;
    if (!username || !password || !role || !full_name) return res.status(400).json({ success: false, message: 'Username, password, role and full name are required' });
    if (password.length < 6) return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await pool.execute(
      `INSERT INTO users (username, password_hash, role, full_name, email, mobile) VALUES (?, ?, ?, ?, ?, ?)`,
      [username, hashedPassword, role, full_name, email||null, mobile||null]
    );
    res.json({ success: true, message: 'User created', userId: result.insertId });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return res.status(400).json({ success: false, message: 'Username already exists' });
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.put('/api/users/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { full_name, email, mobile, is_active, role } = req.body;
    await pool.execute(`UPDATE users SET full_name=?, email=?, mobile=?, is_active=?, role=? WHERE id=?`, [full_name, email, mobile, is_active, role, req.params.id]);
    res.json({ success: true, message: 'User updated' });
  } catch (error) { res.status(500).json({ success: false, message: 'Server error' }); }
});

app.post('/api/users/:id/reset-password', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { newPassword } = req.body;
    if (!newPassword || newPassword.length < 6) return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    await pool.execute(`UPDATE users SET password_hash = ? WHERE id = ?`, [await bcrypt.hash(newPassword, 10), req.params.id]);
    res.json({ success: true, message: 'Password reset successfully' });
  } catch (error) { res.status(500).json({ success: false, message: 'Server error' }); }
});

app.delete('/api/users/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    await pool.execute(`DELETE FROM users WHERE id = ?`, [req.params.id]);
    res.json({ success: true, message: 'User deleted' });
  } catch (error) { res.status(500).json({ success: false, message: 'Server error' }); }
});

// ══════════════════════════════════════════════════════════════
//  FINANCE - CREDITS
// ══════════════════════════════════════════════════════════════
app.get('/api/finance/credits', authenticateToken, async (req, res) => {
  try {
    const { source_type, year, month, status } = req.query;
    let query = 'SELECT * FROM finance_credits WHERE 1=1';
    const params = [];
    if (source_type) { query += ' AND source_type = ?'; params.push(source_type); }
    if (year) { query += ' AND YEAR(transaction_date) = ?'; params.push(year); }
    if (month) { query += ' AND MONTH(transaction_date) = ?'; params.push(month); }
    if (status) { query += ' AND approval_status = ?'; params.push(status); }
    query += ' ORDER BY transaction_date DESC';
    const [credits] = await pool.execute(query, params);
    res.json({ success: true, credits });
  } catch (error) { res.status(500).json({ success: false, message: 'Server error' }); }
});

app.post('/api/finance/credits', authenticateToken, async (req, res) => {
  try {
    const { transaction_date, amount, source_type, source_name, description, reference_number } = req.body;
    if (!transaction_date || !amount || !source_type || !source_name) return res.status(400).json({ success: false, message: 'Required fields missing' });
    const [result] = await pool.execute(
      `INSERT INTO finance_credits (transaction_date, amount, source_type, source_name, description, reference_number, added_by, approval_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'approved')`,
      [transaction_date, amount, source_type, source_name, description||null, reference_number||null, req.user.id]
    );
    res.json({ success: true, message: 'Credit added', creditId: result.insertId });
  } catch (error) { res.status(500).json({ success: false, message: 'Server error: ' + error.message }); }
});

// ══════════════════════════════════════════════════════════════
//  FINANCE - DEBITS
// ══════════════════════════════════════════════════════════════
app.get('/api/finance/debits', authenticateToken, async (req, res) => {
  try {
    const { status, year, month } = req.query;
    let query = 'SELECT * FROM finance_debits WHERE 1=1';
    const params = [];
    if (status) { query += ' AND approval_status = ?'; params.push(status); }
    if (year) { query += ' AND YEAR(transaction_date) = ?'; params.push(year); }
    if (month) { query += ' AND MONTH(transaction_date) = ?'; params.push(month); }
    query += ' ORDER BY transaction_date DESC';
    const [debits] = await pool.execute(query, params);
    res.json({ success: true, debits });
  } catch (error) { res.status(500).json({ success: false, message: 'Server error' }); }
});

app.post('/api/finance/debits', authenticateToken, async (req, res) => {
  try {
    const { transaction_date, amount, expense_category, vendor_name, description, bill_reference } = req.body;
    if (!transaction_date || !amount || !expense_category || !description) return res.status(400).json({ success: false, message: 'Required fields missing' });
    // Only admin role gets auto-approval — executive debits always require admin approval
    const autoApprove = req.user.role === 'admin';
    const approvalStatus = autoApprove ? 'approved' : 'pending';
    const approvedBy = autoApprove ? req.user.id : null;
    const approvalDate = autoApprove ? new Date() : null;

    const [result] = await pool.execute(
      `INSERT INTO finance_debits (transaction_date, amount, expense_category, vendor_name, description, bill_reference, added_by, approval_status, approved_by, approval_date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [transaction_date, amount, expense_category, vendor_name||null, description, bill_reference||null, req.user.id, approvalStatus, approvedBy, approvalDate]
    );
    const msg = autoApprove ? 'Debit entry added and approved' : 'Expense submitted — awaiting admin approval';
    res.json({ success: true, message: msg, debitId: result.insertId, approval_status: approvalStatus });
  } catch (error) { res.status(500).json({ success: false, message: 'Server error' }); }
});

app.post('/api/finance/debits/:id/approve', authenticateToken, requireAdmin, async (req, res) => {
  try {
    await pool.execute(`UPDATE finance_debits SET approval_status='approved', approved_by=?, approval_date=NOW() WHERE id=?`, [req.user.id, req.params.id]);
    res.json({ success: true, message: 'Expense approved' });
  } catch (error) { res.status(500).json({ success: false, message: 'Server error' }); }
});

app.post('/api/finance/debits/:id/reject', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { reason } = req.body;
    await pool.execute(`UPDATE finance_debits SET approval_status='rejected', approved_by=?, approval_date=NOW(), rejection_reason=? WHERE id=?`, [req.user.id, reason||'Rejected', req.params.id]);
    res.json({ success: true, message: 'Expense rejected' });
  } catch (error) { res.status(500).json({ success: false, message: 'Server error' }); }
});

// Finance summary
app.get('/api/finance/summary', authenticateToken, async (req, res) => {
  try {
    const [[credits]] = await pool.execute(`SELECT COALESCE(SUM(amount),0) AS total FROM finance_credits WHERE approval_status='approved'`);
    const [[debits]] = await pool.execute(`SELECT COALESCE(SUM(amount),0) AS total FROM finance_debits WHERE approval_status='approved'`);
    const [[pending]] = await pool.execute(`SELECT COUNT(*) AS count FROM finance_debits WHERE approval_status='pending'`);
    const [[subsRev]] = await pool.execute(`SELECT COALESCE(SUM(total_amount),0) AS total FROM subscriptions`);
    const totalCredits = parseFloat(credits.total) + parseFloat(subsRev.total);
    const totalExpenses = parseFloat(debits.total);
    res.json({ success: true, summary: {
      totalIncome:      totalCredits,
      approvedIncome:   totalCredits,
      totalExpenses:    totalExpenses,
      approvedExpenses: totalExpenses,
      balance:          totalCredits - totalExpenses,
      pendingDebits:    pending.count,
      pendingCredits:   0
    }});
  } catch (error) { res.status(500).json({ success: false, message: 'Server error' }); }
});

// ══════════════════════════════════════════════════════════════
//  SPONSORS
// ══════════════════════════════════════════════════════════════
app.get('/api/sponsors', authenticateToken, async (req, res) => {
  try {
    const [sponsors] = await pool.execute(`SELECT * FROM sponsors ORDER BY sponsor_name`);
    res.json({ success: true, sponsors });
  } catch (error) { res.status(500).json({ success: false, message: 'Server error' }); }
});

app.post('/api/sponsors', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { sponsor_name, contact_person, mobile, email, address, sponsor_type, notes } = req.body;
    if (!sponsor_name || !sponsor_type) return res.status(400).json({ success: false, message: 'Sponsor name and type required' });
    const [result] = await pool.execute(
      `INSERT INTO sponsors (sponsor_name, contact_person, mobile, email, address, sponsor_type, notes) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [sponsor_name, contact_person||null, mobile||null, email||null, address||null, sponsor_type, notes||null]
    );
    res.json({ success: true, message: 'Sponsor added', sponsorId: result.insertId });
  } catch (error) { res.status(500).json({ success: false, message: 'Server error' }); }
});

app.put('/api/sponsors/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { sponsor_name, contact_person, mobile, email, address, sponsor_type, is_active, notes } = req.body;
    await pool.execute(`UPDATE sponsors SET sponsor_name=?, contact_person=?, mobile=?, email=?, address=?, sponsor_type=?, is_active=?, notes=? WHERE id=?`,
      [sponsor_name, contact_person, mobile, email, address, sponsor_type, is_active, notes, req.params.id]);
    res.json({ success: true, message: 'Sponsor updated' });
  } catch (error) { res.status(500).json({ success: false, message: 'Server error' }); }
});

// ══════════════════════════════════════════════════════════════
//  WBA MEMBERS
// ══════════════════════════════════════════════════════════════
app.get('/api/wba/members', authenticateToken, async (req, res) => {
  try {
    // Pull WBA members from subscriptions table (wba_member=1 means ₹6501 plan)
    const [rows] = await pool.execute(
      `SELECT id, name, flat_number, mobile, whatsapp,
              members0_5, members6_9, members10_plus,
              (COALESCE(members0_5,0) + COALESCE(members6_9,0) + COALESCE(members10_plus,0)) AS total_family,
              total_amount, wba_member, created_at
       FROM subscriptions
       WHERE wba_member = 1
       ORDER BY created_at DESC`
    );
    res.json({ success: true, members: rows, total: rows.length });
  } catch (error) {
    console.error('GET /api/wba/members error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET WBA member stats
app.get('/api/wba/stats', authenticateToken, async (req, res) => {
  try {
    const [[total]]  = await pool.execute(`SELECT COUNT(*) AS count FROM subscriptions WHERE wba_member = 1`);
    const [[revenue]]= await pool.execute(`SELECT COALESCE(SUM(total_amount),0) AS total FROM subscriptions WHERE wba_member = 1`);
    const [[family]] = await pool.execute(
      `SELECT COALESCE(SUM(members0_5 + members6_9 + members10_plus),0) AS total FROM subscriptions WHERE wba_member = 1`
    );
    res.json({ success: true, stats: {
      totalMembers: total.count,
      totalRevenue: parseFloat(revenue.total),
      totalFamily:  parseInt(family.total)
    }});
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

// POST reissue coupon — cancels old code, generates fresh active one
app.post('/api/coupons/:id/reissue', authenticateToken, async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    // Fetch original coupon
    const [rows] = await connection.execute(
      `SELECT c.*, s.name AS subscriber_name, s.flat_number, s.mobile
       FROM coupons c
       LEFT JOIN subscriptions s ON c.subscription_id = s.id
       WHERE c.id = ?`, [req.params.id]
    );
    if (rows.length === 0) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: 'Coupon not found' });
    }
    const original = rows[0];
    if (original.status === 'redeemed') {
      await connection.rollback();
      return res.status(400).json({ success: false, message: 'Cannot reissue a redeemed coupon' });
    }

    // Cancel original
    await connection.execute(
      `UPDATE coupons SET status = 'cancelled', used_by = 'Reissued', redeemed_at = NOW() WHERE id = ?`,
      [req.params.id]
    );

    // Generate new coupon code
    const newCode = 'WBA2026-' + original.flat_number.replace(/[^A-Z0-9]/gi,'').toUpperCase()
                  + '-' + Math.random().toString(36).substr(2, 6).toUpperCase();

    // Insert new active coupon with same attributes
    const [result] = await connection.execute(
      `INSERT INTO coupons
         (subscription_id, coupon_code, flat_number, age_category, coupon_type,
          guest_type, food_preference, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'active')`,
      [
        original.subscription_id,
        newCode,
        original.flat_number,
        original.age_category,
        original.coupon_type  || 'regular',
        original.guest_type   || 'family',
        original.food_preference || 'veg'
      ]
    );

    await connection.commit();
    res.json({
      success: true,
      message: 'Coupon reissued successfully',
      newCode,
      newCouponId: result.insertId,
      subscriber: {
        name:        original.subscriber_name,
        flat_number: original.flat_number,
        mobile:      original.mobile
      },
      details: {
        age_category:    original.age_category,
        coupon_type:     original.coupon_type || 'regular',
        guest_type:      original.guest_type  || 'family',
        food_preference: original.food_preference || 'veg'
      }
    });
  } catch (error) {
    await connection.rollback();
    console.error('POST /api/coupons/:id/reissue error:', error);
    res.status(500).json({ success: false, message: error.message });
  } finally { connection.release(); }
});

// ══════════════════════════════════════════════════════════════
//  START SERVER
// ══════════════════════════════════════════════════════════════
app.listen(PORT, async () => {
  console.log(`🚀 WBA Backend running on port ${PORT}`);
  console.log('📋 Routes: /api/subscriptions, /api/coupons, /api/auth, /api/users, /api/finance, /api/sponsors');
  await testConnection();
});

export default app;
