# VSCode Setup Guide - Webcity Bengali Association Subscription System

## 📁 Project Structure

```
subscription-system/
├── frontend/                 # React Frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── SubscriptionApp.jsx
│   │   │   ├── CouponValidator.jsx
│   │   │   ├── QRScanner.html
│   │   │   └── demos/
│   │   │       ├── SystemDemo.jsx
│   │   │       ├── WBAMembershipDemo.jsx
│   │   │       └── ScannerDemo.jsx
│   │   ├── App.jsx
│   │   └── index.js
│   ├── public/
│   └── package.json
│
├── backend/                  # Node.js Backend
│   ├── server.js
│   ├── init-database.sql
│   ├── test-data.sql
│   └── package.json
│
├── docker/                   # Docker Configuration
│   ├── Dockerfile
│   ├── docker-compose.yml
│   ├── docker-entrypoint.sh
│   ├── docker-run.sh
│   ├── nginx.conf
│   ├── .dockerignore
│   └── .env.docker
│
├── docs/                     # Documentation
│   ├── README.md
│   ├── WBA-MEMBER-API.md
│   ├── WBA-SYSTEM-SUMMARY.md
│   └── DOCKER-DEPLOYMENT.md
│
└── .env.example
```

## 🚀 Quick Start Options

### Option 1: React App (Recommended for Development)

#### Step 1: Create React App
```bash
npx create-react-app subscription-system
cd subscription-system
```

#### Step 2: Install Dependencies
```bash
npm install lucide-react
```

#### Step 3: Copy Files
- Copy `subscription-app.jsx` to `src/components/SubscriptionApp.jsx`
- Copy `coupon-validator-with-camera.jsx` to `src/components/CouponValidator.jsx`
- Copy `qr-scanner.html` to `public/qr-scanner.html`

#### Step 4: Update src/App.js
```javascript
import React, { useState } from 'react';
import SubscriptionApp from './components/SubscriptionApp';
import CouponValidator from './components/CouponValidator';

function App() {
  const [view, setView] = useState('subscription');

  return (
    <div>
      <nav className="bg-purple-900 text-white p-4">
        <div className="max-w-7xl mx-auto flex gap-4">
          <button 
            onClick={() => setView('subscription')}
            className={`px-4 py-2 rounded ${view === 'subscription' ? 'bg-purple-700' : 'bg-purple-800'}`}
          >
            Subscription
          </button>
          <button 
            onClick={() => setView('validator')}
            className={`px-4 py-2 rounded ${view === 'validator' ? 'bg-purple-700' : 'bg-purple-800'}`}
          >
            Validator
          </button>
          <a 
            href="/qr-scanner.html"
            className="px-4 py-2 rounded bg-purple-800"
            target="_blank"
          >
            QR Scanner
          </a>
        </div>
      </nav>
      
      {view === 'subscription' ? <SubscriptionApp /> : <CouponValidator />}
    </div>
  );
}

export default App;
```

#### Step 5: Update src/index.css (Add Tailwind)
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

#### Step 6: Install Tailwind CSS
```bash
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

#### Step 7: Configure tailwind.config.js
```javascript
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

#### Step 8: Start Frontend
```bash
npm start
```
Frontend runs on: http://localhost:3000

---

### Option 2: Backend Server Setup

#### Step 1: Create Backend Directory
```bash
mkdir backend
cd backend
```

#### Step 2: Copy Backend Files
- Copy `server.js`
- Copy `package.json`
- Copy `init-database.sql`
- Copy `test-data.sql`
- Copy `.env.example` to `.env`

#### Step 3: Install Dependencies
```bash
npm install
```

#### Step 4: Setup MySQL Database
```bash
# Login to MySQL
mysql -u root -p

# Run the initialization script
source init-database.sql

# Optional: Load test data
source test-data.sql

# Exit MySQL
exit
```

