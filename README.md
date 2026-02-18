# WBA Subscription System — Durga Puja 2026

Complete digital subscription, coupon and finance management system for Webcity Bengali Association.

---

## 🚀 Quick Start (First-Time Deployment)

```bash
# 1. Extract the package
tar -xzf wba-deployment-v2.tar.gz
cd wba-subscription-system

# 2. Deploy (builds images, starts containers, runs migrations)
bash deploy.sh
```

Open **http://localhost** in your browser. Done.

**Default admin login:** `admin` / `admin123` — change immediately after first login.

---

## 🔄 Hot-Update (Already Running — No Rebuild)

When you receive updated files, copy them in without rebuilding:

```bash
bash update.sh
```

Or manually for individual files:

```bash
docker cp backend/server.js          wba-backend:/app/backend/server.js
docker cp frontend/public/admin-dashboard.html  wba-frontend:/usr/share/nginx/html/
docker restart wba-backend
```

---

## 🌐 URLs

| Page | URL |
|---|---|
| Home / Registration | http://localhost/home.html |
| Admin Dashboard | http://localhost/admin-dashboard.html |
| Admin Login | http://localhost/admin-login.html |
| Executive Dashboard | http://localhost/executive-dashboard.html |
| QR Validator | http://localhost/validator.html |
| Backend Health | http://localhost:4000/health |

---

## 👥 User Roles

| Role | Access |
|---|---|
| **Admin** | Full access — all tabs, approve/reject, manage users |
| **Executive** | Add debits (auto-approved), view Finance Report PDF |
| **Validator** | Scan and redeem coupons only |

---

## 💰 Subscription Plans

| Plan | Amount | Includes |
|---|---|---|
| Regular | ₹2,001 | 4 family members, extra @ ₹350/coupon |
| WBA Member | ₹6,501 | All family + guests, WBA membership |

---

## 🏗️ Architecture

```
[Browser] → [Nginx :80] → proxy /api/* → [Node.js :4000] → [MySQL]
```

- **Frontend**: Static HTML/CSS/JS served by Nginx
- **Backend**: Node.js / Express REST API
- **Database**: MySQL (inside backend container)
- **Both containers on Docker network**: `wba-network`

---

## 🐳 Docker Commands

```bash
# View running containers
docker ps

# View backend logs
docker logs -f wba-backend

# View nginx logs
docker logs -f wba-frontend

# Stop everything
docker compose down

# Full restart with rebuild
docker compose down && docker compose build --no-cache && docker compose up -d

# Access MySQL directly
docker exec -it wba-backend mysql -u root -pwba2026 subscription_system
```

---

## 🗄️ Database

The MySQL database runs inside `wba-backend` container.

**Safe migration** runs on every startup — adds missing columns without losing data.

To run migrations manually:
```bash
docker exec -i wba-backend mysql -u root -pwba2026 subscription_system < backend/migrate.sql
```

---

## 🔧 Configuration

Edit `shared/config.js` to change:
- Subscription pricing
- Coupon charge amounts
- Veg/non-veg menu options
- UPI payment ID

Then run `bash update.sh` to apply.

---

## 📱 Finance Management (Admin)

| Button | Action |
|---|---|
| ⚠️ Pending Approvals | UPI payment verification + expense approvals |
| ➕ Add Credit | Record sponsorship/donation income |
| ➖ Add Debit | Record expense (auto-approved) |
| 📄 Finance Report | Full report with PDF download |
| 🏢 Sponsors | Manage sponsor list |

---

## 🔐 Security

- JWT authentication (8h session)
- bcrypt password hashing
- Role-based access control
- All admin routes require valid token

---

## 📞 Support

For issues, check container logs first:
```bash
docker logs wba-backend --tail 50
docker logs wba-frontend --tail 20
```
