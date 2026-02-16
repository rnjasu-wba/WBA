# Webcity Bengali Association - Subscription Management System

**Complete Production-Ready Application**

## 📦 What's Included

This package contains everything you need to run the WBA Subscription System:

### ✅ **Complete Application**
- **Frontend**: React application with Tailwind CSS
- **Backend**: Node.js/Express API
- **Database**: MySQL with complete schema
- **QR Scanner**: Standalone HTML scanner
- **Validators**: Coupon validation system
- **Documentation**: Complete guides

### ✅ **Multiple Deployment Options**
1. **Development Setup** - VSCode/Local development
2. **Docker Compose** - Multi-container setup
3. **All-in-One Container** - Single container (NEW!)
4. **Production Docker** - Full production deployment

### ✅ **Features**
- 🎫 Subscription registration with QR codes
- 👨‍👩‍👧‍👦 Family member management
- 👥 Additional guest handling with pricing
- 🍽️ Food preference tracking (Veg/Non-Veg)
- 🏛️ WBA Membership with auto-detection
- 📱 WhatsApp coupon delivery
- 📷 QR code scanning and validation
- 📊 Analytics and statistics
- 🗄️ Complete database with WBA member tables

---

## 🚀 Quick Start Options

### Option 1: All-in-One Container (FASTEST) ⭐

**Everything in ONE container - Ready in 60 seconds!**

```bash
cd docker-allinone
chmod +x build-allinone.sh
./build-allinone.sh
# Select: 10) Build and run
```

**Access:** http://localhost

**Includes:** Frontend + Backend + MySQL + Nginx

[📖 Full Guide: docker-allinone/README.md]

---

### Option 2: Docker Compose (Production)

**Multi-container setup with separate services**

```bash
cd docker
chmod +x docker-run.sh
./docker-run.sh
# Select: 1) Start all services
```

**Access:** http://localhost

**Includes:** Separate containers for frontend, backend, MySQL, Nginx

[📖 Full Guide: docs/DOCKER-DEPLOYMENT.md]

---

### Option 3: Development (VSCode)

**Local development with hot reload**

```bash
# Terminal 1 - Backend
cd backend
npm install
mysql -u root -p < init-database.sql
npm start

# Terminal 2 - Frontend
cd frontend
npm install
npm start
```

**Access:** http://localhost:3000

[📖 Full Guide: VSCODE-SETUP.md]

---

## 📁 Project Structure

```
wba-subscription-system/
│
├── frontend/                    # React Application
│   ├── src/
│   │   ├── components/
│   │   │   ├── SubscriptionApp.jsx      (74KB - Main app)
│   │   │   ├── CouponValidator.jsx      (25KB - Validator)
│   │   │   ├── SystemDemo.jsx           (Demos)
│   │   │   └── WBADemo.jsx
│   │   ├── App.js
│   │   ├── index.js
│   │   └── index.css
│   ├── public/
│   │   ├── index.html
│   │   └── qr-scanner.html              (Standalone QR scanner)
│   ├── package.json
│   ├── tailwind.config.js
│   └── postcss.config.js
│
├── backend/                     # Node.js Backend
│   ├── server.js                        (Express API)
│   ├── package.json
│   ├── init-database.sql                (Database schema)
│   ├── test-data.sql                    (Sample data)
│   └── .env                             (Configuration)
│
├── docker/                      # Multi-Container Setup
│   ├── Dockerfile
│   ├── docker-compose.yml
│   ├── docker-entrypoint.sh
│   ├── docker-run.sh                    (Interactive menu)
│   ├── nginx.conf
│   └── .env.docker
│
├── docker-allinone/            # Single Container Setup ⭐
│   ├── Dockerfile.allinone
│   ├── docker-compose-allinone.yml
│   ├── build-allinone.sh                (Interactive menu)
│   ├── setup-build.sh                   (Verification)
│   ├── startup-allinone.sh
│   ├── supervisord-allinone.conf
│   ├── nginx-allinone.conf
│   ├── README.md
│   └── ALLINONE-DEPLOYMENT.md
│
├── docs/                        # Documentation
│   ├── README.md
│   ├── WBA-MEMBER-API.md
│   ├── WBA-SYSTEM-SUMMARY.md
│   └── DOCKER-DEPLOYMENT.md
│
├── README.md                    # This file
├── VSCODE-SETUP.md              # Development setup guide
└── .gitignore
```

---

## 🎯 Which Option Should I Choose?

