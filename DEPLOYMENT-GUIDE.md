# WBA Subscription System - Complete Deployment Guide

## 📦 **Package Version: v2.0 - Separate Containers**

**Date:** February 2, 2026  
**Backend Port:** 4000  
**Frontend Port:** 80  
**Database Port:** 3306

---

## 🎉 **What's New in This Package:**

### ✅ **Changes:**
- ✅ **Removed old all-in-one container** - Eliminated port conflicts
- ✅ **Backend now on port 4000** - Clean, conflict-free port
- ✅ **Separate containers** - Backend and Frontend isolated
- ✅ **Consistent configuration** - All files use port 4000
- ✅ **Docker Compose ready** - One-command deployment

### ❌ **Removed:**
- ❌ `docker-allinone/` folder - Caused port conflicts
- ❌ Port 3001/3002 references - Completely removed
- ❌ All-in-one container scripts - No longer needed

---

## 🏗️ **Architecture:**

```
┌─────────────────────────────────────────────┐
│         WBA Subscription System             │
├─────────────────────────────────────────────┤
│                                             │
│  ┌──────────────┐      ┌──────────────┐   │
│  │   BACKEND    │      │   FRONTEND   │   │
│  │              │      │              │   │
│  │  Node.js     │◄─────┤  Nginx       │   │
│  │  +           │ API  │  +           │   │
│  │  MySQL       │      │  React       │   │
│  │              │      │  +           │   │
│  │  Port: 4000  │      │  HTML Pages  │   │
│  │  Port: 3306  │      │  Port: 80    │   │
│  └──────────────┘      └──────────────┘   │
│                                             │
│  wba-backend           wba-frontend         │
│                                             │
└─────────────────────────────────────────────┘
```

---

## 🚀 **Quick Start (60 seconds):**

```bash
# 1. Extract package
tar -xzf wba-subscription-system-v2.tar.gz
cd wba-subscription-system

# 2. Pre-pull images (optional but recommended)
docker pull ubuntu:22.04
docker pull node:18-bullseye
docker pull nginx:alpine

# 3. Start everything
docker-compose up -d --build

# 4. Wait for services
sleep 90

# 5. Test
curl http://localhost:4000/health
open http://localhost
```

---

## 📋 **Detailed Deployment:**

### **Step 1: Clean Environment**
```bash
# Stop any existing containers
docker stop $(docker ps -aq) 2>/dev/null
docker rm $(docker ps -aq) 2>/dev/null

# Optional: Clean volumes for fresh start
docker volume prune -f
```

### **Step 2: Extract Package**
```bash
cd /your/deployment/directory
tar -xzf wba-subscription-system-v2.tar.gz
cd wba-subscription-system
```

### **Step 3: Pre-pull Images (Avoid Timeout)**
```bash
docker pull ubuntu:22.04
docker pull node:18-bullseye
docker pull nginx:alpine
```

### **Step 4: Start Services**
```bash
docker-compose up -d --build
```

### **Step 5: Monitor Startup**
```bash
# Watch backend logs
docker-compose logs -f backend

# Look for:
# ✅ MySQL configured successfully
# 🚀 Starting backend server...
# Server running on http://localhost:4000
```

### **Step 6: Verify Deployment**
```bash
# Check containers
docker-compose ps

# Should show:
# wba-backend    Up (healthy)
# wba-frontend   Up (healthy)

# Test backend
curl http://localhost:4000/health

# Test frontend
curl http://localhost/
```

---

## 🌐 **Access Points:**

### **Frontend (Port 80):**
```
Home Page:          http://localhost
Admin Login:        http://localhost/admin-login.html
Admin Dashboard:    http://localhost/admin-dashboard.html
Executive Dashboard http://localhost/executive-dashboard.html
Validator:          http://localhost/validator.html
Registration:       http://localhost/index.html
```

### **Backend (Port 4000):**
```
Health Check:       http://localhost:4000/health
API Endpoints:      http://localhost:4000/api/*
Login API:          http://localhost:4000/api/auth/login
Stats API:          http://localhost:4000/api/stats
```

### **MySQL (Port 3306):**
```
Host:               localhost:3306
User:               root
Password:           wba2026
Database:           subscription_system
```

---

## 🔐 **Default Credentials:**

```
Administrator:
  Username: admin
  Password: admin123
  Access:   Full system control

Executive Member:
  Username: executive
  Password: exec123
  Access:   Expense submission only
```

---

## 🛠️ **Management Commands:**

### **Start Services:**
```bash
docker-compose up -d
```

### **Stop Services:**
```bash
docker-compose down
```

### **Restart Services:**
```bash
docker-compose restart
```

### **View Logs:**
```bash
# All services
docker-compose logs -f

# Backend only
docker-compose logs -f backend

# Frontend only
docker-compose logs -f frontend
```