#### Step 5: Configure Environment
Edit `.env` file:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=subscription_system
PORT=3001
```

#### Step 6: Start Backend
```bash
npm start
```
Backend runs on: http://localhost:3001

---

### Option 3: Docker Setup (Production-Ready)

#### Step 1: Copy Docker Files
```bash
# Copy all docker files to project root
- Dockerfile
- docker-compose.yml
- docker-entrypoint.sh
- docker-run.sh
- nginx.conf
- .dockerignore
- .env.docker
```

#### Step 2: Make Scripts Executable
```bash
chmod +x docker-entrypoint.sh
chmod +x docker-run.sh
```

#### Step 3: Start with Docker Compose
```bash
docker-compose up -d
```

#### Step 4: Access Application
- Frontend: http://localhost
- QR Scanner: http://localhost/qr-scanner.html
- API: http://localhost:3001
- MySQL: localhost:3306

#### Step 5: Manage with Interactive Script
```bash
./docker-run.sh
```

---

## 📦 File Descriptions

### Frontend Components

**subscription-app.jsx** (74KB)
- Complete subscription registration form
- Family member management
- Additional guest handling
- Food preference selection (Veg/Non-Veg)
- WBA membership detection and auto-selection
- Payment QR generation
- Coupon generation and WhatsApp delivery
- Full 4-step wizard interface

**coupon-validator-with-camera.jsx** (25KB)
- QR code scanner with camera integration
- Manual code entry option
- Real-time validation
- Redemption tracking
- Statistics dashboard
- WBA member badge display

**qr-scanner.html** (23KB)
- Standalone QR scanner (no build required)
- Works on mobile and desktop
- Live camera feed
- Automatic QR detection
- Validation and redemption

### Backend

**server.js** (17KB)
- Express.js REST API
- MySQL database integration
- Subscription management endpoints
- Coupon validation and redemption
- WBA member management API
- Statistics and analytics
- Activity logging

**init-database.sql** (5KB)
- Complete database schema
- Tables: subscriptions, wba_members, wba_member_family, coupons, coupon_usage_log
- Views for easy querying
- Indexes for performance

### Documentation

**README.md** - Main project documentation
**WBA-MEMBER-API.md** - WBA member API reference
**WBA-SYSTEM-SUMMARY.md** - System architecture
**DOCKER-DEPLOYMENT.md** - Docker deployment guide

---

## 🔧 VSCode Extensions (Recommended)

Install these extensions for better development experience:

1. **ES7+ React/Redux/React-Native snippets** - dsznajder.es7-react-js-snippets
2. **Tailwind CSS IntelliSense** - bradlc.vscode-tailwindcss
3. **ESLint** - dbaeumer.vscode-eslint
4. **Prettier** - esbenp.prettier-vscode
5. **MySQL** - cweijan.vscode-mysql-client2
6. **Docker** - ms-azuretools.vscode-docker
7. **REST Client** - humao.rest-client

---

## 🎯 Development Workflow

### 1. Frontend Development
```bash
cd subscription-system
npm start
```
Edit components in `src/components/`
Changes auto-reload with hot module replacement

### 2. Backend Development
```bash
cd backend
npm run dev  # Uses nodemon for auto-restart
```
Edit `server.js`
API changes auto-restart server

### 3. Database Changes
```bash
mysql -u root -p subscription_system < init-database.sql
```

### 4. Testing Flow
1. Start backend: `cd backend && npm start`
2. Start frontend: `cd subscription-system && npm start`
3. Open browser: http://localhost:3000
4. Test subscription flow
5. Test QR scanner: http://localhost:3000/qr-scanner.html
6. Test validator component

---

## 🐛 Troubleshooting

### Frontend Issues

**Module not found: lucide-react**
```bash
npm install lucide-react
```

**Tailwind not working**
```bash
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

**CORS errors**
- Backend server.js already has CORS enabled
- Check backend is running on port 3001

### Backend Issues

**MySQL connection failed**
- Check MySQL is running
- Verify credentials in `.env`
- Ensure database exists: `CREATE DATABASE subscription_system;`

**Port 3001 already in use**
```bash
# Find and kill process
lsof -ti:3001 | xargs kill -9
```

**Module not found**
```bash
cd backend
npm install
```

### Docker Issues

**Port conflicts**
```bash
# Stop conflicting services
sudo systemctl stop nginx
sudo systemctl stop mysql
```

**Permission denied**
```bash
chmod +x docker-entrypoint.sh
chmod +x docker-run.sh
```

---

## 📝 Environment Variables

### Backend (.env)
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=subscription_system
PORT=3001
NODE_ENV=development
```

### Docker (.env.docker)
```env
DB_HOST=mysql
DB_USER=root
DB_PASSWORD=rootpassword
DB_NAME=subscription_system
NODE_ENV=production
```

---

## 🎨 Customization

### Change Colors (Tailwind)
Edit `tailwind.config.js`:
```javascript
theme: {
  extend: {
    colors: {
      primary: '#your-color',
      secondary: '#your-color',
    }
  }
}
```

### Change Port
**Frontend:** Edit `package.json` scripts
```json
"start": "PORT=3001 react-scripts start"
```

**Backend:** Edit `.env`
```env
PORT=3002
```

---

## 🚀 Deployment

### Production Build
```bash
# Frontend
npm run build
# Output: build/ directory

# Serve with nginx or any static server
```

### Docker Production
```bash
docker-compose up -d
```

### Cloud Deployment
See `DOCKER-DEPLOYMENT.md` for:
- AWS ECS deployment
- Google Cloud Run
- Azure Container Instances
- Digital Ocean

---

## 📊 API Endpoints

### Subscriptions
- `POST /api/subscriptions` - Create subscription
- `GET /api/subscriptions` - List all
- `GET /api/subscriptions/:id` - Get by ID

### Coupons
- `POST /api/coupons/validate` - Validate coupon
- `POST /api/coupons/redeem` - Redeem coupon
- `GET /api/coupons/search` - Search coupons

### WBA Members
- `GET /api/wba/members` - List members
- `GET /api/wba/members/:id` - Get member
- `GET /api/wba/members/flat/:flatNumber` - Get by flat
- `PUT /api/wba/members/:id/status` - Update status
- `GET /api/wba/stats` - Get statistics

### Analytics
- `GET /api/stats` - Overall statistics
- `GET /api/activity/recent` - Recent activity

Full API documentation: `WBA-MEMBER-API.md`

---

## ✅ Checklist for Setup

- [ ] Node.js installed (v16+)
- [ ] MySQL installed and running
- [ ] Git installed (optional)
- [ ] VSCode installed
- [ ] Create React App project created
- [ ] Backend directory created
- [ ] Dependencies installed (frontend & backend)
- [ ] Database initialized
- [ ] Environment variables configured
- [ ] Frontend running on localhost:3000
- [ ] Backend running on localhost:3001
- [ ] Can register subscription
- [ ] Can validate coupons
- [ ] QR scanner works

---

## 📞 Support

For issues or questions:
1. Check troubleshooting section above
2. Review documentation in `/docs`
3. Check browser console for errors
4. Check backend logs

---

## 🎉 You're Ready!

Your VSCode workspace is now set up. Happy coding! 🚀
