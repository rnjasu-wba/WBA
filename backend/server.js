import express from 'express';
import mysql from 'mysql2/promise';
import cors from 'cors';
import bodyParser from 'body-parser';

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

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

// Test database connection
async function testConnection() {
  try {
    const connection = await pool.getConnection();
    console.log('✅ Connected to MySQL database');
    connection.release();
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
  }
}

// API Endpoints

// 1. Create new subscription with coupons
app.post('/api/subscriptions', async (req, res) => {
  const connection = await pool.getConnection();
  
  try {
    await connection.beginTransaction();
    
    const {
      name,
      flatNumber,
      mobile,
      whatsapp,
      members0_5,
      members6_9,
      members10Plus,
      subscription,
      coupons,
      foodPreferences
    } = req.body;
    
    const isWBAMember = subscription === '6501';
    
    // Insert subscription
    const [subscriptionResult] = await connection.execute(
      `INSERT INTO subscriptions 
       (name, flat_number, mobile, whatsapp, members_0_5, members_6_9, members_10_plus, subscription_amount, is_wba_member) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, flatNumber, mobile, whatsapp, members0_5, members6_9, members10Plus, subscription, isWBAMember]
    );
    
    const subscriptionId = subscriptionResult.insertId;
    
    // If WBA member (₹6,501 plan), store in WBA members table
    if (isWBAMember) {
      const currentYear = new Date().getFullYear();
      const totalFamilyMembers = parseInt(members0_5 || 0) + parseInt(members6_9 || 0) + parseInt(members10Plus || 0);
      const membershipEndDate = new Date();
      membershipEndDate.setFullYear(membershipEndDate.getFullYear() + 1); // 1 year membership
      
      const [wbaMemberResult] = await connection.execute(
        `INSERT INTO wba_members 
         (subscription_id, member_name, flat_number, mobile, whatsapp, total_family_members, 
          total_coupons, membership_year, membership_end_date) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [subscriptionId, name, flatNumber, mobile, whatsapp, totalFamilyMembers, 
         coupons.length, currentYear, membershipEndDate]
      );
      
      const wbaMemberId = wbaMemberResult.insertId;
      
      // Store family details with food preferences
      if (foodPreferences) {
        if (members0_5 > 0 && foodPreferences.familyFood0_5) {
          await connection.execute(
            `INSERT INTO wba_member_family 
             (wba_member_id, age_category, member_count, food_preferences) 
             VALUES (?, ?, ?, ?)`,
            [wbaMemberId, '0-5 years', members0_5, JSON.stringify(foodPreferences.familyFood0_5)]
          );
        }
        
        if (members6_9 > 0 && foodPreferences.familyFood6_9) {
          await connection.execute(
            `INSERT INTO wba_member_family 
             (wba_member_id, age_category, member_count, food_preferences) 
             VALUES (?, ?, ?, ?)`,
            [wbaMemberId, '6-9 years', members6_9, JSON.stringify(foodPreferences.familyFood6_9)]
          );
        }
        
        if (members10Plus > 0 && foodPreferences.familyFood10Plus) {
          await connection.execute(
            `INSERT INTO wba_member_family 
             (wba_member_id, age_category, member_count, food_preferences) 
             VALUES (?, ?, ?, ?)`,
            [wbaMemberId, '10+ years', members10Plus, JSON.stringify(foodPreferences.familyFood10Plus)]
          );
        }
      }
    }
    
    // Insert coupons with food preferences
    for (const coupon of coupons) {
      await connection.execute(
        `INSERT INTO coupons 
         (subscription_id, coupon_code, flat_number, age_category, guest_type, food_preference, is_complimentary) 
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          subscriptionId, 
          coupon.code, 
          flatNumber, 
          coupon.ageCategory, 
          coupon.guestType || 'family',
          coupon.foodPreference || 'veg',
          coupon.isComplimentary || false
        ]
      );
    }
    
    await connection.commit();
    
    res.json({
      success: true,
      subscriptionId,
      isWBAMember,
      message: isWBAMember 
        ? 'WBA Membership and coupons created successfully' 
        : 'Subscription and coupons created successfully'
    });
    
  } catch (error) {
    await connection.rollback();
    console.error('Error creating subscription:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating subscription',
      error: error.message
    });
  } finally {
    connection.release();
  }
});

// 2. Validate coupon (scan and check)
app.post('/api/coupons/validate', async (req, res) => {
  try {
    const { couponCode } = req.body;
    
    if (!couponCode) {
      return res.status(400).json({
        success: false,
        message: 'Coupon code is required'
      });
    }
    
    const [rows] = await pool.execute(
      `SELECT * FROM coupon_details WHERE coupon_code = ?`,
      [couponCode]
    );
    
    if (rows.length === 0) {
      return res.json({
        success: false,
        valid: false,
        message: 'Invalid coupon code'
      });
    }
    
    const coupon = rows[0];
    
    if (coupon.is_used) {
      return res.json({
        success: true,
        valid: false,
        message: 'Coupon already used',
        usedAt: coupon.used_at,
        usedBy: coupon.used_by,
        coupon
      });
    }
    
    res.json({
      success: true,
      valid: true,
      message: 'Valid coupon',
      coupon
    });
    
  } catch (error) {
    console.error('Error validating coupon:', error);
    res.status(500).json({
      success: false,
      message: 'Error validating coupon',
      error: error.message
    });
  }
});

// 3. Redeem coupon (mark as used)
app.post('/api/coupons/redeem', async (req, res) => {
  const connection = await pool.getConnection();
  
  try {
    await connection.beginTransaction();
    
    const { couponCode, usedBy, notes } = req.body;
    
    if (!couponCode) {
      return res.status(400).json({
        success: false,
        message: 'Coupon code is required'
      });
    }
    
    // Check if coupon exists and is not used
    const [couponRows] = await connection.execute(
      `SELECT id, is_used FROM coupons WHERE coupon_code = ?`,
      [couponCode]
    );
    
    if (couponRows.length === 0) {
      await connection.rollback();
      return res.json({
        success: false,
        message: 'Invalid coupon code'
      });
    }
    
    const coupon = couponRows[0];
    
    if (coupon.is_used) {
      await connection.rollback();
      return res.json({
        success: false,
        message: 'Coupon already redeemed'
      });
    }
    
    // Mark coupon as used
    await connection.execute(
      `UPDATE coupons SET is_used = TRUE, used_at = NOW(), used_by = ? WHERE id = ?`,
      [usedBy || 'Unknown', coupon.id]
    );
    
    // Log the usage
    await connection.execute(
      `INSERT INTO coupon_usage_log (coupon_id, coupon_code, action, action_by, notes) 
       VALUES (?, ?, 'REDEEMED', ?, ?)`,
      [coupon.id, couponCode, usedBy || 'Unknown', notes || null]
    );
    
    await connection.commit();
    
    res.json({
      success: true,
      message: 'Coupon redeemed successfully'
    });
    
  } catch (error) {
    await connection.rollback();
    console.error('Error redeeming coupon:', error);
    res.status(500).json({
      success: false,
      message: 'Error redeeming coupon',
      error: error.message
    });
  } finally {
    connection.release();
  }
});

// 4. Get all coupons for a flat
app.get('/api/coupons/flat/:flatNumber', async (req, res) => {
  try {
    const { flatNumber } = req.params;
    
    const [rows] = await pool.execute(
      `SELECT * FROM coupon_details WHERE flat_number = ? ORDER BY coupon_created_at DESC`,
      [flatNumber]
    );
    
    res.json({
      success: true,
      coupons: rows
    });
    
  } catch (error) {
    console.error('Error fetching coupons:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching coupons',
      error: error.message
    });
  }
});

// 5. Get usage statistics
app.get('/api/stats', async (req, res) => {
  try {
    const [totalSubs] = await pool.execute(
      `SELECT COUNT(*) as count FROM subscriptions`
    );
    
    const [totalCoupons] = await pool.execute(
      `SELECT COUNT(*) as count FROM coupons`
    );
    
    const [usedCoupons] = await pool.execute(
      `SELECT COUNT(*) as count FROM coupons WHERE is_used = TRUE`
    );
    
    const [revenueData] = await pool.execute(
      `SELECT SUM(subscription_amount) as revenue FROM subscriptions`
    );
    
    const [complimentary] = await pool.execute(
      `SELECT COUNT(*) as count FROM coupons WHERE is_complimentary = TRUE`
    );
    
    res.json({
      success: true,
      stats: {
        totalSubscriptions: totalSubs[0].count,
        totalCoupons: totalCoupons[0].count,
        usedCoupons: usedCoupons[0].count,
        unusedCoupons: totalCoupons[0].count - usedCoupons[0].count,
        complimentaryCoupons: complimentary[0].count,
        totalRevenue: revenueData[0].revenue || 0
      }
    });
    
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching statistics',
      error: error.message
    });
  }
});

// 6. Get recent activity
app.get('/api/activity/recent', async (req, res) => {
  try {
    const limit = req.query.limit || 20;
    
    const [rows] = await pool.execute(
      `SELECT * FROM coupon_usage_log ORDER BY action_at DESC LIMIT ?`,
      [parseInt(limit)]
    );
    
    res.json({
      success: true,
      activity: rows
    });
    
  } catch (error) {
    console.error('Error fetching activity:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching activity',
      error: error.message
    });
  }
});

// 7. Search coupons
app.get('/api/coupons/search', async (req, res) => {
  try {
    const { query, status } = req.query;
    
    let sql = 'SELECT * FROM coupon_details WHERE 1=1';
    const params = [];
    
    if (query) {
      sql += ' AND (coupon_code LIKE ? OR flat_number LIKE ? OR subscriber_name LIKE ?)';
      const searchPattern = `%${query}%`;
      params.push(searchPattern, searchPattern, searchPattern);
    }
    
    if (status === 'used') {
      sql += ' AND is_used = TRUE';
    } else if (status === 'unused') {
      sql += ' AND is_used = FALSE';
    }
    
    sql += ' ORDER BY coupon_created_at DESC LIMIT 100';
    
    const [rows] = await pool.execute(sql, params);
    
    res.json({
      success: true,
      coupons: rows
    });
    
  } catch (error) {
    console.error('Error searching coupons:', error);
    res.status(500).json({
      success: false,
      message: 'Error searching coupons',
      error: error.message
    });
  }
});

// Reissue a coupon (for lost/damaged coupons)
app.post('/api/coupons/reissue', async (req, res) => {
  try {
    const { originalCode, reason, reissuedBy } = req.body;
    
    if (!originalCode) {
      return res.status(400).json({ success: false, message: 'Original coupon code required' });
    }
    
    // Get original coupon details
    const [originalCoupons] = await pool.query(
      'SELECT * FROM coupons WHERE code = ?',
      [originalCode]
    );
    
    if (originalCoupons.length === 0) {
      return res.status(404).json({ success: false, message: 'Original coupon not found' });
    }
    
    const original = originalCoupons[0];
    
    // Generate new coupon code
    const newCode = 'WBA' + Date.now() + Math.random().toString(36).substring(2, 6).toUpperCase();
    
    // Create new coupon with same details
    await pool.query(
      `INSERT INTO coupons 
       (code, subscription_id, age_category, guest_type, food_preference, note) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        newCode,
        original.subscription_id,
        original.age_category,
        original.guest_type,
        original.food_preference,
        `Reissued: ${reason || 'Lost/Damaged'} - Original: ${originalCode}`
      ]
    );
    
    // Mark original as reissued
    await pool.query(
      'UPDATE coupons SET note = CONCAT(IFNULL(note, ""), " [REISSUED]") WHERE code = ?',
      [originalCode]
    );
    
    // Log the reissue activity
    await pool.query(
      `INSERT INTO coupon_usage_log (coupon_id, action, notes, created_by) 
       SELECT id, 'reissued', ?, ? FROM coupons WHERE code = ?`,
      [`Original: ${originalCode}. Reason: ${reason || 'Not specified'}`, reissuedBy || 'System', newCode]
    );
    
    // Get the new coupon with full details
    const [newCouponDetails] = await pool.query(
      'SELECT * FROM coupon_details WHERE coupon_code = ?',
      [newCode]
    );
    
    res.json({
      success: true,
      message: 'Coupon reissued successfully',
      originalCode,
      newCoupon: newCouponDetails[0]
    });
  } catch (error) {
    console.error('Error reissuing coupon:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// 8. Get all WBA members
app.get('/api/wba/members', async (req, res) => {
  try {
    const { year, active } = req.query;
    
    let sql = 'SELECT * FROM wba_member_details WHERE 1=1';
    const params = [];
    
    if (year) {
      sql += ' AND membership_year = ?';
      params.push(parseInt(year));
    }
    
    if (active !== undefined) {
      sql += ' AND is_active = ?';
      params.push(active === 'true');
    }
    
    sql += ' ORDER BY membership_start_date DESC';
    
    const [rows] = await pool.execute(sql, params);
    
    res.json({
      success: true,
      members: rows,
      count: rows.length
    });
    
  } catch (error) {
    console.error('Error fetching WBA members:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching WBA members',
      error: error.message
    });
  }
});

// 9. Get WBA member by ID
app.get('/api/wba/members/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const [memberRows] = await pool.execute(
      'SELECT * FROM wba_member_details WHERE wba_member_id = ?',
      [id]
    );
    
    if (memberRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'WBA member not found'
      });
    }
    
    // Get family details
    const [familyRows] = await pool.execute(
      'SELECT * FROM wba_member_family WHERE wba_member_id = ?',
      [id]
    );
    
    // Parse food preferences JSON
    const familyDetails = familyRows.map(row => ({
      ...row,
      food_preferences: JSON.parse(row.food_preferences || '[]')
    }));
    
    res.json({
      success: true,
      member: memberRows[0],
      familyDetails
    });
    
  } catch (error) {
    console.error('Error fetching WBA member:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching WBA member',
      error: error.message
    });
  }
});