### **Check Status:**
```bash
docker-compose ps
```

### **Rebuild and Restart:**
```bash
docker-compose up -d --build
```

---

## 🔍 **Troubleshooting:**

### **Backend not starting:**
```bash
# Check logs
docker-compose logs backend

# Check MySQL
docker exec wba-backend mysqladmin ping -u root -pwba2026

# Restart backend
docker-compose restart backend
```

### **Frontend can't reach backend:**
```bash
# Check network
docker network ls | grep wba

# Test backend from frontend
docker exec wba-frontend wget -O- http://wba-backend:4000/health
```

### **Port conflicts:**
```bash
# Check what's using ports
sudo lsof -i :80
sudo lsof -i :4000

# Kill processes if needed
sudo fuser -k 80/tcp
sudo fuser -k 4000/tcp
```

### **Complete reset:**
```bash
docker-compose down -v
docker-compose up -d --build
sleep 90
curl http://localhost:4000/health
```

---

## 📊 **File Structure:**

```
wba-subscription-system/
├── docker-compose.yml          # Orchestration
├── backend/                    # Node.js backend
│   ├── server.js              # Main server (port 4000)
│   ├── package.json
│   ├── init-database.sql
│   └── init-finance-tables.sql
├── frontend/                   # React + HTML
│   ├── src/
│   ├── public/
│   │   ├── home.html
│   │   ├── admin-login.html
│   │   ├── admin-dashboard.html
│   │   ├── executive-dashboard.html
│   │   ├── validator.html
│   │   └── wba-logo.png
│   └── package.json
├── docker-backend/             # Backend container
│   ├── Dockerfile.backend
│   ├── build-backend.sh
│   ├── run-backend.sh
│   ├── startup-backend.sh
│   └── supervisord-backend.conf
└── docker-frontend/            # Frontend container
    ├── Dockerfile.frontend
    ├── build-frontend.sh
    ├── run-frontend.sh
    └── nginx-frontend.conf
```

---

## 🎯 **Key Features:**

### **Registration System:**
- Online Durga Puja registration
- Family member management
- QR code generation
- WBA membership option (₹6,501 vs ₹2,001)
- Instant coupon download

### **Validation System:**
- QR code scanner (camera-based)
- Manual code entry
- Real-time validation
- Usage tracking
- Statistics dashboard

### **Financial Management:**
- Two-layer approval (Executive → Admin)
- Credit management (income tracking)
- Debit management (expense tracking)
- Bill upload (PDF/images)
- Sponsor management
- Real-time financial reports

### **User Management:**
- Admin and Executive roles
- Secure authentication (JWT)
- Password hashing (bcrypt)
- Session management
- Role-based access control

---

## 💾 **Data Persistence:**

### **Volumes:**
```
wba-subscription-system_mysql-data       # Database
wba-subscription-system_backend-uploads  # Bills
wba-subscription-system_backend-logs     # Logs
```

### **Backup:**
```bash
# Backup database
docker exec wba-backend mysqldump -u root -pwba2026 subscription_system > backup.sql

# Backup uploads
docker cp wba-backend:/app/uploads ./uploads-backup
```

### **Restore:**
```bash
# Restore database
docker exec -i wba-backend mysql -u root -pwba2026 subscription_system < backup.sql

# Restore uploads
docker cp ./uploads-backup/. wba-backend:/app/uploads/
```

---

## 🔧 **Configuration:**

### **Port Changes:**
Edit `docker-compose.yml`:
```yaml
services:
  backend:
    ports:
      - "4000:4000"  # Change first number for host port
```

### **MySQL Password:**
Edit `docker-compose.yml`:
```yaml
environment:
  - DB_PASSWORD=your-new-password
```

Then rebuild:
```bash
docker-compose down -v
docker-compose up -d --build
```

---

## ✅ **Success Indicators:**

```bash
$ docker-compose ps
NAME          IMAGE         STATUS
wba-backend   ...          Up (healthy)
wba-frontend  ...          Up (healthy)

$ curl http://localhost:4000/health
{"status":"OK","timestamp":"2026-02-02T..."}

$ curl -I http://localhost/
HTTP/1.1 200 OK
```

---

## 🎓 **Support:**

- All documentation in package
- See `README.md` for details
- Check logs: `docker-compose logs -f`
- Health check: `curl http://localhost:4000/health`

---

## 📝 **Version History:**

**v2.0 (Feb 2, 2026):**
- Separate backend and frontend containers
- Port 4000 for backend
- Removed all-in-one container
- Fixed all port conflicts

**v1.0 (Jan 29, 2026):**
- Initial release
- All-in-one container
- Port 3001/3002 (deprecated)

---

**🚀 Ready to deploy! Start with `docker-compose up -d --build`**
