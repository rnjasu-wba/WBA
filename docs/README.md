# Subscription Coupon Management System

A complete subscription management system with coupon generation, validation, and redemption features.

## 🎯 Features

### Subscription Management
- User registration with flat number and contact details
- Age-based member categorization (0-5, 6-9, 10+ years)
- Two subscription plans:
  - **₹2,001**: Max 4 coupons for 5+ years + FREE coupons for 0-5 years
  - **₹6,501**: Coupons for all members
- WhatsApp integration for instant coupon delivery
- QR code generation for each coupon

### Coupon Validation System
- **🎥 Live QR Code Scanning** with PC/mobile camera
- Real-time coupon scanning and validation
- Instant verification of coupon status
- Redemption tracking with validator name
- Prevents duplicate usage
- Manual code entry option

### Analytics Dashboard
- Real-time statistics
- Usage rates and trends
- Activity logs
- Revenue tracking

## 📁 File Structure

```
subscription-system/
├── init-database.sql              # Database schema
├── server.js                     # Backend API server
├── package.json                  # Node.js dependencies
├── subscription-app.jsx          # Frontend subscription form
├── coupon-validator.jsx          # Basic validation interface
├── coupon-validator-with-camera.jsx  # Validation with camera (React)
└── qr-scanner.html              # Standalone QR scanner (HTML)
```

## 🚀 Setup Instructions

### Prerequisites
- MySQL 8.0 or higher
- Node.js 18.0 or higher
- npm or yarn

### Step 1: Database Setup

1. Install MySQL and start the service:
```bash
# Ubuntu/Debian
sudo apt-get install mysql-server
sudo systemctl start mysql

# macOS (with Homebrew)
brew install mysql
brew services start mysql
```

2. Login to MySQL and create database:
```bash
mysql -u root -p
```

3. Run the database initialization script:
```bash
mysql -u root -p < init-database.sql
```

Or from MySQL prompt:
```sql
source /path/to/init-database.sql
```

### Step 2: Backend Setup

1. Install dependencies:
```bash
npm install
```

2. Configure database credentials:
Edit `server.js` and update the MySQL connection settings:
```javascript
const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: 'YOUR_MYSQL_PASSWORD', // Change this
  database: 'subscription_system',
  // ... rest of config
});
```

3. Start the backend server:
```bash
npm start
```

The server will run on `http://localhost:3001`

### Step 3: Frontend Setup

The frontend consists of multiple components:

1. **subscription-app.jsx** - For creating subscriptions
2. **coupon-validator.jsx** - Basic validation interface (no camera)
3. **coupon-validator-with-camera.jsx** - Validation with camera (React)
4. **qr-scanner.html** - Standalone QR scanner (can open directly in browser)

#### Option A: Standalone HTML Scanner (Easiest)

Simply open `qr-scanner.html` in a web browser:
```bash
# Make sure backend server is running first
npm start

# Then open the HTML file
# Chrome/Edge: Navigate to file or drag-drop into browser
# Or use a local server:
python3 -m http.server 8000
# Then visit http://localhost:8000/qr-scanner.html
```

**Important**: 
- Browsers require HTTPS for camera access (except localhost)
- Allow camera permissions when prompted
- Works on desktop and mobile browsers

#### Option B: React Integration

To use React components in your app:
```javascript
import SubscriptionApp from './subscription-app';
import CouponValidator from './coupon-validator-with-camera';

// In your router or main component
<Route path="/subscribe" element={<SubscriptionApp />} />
<Route path="/validate" element={<CouponValidator />} />
```

## 📷 Using the QR Scanner

1. **Start the backend server**: `npm start`
2. **Open qr-scanner.html** in a browser (Chrome/Edge recommended)
3. **Click "Start Camera"** and allow camera permissions
4. **Position QR code** within the green frame
5. **Automatic detection** - code is scanned and validated instantly
6. **Enter validator name** and click "Redeem Coupon"

### QR Scanner Features
- ✅ Automatic QR code detection
- ✅ Visual scanning guide with corners
- ✅ Manual code entry fallback
- ✅ Live validation feedback
- ✅ Real-time statistics
- ✅ Works on mobile and desktop
- ✅ No installation needed (standalone HTML)