// 10. Get WBA member by flat number
app.get('/api/wba/members/flat/:flatNumber', async (req, res) => {
  try {
    const { flatNumber } = req.params;
    const { year } = req.query;
    
    let sql = 'SELECT * FROM wba_member_details WHERE flat_number = ?';
    const params = [flatNumber];
    
    if (year) {
      sql += ' AND membership_year = ?';
      params.push(parseInt(year));
    }
    
    sql += ' ORDER BY membership_start_date DESC';
    
    const [rows] = await pool.execute(sql, params);
    
    res.json({
      success: true,
      members: rows
    });
    
  } catch (error) {
    console.error('Error fetching WBA members by flat:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching WBA members by flat',
      error: error.message
    });
  }
});

// 11. Update WBA member status
app.put('/api/wba/members/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;
    
    await pool.execute(
      'UPDATE wba_members SET is_active = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [isActive, id]
    );
    
    res.json({
      success: true,
      message: 'WBA member status updated successfully'
    });
    
  } catch (error) {
    console.error('Error updating WBA member status:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating WBA member status',
      error: error.message
    });
  }
});

// 12. Get WBA statistics
app.get('/api/wba/stats', async (req, res) => {
  try {
    const { year } = req.query;
    const currentYear = year || new Date().getFullYear();
    
    // Total active members
    const [totalMembers] = await pool.execute(
      'SELECT COUNT(*) as count FROM wba_members WHERE membership_year = ? AND is_active = TRUE',
      [currentYear]
    );
    
    // Total family members
    const [totalFamily] = await pool.execute(
      'SELECT SUM(total_family_members) as count FROM wba_members WHERE membership_year = ? AND is_active = TRUE',
      [currentYear]
    );
    
    // Total revenue from WBA memberships
    const [totalRevenue] = await pool.execute(
      `SELECT SUM(s.subscription_amount) as revenue 
       FROM wba_members w 
       INNER JOIN subscriptions s ON w.subscription_id = s.id 
       WHERE w.membership_year = ?`,
      [currentYear]
    );
    
    // Food preferences summary
    const [foodStats] = await pool.execute(
      `SELECT 
        SUM(JSON_LENGTH(food_preferences)) as total_members,
        SUM(JSON_LENGTH(JSON_SEARCH(food_preferences, 'one', 'veg'))) as veg_count
       FROM wba_member_family f
       INNER JOIN wba_members w ON f.wba_member_id = w.id
       WHERE w.membership_year = ? AND w.is_active = TRUE`,
      [currentYear]
    );
    
    res.json({
      success: true,
      stats: {
        year: currentYear,
        totalMembers: totalMembers[0].count,
        totalFamilyMembers: totalFamily[0].count || 0,
        totalRevenue: totalRevenue[0].revenue || 0,
        vegetarianCount: foodStats[0].veg_count || 0,
        nonVegetarianCount: (foodStats[0].total_members || 0) - (foodStats[0].veg_count || 0)
      }
    });
    
  } catch (error) {
    console.error('Error fetching WBA stats:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching WBA statistics',
      error: error.message
    });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date() });
});