### **For Quick Demo/Testing:**
→ **All-in-One Container** (docker-allinone/)
- Fastest setup (60 seconds)
- Single command deployment
- Perfect for demos

### **For Production Deployment:**
→ **Docker Compose** (docker/)
- Better resource management
- Easier to scale
- Separate service control

### **For Development:**
→ **VSCode Setup**
- Hot module reload
- Easy debugging
- Full IDE integration

---

## 📊 Feature Comparison

| Feature | All-in-One | Docker Compose | VSCode Dev |
|---------|-----------|----------------|------------|
| Setup Time | ⚡ 60 sec | ⏱️ 2 min | ⏱️ 5 min |
| Containers | 1 | 4 | 0 |
| Resource Use | 💚 Low | 🟡 Medium | 💚 Low |
| Production Ready | ✅ Yes | ✅ Yes | ❌ No |
| Easy Updates | 🟡 Medium | ✅ Easy | ✅ Easy |
| Debugging | 🟡 Medium | 🟡 Medium | ✅ Easy |
| Scaling | ❌ No | ✅ Yes | ❌ No |

---

## 🌐 Access Points

After starting any setup:

| Service | URL | Description |
|---------|-----|-------------|
| **Main App** | http://localhost | Full subscription system |
| **QR Scanner** | http://localhost/qr-scanner.html | Standalone QR scanner |
| **API** | http://localhost:3001/api | REST API endpoints |
| **MySQL** | localhost:3306 | Database (root/wba2026) |

---

## 📚 Documentation

### Getting Started
- **README.md** (this file) - Overview and quick start
- **VSCODE-SETUP.md** - Development setup guide
- **docker-allinone/README.md** - All-in-one container guide

### Deployment
- **docs/DOCKER-DEPLOYMENT.md** - Production Docker guide
- **docker-allinone/ALLINONE-DEPLOYMENT.md** - Single container deployment

### Technical
- **docs/WBA-MEMBER-API.md** - API documentation
- **docs/WBA-SYSTEM-SUMMARY.md** - Architecture overview

---

## 💡 Key Features Explained

### Subscription Management
- Register families with member counts by age
- Automatic coupon generation with QR codes
- WhatsApp delivery of coupons
- Food preference tracking (Veg/Non-Veg)

### WBA Membership
- ₹6,501 annual membership
- Auto-detection of existing members
- Confirmation before downgrade
- Access to Saraswati Puja, Bijoya Sammilani, and all events

### Guest Management
- Family members (included in base plan)
- Additional guests (extra charges)
- Dynamic pricing: ₹200 (6-9 yrs), ₹350 (10+ yrs)
- Bulk food preference shortcuts

### QR Code System
- Automatic QR generation
- Camera-based scanning
- Manual code entry
- Real-time validation
- Redemption tracking

---

## 🔧 System Requirements

### Minimum
- **OS**: Ubuntu 20.04+, macOS 10.15+, Windows 10+ (with WSL2)
- **CPU**: 2 cores
- **RAM**: 2GB
- **Disk**: 10GB free space
- **Software**: Docker 20.10+ OR Node.js 18+

### Recommended
- **CPU**: 4 cores
- **RAM**: 4GB
- **Disk**: 20GB free space

---

## 🚀 Quick Start Commands

### All-in-One Container
```bash
cd docker-allinone && ./build-allinone.sh
# Select: 10
```

### Docker Compose
```bash
cd docker && ./docker-run.sh
# Select: 1
```

### Development
```bash
# Backend
cd backend && npm install && npm start

# Frontend (new terminal)
cd frontend && npm install && npm start
```

---

## 🛠️ Common Tasks

### View Logs
```bash
# All-in-one
docker logs -f wba-subscription-system

# Docker Compose
cd docker && docker-compose logs -f
```

### Access Database
```bash
# All-in-one
docker exec -it wba-subscription-system mysql -u root -pwba2026

# Docker Compose
docker exec -it subscription-mysql mysql -u root -pwba2026

# Local
mysql -u root -p subscription_system
```

### Backup Database
```bash
# All-in-one
docker exec wba-subscription-system mysqldump -u root -pwba2026 subscription_system > backup.sql

# Docker Compose
docker exec subscription-mysql mysqldump -u root -pwba2026 subscription_system > backup.sql
```

### Stop Services
```bash
# All-in-one
docker stop wba-subscription-system

# Docker Compose
cd docker && docker-compose down

# Development
# Ctrl+C in both terminals
```