## 📊 Database Schema

### Tables

**subscriptions**
- Stores subscription details
- Fields: name, flat_number, mobile, whatsapp, member counts, amount

**coupons**
- Stores individual coupons
- Fields: coupon_code, flat_number, age_category, is_complimentary, is_used
- Links to subscriptions via foreign key

**coupon_usage_log**
- Tracks all coupon operations
- Fields: coupon_code, action, action_by, timestamp

**coupon_details (VIEW)**
- Combines coupon and subscription data for easy querying

## 🔌 API Endpoints

### POST /api/subscriptions
Create new subscription with coupons
```json
{
  "name": "John Doe",
  "flatNumber": "A-101",
  "mobile": "9876543210",
  "whatsapp": "9876543210",
  "members0_5": 2,
  "members6_9": 1,
  "members10Plus": 2,
  "subscription": "2001",
  "coupons": [...]
}
```

### POST /api/coupons/validate
Validate a coupon code
```json
{
  "couponCode": "A101-ABC123-XYZ"
}
```

### POST /api/coupons/redeem
Redeem a valid coupon
```json
{
  "couponCode": "A101-ABC123-XYZ",
  "usedBy": "Validator Name"
}
```

### GET /api/coupons/flat/:flatNumber
Get all coupons for a specific flat

### GET /api/stats
Get system statistics

### GET /api/activity/recent
Get recent activity log

### GET /api/coupons/search
Search coupons with filters

## 🎫 Coupon Rules

### ₹2,001 Plan (Basic)
- Maximum 4 coupons for members aged 5+ years
- Unlimited FREE complimentary coupons for 0-5 years
- Example: 2 kids (0-5 yrs) + 5 adults = 2 free + 4 paid = 6 total coupons

### ₹6,501 Plan (Premium)
- One coupon per member, all age groups
- No limits on coupon count

## 💬 WhatsApp Integration

The system automatically formats messages with coupon details:
- Individual coupon sending
- Bulk coupon sending
- Pre-formatted with subscriber details
- Opens WhatsApp Web/App automatically

## 🔒 Security Considerations

1. **Database Credentials**: Store in environment variables
2. **Input Validation**: All inputs are sanitized
3. **SQL Injection**: Using parameterized queries
4. **CORS**: Configure for production domains
5. **Rate Limiting**: Add in production environment

## 📱 Production Deployment

### Backend
1. Use environment variables for sensitive data
2. Add rate limiting (express-rate-limit)
3. Enable HTTPS
4. Configure CORS for specific domains
5. Set up database backups
6. Use PM2 for process management

### Frontend
1. Build optimized production bundle
2. Deploy to CDN or hosting service
3. Update API endpoint URLs
4. Configure proper error handling

## 🐛 Troubleshooting

**Database connection fails:**
- Check MySQL service is running
- Verify credentials in server.js
- Ensure database exists

**Cannot create subscriptions:**
- Check backend server is running on port 3001
- Verify CORS settings
- Check browser console for errors

**Coupons not validating:**
- Ensure coupon code is entered correctly
- Check database connection
- Verify coupon exists in database

**Camera not working:**
- Use Chrome, Edge, or Safari (best camera support)
- Allow camera permissions when prompted
- For production, use HTTPS (camera requires secure context)
- Check if another app is using the camera
- Try refreshing the page
- On mobile, ensure browser has camera permissions in device settings

**QR code not scanning:**
- Ensure good lighting
- Hold QR code steady within green frame
- Try moving QR code closer/farther from camera
- Ensure QR code is not blurry or damaged
- Use manual entry as fallback

## 📈 Future Enhancements

- QR code scanning with camera
- Email notifications
- Bulk import/export
- Advanced analytics
- Mobile app version
- PDF coupon generation
- SMS integration

## 🤝 Support

For issues or questions, please check:
1. Database logs: `sudo tail -f /var/log/mysql/error.log`
2. Server logs: Check console output
3. Browser console for frontend errors

## 📄 License

This system is provided as-is for subscription management purposes.