export default app;

// ==================== AUTHENTICATION & FINANCE SYSTEM ====================
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const JWT_SECRET = process.env.JWT_SECRET || 'wba-secret-key-change-in-production';

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const uploadDir = path.join(__dirname, '../uploads/bills', String(year), month);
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
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: function (req, file, cb) {
    const allowedTypes = /jpeg|jpg|png|pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only PDF and image files are allowed!'));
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

const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Admin access required' });
  }
  next();
};

// AUTH ROUTES
app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ success: false, message: 'Username and password required' });
    }
    const [users] = await pool.query('SELECT * FROM users WHERE username = ? AND is_active = TRUE', [username]);
    if (users.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    const user = users[0];
    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    await pool.query('UPDATE users SET last_login = NOW() WHERE id = ?', [user.id]);
    const token = jwt.sign({ id: user.id, username: user.username, role: user.role, fullName: user.full_name }, JWT_SECRET, { expiresIn: '8h' });
    res.json({
      success: true,
      token,
      user: { id: user.id, username: user.username, role: user.role, fullName: user.full_name, email: user.email }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.post('/api/auth/change-password', authenticateToken, async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    if (!oldPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Old and new passwords required' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'New password must be at least 6 characters' });
    }
    const [users] = await pool.query('SELECT * FROM users WHERE id = ?', [req.user.id]);
    if (users.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    const user = users[0];
    const validPassword = await bcrypt.compare(oldPassword, user.password_hash);
    if (!validPassword) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect' });
    }
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [hashedPassword, req.user.id]);
    res.json({ success: true, message: 'Password changed successfully' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.get('/api/auth/verify', authenticateToken, (req, res) => {
  res.json({ success: true, user: { id: req.user.id, username: req.user.username, role: req.user.role, fullName: req.user.fullName }});
});

// FINANCE CREDITS
app.get('/api/finance/credits', authenticateToken, async (req, res) => {
  try {
    const { source_type, year, month, status } = req.query;
    let query = 'SELECT * FROM finance_credits_detail WHERE 1=1';
    const params = [];
    if (source_type) { query += ' AND source_type = ?'; params.push(source_type); }
    if (year) { query += ' AND YEAR(transaction_date) = ?'; params.push(year); }
    if (month) { query += ' AND MONTH(transaction_date) = ?'; params.push(month); }
    if (status) { query += ' AND approval_status = ?'; params.push(status); }
    query += ' ORDER BY transaction_date DESC, created_at DESC';
    const [credits] = await pool.query(query, params);
    res.json({ success: true, credits });
  } catch (error) {
    console.error('Error fetching credits:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.post('/api/finance/credits', authenticateToken, async (req, res) => {
  try {
    const { transaction_date, amount, source_type, source_name, description, reference_number, subscription_id } = req.body;
    if (!transaction_date || !amount || !source_type || !source_name) {
      return res.status(400).json({ success: false, message: 'Transaction date, amount, source type, and source name are required' });
    }
    const [result] = await pool.query(
      `INSERT INTO finance_credits (transaction_date, amount, source_type, source_name, description, reference_number, subscription_id, added_by, approval_status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'approved')`,
      [transaction_date, amount, source_type, source_name, description, reference_number, subscription_id, req.user.id]
    );
    res.json({ success: true, message: 'Credit entry added successfully', creditId: result.insertId });
  } catch (error) {
    console.error('Error adding credit:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// FINANCE DEBITS
app.get('/api/finance/debits', authenticateToken, async (req, res) => {
  try {
    const { category, year, month, status } = req.query;
    let query = 'SELECT * FROM finance_debits_detail WHERE 1=1';
    const params = [];
    if (req.user.role === 'executive') { query += ' AND added_by = ?'; params.push(req.user.id); }
    if (category) { query += ' AND expense_category = ?'; params.push(category); }
    if (year) { query += ' AND YEAR(transaction_date) = ?'; params.push(year); }
    if (month) { query += ' AND MONTH(transaction_date) = ?'; params.push(month); }
    if (status) { query += ' AND approval_status = ?'; params.push(status); }
    query += ' ORDER BY transaction_date DESC, created_at DESC';
    const [debits] = await pool.query(query, params);
    res.json({ success: true, debits });
  } catch (error) {
    console.error('Error fetching debits:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.post('/api/finance/debits', authenticateToken, async (req, res) => {
  try {
    const { transaction_date, amount, expense_category, vendor_name, description, bill_reference, notes } = req.body;
    if (!transaction_date || !amount || !expense_category || !description) {
      return res.status(400).json({ success: false, message: 'Transaction date, amount, category, and description are required' });
    }
    const [result] = await pool.query(
      `INSERT INTO finance_debits (transaction_date, amount, expense_category, vendor_name, description, bill_reference, added_by, approval_status, notes) VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', ?)`,
      [transaction_date, amount, expense_category, vendor_name, description, bill_reference, req.user.id, notes]
    );
    res.json({ success: true, message: 'Expense entry added successfully. Pending admin approval.', debitId: result.insertId });
  } catch (error) {
    console.error('Error adding debit:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.post('/api/finance/debits/:id/upload-bill', authenticateToken, upload.single('bill'), async (req, res) => {
  try {
    const debitId = req.params.id;
    if (!req.file) { return res.status(400).json({ success: false, message: 'No file uploaded' }); }
    const [debits] = await pool.query('SELECT * FROM finance_debits WHERE id = ?', [debitId]);
    if (debits.length === 0) { return res.status(404).json({ success: false, message: 'Debit entry not found' }); }
    const debit = debits[0];
    if (req.user.role !== 'admin' && debit.added_by !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Permission denied' });
    }
    const relativePath = req.file.path.split('/uploads/')[1];
    await pool.query('UPDATE finance_debits SET bill_document_path = ? WHERE id = ?', [relativePath, debitId]);
    res.json({ success: true, message: 'Bill uploaded successfully', filePath: relativePath, fileName: req.file.filename });
  } catch (error) {
    console.error('Error uploading bill:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.get('/api/finance/debits/:id/bill', authenticateToken, async (req, res) => {
  try {
    const debitId = req.params.id;
    const [debits] = await pool.query('SELECT bill_document_path FROM finance_debits WHERE id = ?', [debitId]);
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

app.post('/api/finance/debits/:id/approve', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const debitId = req.params.id;
    const { notes } = req.body;
    await pool.query(`UPDATE finance_debits SET approval_status = 'approved', approved_by = ?, approval_date = NOW(), notes = ? WHERE id = ?`, [req.user.id, notes, debitId]);
    res.json({ success: true, message: 'Expense approved successfully' });
  } catch (error) {
    console.error('Error approving debit:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.post('/api/finance/debits/:id/reject', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const debitId = req.params.id;
    const { reason } = req.body;
    if (!reason) { return res.status(400).json({ success: false, message: 'Rejection reason is required' }); }
    await pool.query(`UPDATE finance_debits SET approval_status = 'rejected', approved_by = ?, approval_date = NOW(), rejection_reason = ? WHERE id = ?`, [req.user.id, reason, debitId]);
    res.json({ success: true, message: 'Expense rejected' });
  } catch (error) {
    console.error('Error rejecting debit:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// REPORTS
app.get('/api/finance/summary', authenticateToken, async (req, res) => {
  try {
    const [summary] = await pool.query('SELECT * FROM finance_summary');
    res.json({ success: true, summary: summary[0] });
  } catch (error) {
    console.error('Error fetching financial summary:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.get('/api/finance/report', authenticateToken, async (req, res) => {
  try {
    const { startDate, endDate, groupBy } = req.query;
    let dateFilter = '';
    const params = [];
    if (startDate && endDate) {
      dateFilter = 'WHERE transaction_date BETWEEN ? AND ?';
      params.push(startDate, endDate);
    }
    const [credits] = await pool.query(`SELECT source_type, SUM(amount) as total, COUNT(*) as count FROM finance_credits ${dateFilter} AND approval_status = 'approved' GROUP BY source_type`, params);
    const [debits] = await pool.query(`SELECT expense_category, SUM(amount) as total, COUNT(*) as count FROM finance_debits ${dateFilter} AND approval_status = 'approved' GROUP BY expense_category`, params);
    let monthlyTrend = null;
    if (groupBy === 'month') {
      const [trend] = await pool.query(`SELECT DATE_FORMAT(transaction_date, '%Y-%m') as month, SUM(CASE WHEN approval_status = 'approved' THEN amount ELSE 0 END) as credits, (SELECT SUM(amount) FROM finance_debits WHERE DATE_FORMAT(transaction_date, '%Y-%m') = month AND approval_status = 'approved') as debits FROM finance_credits ${dateFilter} GROUP BY month ORDER BY month`, params);
      monthlyTrend = trend;
    }
    res.json({ success: true, report: { credits, debits, monthlyTrend }});
  } catch (error) {
    console.error('Error generating report:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// SPONSORS
app.get('/api/sponsors', authenticateToken, async (req, res) => {
  try {
    const { active } = req.query;
    let query = 'SELECT * FROM sponsors';
    const params = [];
    if (active !== undefined) { query += ' WHERE is_active = ?'; params.push(active === 'true' ? 1 : 0); }
    query += ' ORDER BY sponsor_name';
    const [sponsors] = await pool.query(query, params);
    res.json({ success: true, sponsors });
  } catch (error) {
    console.error('Error fetching sponsors:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.post('/api/sponsors', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { sponsor_name, contact_person, mobile, email, address, sponsor_type, notes } = req.body;
    if (!sponsor_name || !sponsor_type) {
      return res.status(400).json({ success: false, message: 'Sponsor name and type are required' });
    }
    const [result] = await pool.query(`INSERT INTO sponsors (sponsor_name, contact_person, mobile, email, address, sponsor_type, notes) VALUES (?, ?, ?, ?, ?, ?, ?)`, [sponsor_name, contact_person, mobile, email, address, sponsor_type, notes]);
    res.json({ success: true, message: 'Sponsor added successfully', sponsorId: result.insertId });
  } catch (error) {
    console.error('Error adding sponsor:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.put('/api/sponsors/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const sponsorId = req.params.id;
    const { sponsor_name, contact_person, mobile, email, address, sponsor_type, is_active, notes } = req.body;
    await pool.query(`UPDATE sponsors SET sponsor_name = ?, contact_person = ?, mobile = ?, email = ?, address = ?, sponsor_type = ?, is_active = ?, notes = ? WHERE id = ?`, [sponsor_name, contact_person, mobile, email, address, sponsor_type, is_active, notes, sponsorId]);
    res.json({ success: true, message: 'Sponsor updated successfully' });
  } catch (error) {
    console.error('Error updating sponsor:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// USER MANAGEMENT
app.get('/api/users', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const [users] = await pool.query('SELECT id, username, role, full_name, email, mobile, is_active, created_at, last_login FROM users ORDER BY created_at DESC');
    res.json({ success: true, users });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.post('/api/users', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { username, password, role, full_name, email, mobile } = req.body;
    if (!username || !password || !role || !full_name) {
      return res.status(400).json({ success: false, message: 'Username, password, role, and full name are required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await pool.query(`INSERT INTO users (username, password_hash, role, full_name, email, mobile) VALUES (?, ?, ?, ?, ?, ?)`, [username, hashedPassword, role, full_name, email, mobile]);
    res.json({ success: true, message: 'User created successfully', userId: result.insertId });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ success: false, message: 'Username already exists' });
    }
    console.error('Error creating user:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.put('/api/users/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const userId = req.params.id;
    const { full_name, email, mobile, is_active, role } = req.body;
    await pool.query(`UPDATE users SET full_name = ?, email = ?, mobile = ?, is_active = ?, role = ? WHERE id = ?`, [full_name, email, mobile, is_active, role, userId]);
    res.json({ success: true, message: 'User updated successfully' });
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.post('/api/users/:id/reset-password', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const userId = req.params.id;
    const { newPassword } = req.body;
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    }
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [hashedPassword, userId]);
    res.json({ success: true, message: 'Password reset successfully' });
  } catch (error) {
    console.error('Error resetting password:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});


// Start server
// Import payment and WhatsApp routes
import paymentRoutes from './routes/payment.js';
import whatsappRoutes from './routes/whatsapp.js';
import crypto from 'crypto';

// Mount routes
app.use('/api/payment', paymentRoutes);
app.use('/api/whatsapp', whatsappRoutes);

// Create subscription with payment verification
app.post('/api/subscriptions/with-payment', async (req, res) => {
  const connection = await pool.getConnection();
  
  try {
    await connection.beginTransaction();
    
    const {
      name,
      flatNumber,
      mobile,
      whatsapp,
      members0_5,
      members6_9,
      members10Plus,
      subscription,
      additionalGuests0_5,
      additionalGuests6_9,
      additionalGuests10Plus,
      coupons,
      foodPreferences,
      paymentId,
      orderId,
      signature
    } = req.body;
    
    // Verify payment signature
    const sign = orderId + '|' + paymentId;
    const expectedSign = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || 'test_secret_key')
      .update(sign.toString())
      .digest('hex');
    
    if (signature !== expectedSign) {
      throw new Error('Invalid payment signature');
    }
    
    const isWBAMember = subscription === '6501';
    const totalAmount = parseInt(subscription);
    
    // Insert subscription with payment info
    const [subscriptionResult] = await connection.execute(
      `INSERT INTO subscriptions 
       (name, flat_number, mobile, whatsapp, members_0_5, members_6_9, members_10_plus, 
        subscription_amount, is_wba_member, payment_id, payment_status, total_amount) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, flatNumber, mobile, whatsapp, members0_5, members6_9, members10Plus, 
       subscription, isWBAMember, paymentId, 'completed', totalAmount]
    );
    
    const subscriptionId = subscriptionResult.insertId;
    
    // Generate and insert coupons
    const generatedCoupons = [];
    for (const couponData of coupons) {
      const couponCode = `WBA2026-${subscriptionId}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
      
      await connection.execute(
        `INSERT INTO coupons 
         (subscription_id, coupon_code, age_category, guest_type, food_preference, is_used) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        [subscriptionId, couponCode, couponData.ageCategory, couponData.guestType, 
         couponData.foodPreference, false]
      );
      
      generatedCoupons.push({
        code: couponCode,
        ageCategory: couponData.ageCategory,
        guestType: couponData.guestType,
        foodPreference: couponData.foodPreference
      });
    }
    
    await connection.commit();
    
    res.json({
      success: true,
      message: 'Registration successful with payment',
      subscriptionId,
      coupons: generatedCoupons,
      paymentId
    });
    
  } catch (error) {
    await connection.rollback();
    console.error('Error creating subscription with payment:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to create subscription'
    });
  } finally {
    connection.release();
  }
});

// Create subscription with UPI payment (manual verification)
app.post('/api/subscriptions/with-upi', async (req, res) => {
  const connection = await pool.getConnection();
  
  try {
    await connection.beginTransaction();
    
    const {
      name,
      flatNumber,
      mobile,
      whatsapp,
      members0_5,
      members6_9,
      members10Plus,
      subscription,
      additionalGuests0_5,
      additionalGuests6_9,
      additionalGuests10Plus,
      coupons,
      foodPreferences,
      paymentMethod,
      transactionId,
      upiTransactionRef,
      upiId,
      totalAmount,
      guestCharges,
      extraCharges
    } = req.body;
    
    const isWBAMember = subscription === '6501';
    const amount = totalAmount || parseInt(subscription);
    
    // Insert subscription with UPI payment info (pending verification)
    const [subscriptionResult] = await connection.execute(
      `INSERT INTO subscriptions 
       (name, flat_number, mobile, whatsapp, members_0_5, members_6_9, members_10_plus, 
        subscription_amount, is_wba_member, payment_id, payment_status, payment_method, total_amount) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, flatNumber, mobile, whatsapp, members0_5, members6_9, members10Plus, 
       subscription, isWBAMember, upiTransactionRef, 'pending', 'upi', amount]
    );
    
    const subscriptionId = subscriptionResult.insertId;
    
    // Generate and insert coupons
    const generatedCoupons = [];
    for (const couponData of coupons) {
      const couponCode = `WBA2026-${subscriptionId}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
      
      await connection.execute(
        `INSERT INTO coupons 
         (subscription_id, coupon_code, age_category, guest_type, food_preference, is_used) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        [subscriptionId, couponCode, couponData.ageCategory, couponData.guestType, 
         couponData.foodPreference, false]
      );
      
      generatedCoupons.push({
        code: couponCode,
        ageCategory: couponData.ageCategory,
        guestType: couponData.guestType,
        foodPreference: couponData.foodPreference
      });
    }
    
    await connection.commit();
    
    res.json({
      success: true,
      message: 'Registration submitted successfully. Payment will be verified within 24 hours.',
      subscriptionId,
      coupons: generatedCoupons,
      paymentStatus: 'pending'
    });
    
  } catch (error) {
    await connection.rollback();
    console.error('Error creating subscription with UPI:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to create subscription'
    });
  } finally {
    connection.release();
  }
});

app.listen(PORT, async () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log('📊 Public routes: /api/subscriptions, /api/stats');
  console.log('🔐 Protected routes: /api/finance/*, /api/auth/*');
  await testConnection();
});