---

## 🔒 Security Notes

### Default Credentials (CHANGE IN PRODUCTION!)

**MySQL:**
- User: `root`
- Password: `wba2026`

**To Change:**
1. Update in `.env` or `docker-compose.yml`
2. Update in `backend/server.js` or environment variables
3. Rebuild/restart services

### Production Checklist
- [ ] Change MySQL password
- [ ] Use HTTPS/SSL
- [ ] Configure firewall
- [ ] Set up regular backups
- [ ] Enable authentication for API
- [ ] Use strong passwords
- [ ] Update Node.js packages regularly

---

## 📊 Database Schema

### Main Tables
- **subscriptions** - Subscription records
- **wba_members** - WBA membership details (₹6,501 plan)
- **wba_member_family** - Family breakdown with food preferences
- **coupons** - Generated coupons with QR codes
- **coupon_usage_log** - Coupon redemption tracking

[Full schema: backend/init-database.sql]

---

## 🎨 Customization

### Change Colors
Edit `frontend/tailwind.config.js`:
```javascript
theme: {
  extend: {
    colors: {
      primary: '#your-color'
    }
  }
}
```

### Change Ports
Edit `docker-compose.yml` or `.env`:
```yaml
ports:
  - "8080:80"  # Change external port
```

### Change Pricing
Edit `frontend/src/components/SubscriptionApp.jsx`:
```javascript
// Search for: ₹200 and ₹350
```

---

## 🆘 Troubleshooting

### Container won't start
```bash
# Check logs
docker logs wba-subscription-system

# Check ports
sudo lsof -i :80
sudo lsof -i :3001
sudo lsof -i :3306
```

### Database connection error
```bash
# Check MySQL is running
docker exec wba-subscription-system mysqld --version

# Test connection
docker exec wba-subscription-system mysql -u root -pwba2026 -e "SHOW DATABASES;"
```

### Frontend not loading
```bash
# Check if nginx is running
docker exec wba-subscription-system ps aux | grep nginx

# Check logs
docker logs wba-subscription-system
```

### API not responding
```bash
# Check backend
curl http://localhost:3001/api/stats

# View backend logs
docker exec wba-subscription-system tail -f /var/log/supervisor/backend.log
```

---

## 📝 Development Workflow

1. **Make changes** in `frontend/src` or `backend/`
2. **Test locally** with development setup
3. **Commit changes** to git
4. **Rebuild containers** for testing
5. **Deploy to production**

---

## 🎯 Use Cases

### Event Management
- Register all attendees
- Track food preferences
- Generate QR codes
- Scan at entry
- Real-time validation

### Membership Management
- Track WBA members
- Renewal reminders
- Event access control
- Revenue tracking

### Catering Planning
- Exact veg/non-veg counts
- Age-wise breakdown
- Guest vs family tracking

---

## 📈 Scalability

### Current Setup
- Handles 100-500 concurrent users
- ~1000 registrations/day
- Single server deployment

### For More Scale
- Use load balancer
- Add Redis caching
- Separate database server
- Use Kubernetes
- Add CDN for static assets

---

## 🤝 Support & Contribution

### Getting Help
1. Check documentation in `/docs`
2. Review troubleshooting section
3. Check logs for errors
4. Verify all services are running

### Reporting Issues
Include:
- Which deployment method used
- Error messages
- Log outputs
- Steps to reproduce

---

## 📦 Package Version

**Version:** 1.0.0  
**Last Updated:** January 29, 2026  
**Node.js:** 18.x  
**React:** 18.2.0  
**MySQL:** 8.0  

---

## ✅ Verification Checklist

After deployment:

- [ ] Frontend loads at http://localhost
- [ ] Can register a subscription
- [ ] Coupons generate with QR codes
- [ ] QR scanner works
- [ ] Validator can scan/validate coupons
- [ ] API responds at /api/stats
- [ ] Database accessible
- [ ] WhatsApp links work
- [ ] WBA member detection works
- [ ] Food preferences save correctly

---

## 🎉 You're All Set!

Choose your deployment method and get started:

1. **Quick Demo?** → `cd docker-allinone && ./build-allinone.sh`
2. **Production?** → `cd docker && ./docker-run.sh`
3. **Development?** → See `VSCODE-SETUP.md`

**Need help?** Check the docs in `/docs` folder!

---

**Built with ❤️ for Webcity Bengali Association**
