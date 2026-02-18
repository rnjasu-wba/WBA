# 🐳 Docker Deployment Guide

Complete containerized deployment of the Subscription Coupon Management System.

## 📦 What's Included

The Docker container includes:
- ✅ Node.js Backend API (Port 3001)
- ✅ MySQL 8.0 Database
- ✅ Nginx Web Server (Port 80)
- ✅ QR Scanner Frontend
- ✅ Database initialization scripts
- ✅ Auto-start on system boot
- ✅ Health monitoring

## 🚀 Quick Start (3 Commands!)

```bash
# 1. Start the entire application
docker-compose up -d

# 2. Check status
docker-compose ps

# 3. View logs
docker-compose logs -f
```

**That's it!** Application is now running:
- 🌐 Frontend: http://localhost
- 📱 QR Scanner: http://localhost/qr-scanner.html
- 🔌 API: http://localhost:3001

## 📋 Prerequisites

- Docker 20.10 or higher
- Docker Compose 2.0 or higher
- 2GB free RAM
- 5GB free disk space

### Install Docker

**Ubuntu/Debian:**
```bash
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER
```

**macOS:**
```bash
brew install --cask docker
```

**Windows:**
Download from https://docs.docker.com/desktop/install/windows-install/

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the project root:

```env
DB_PASSWORD=your_secure_password
DB_NAME=subscription_system
DB_USER=root
NODE_ENV=production
LOAD_TEST_DATA=false
```

### Custom Ports

Edit `docker-compose.yml` to change ports:

```yaml
services:
  app:
    ports:
      - "8080:80"      # Frontend on port 8080
      - "3001:3001"    # API on port 3001
```

## 📖 Common Commands

### Start Services
```bash
# Start in foreground (see logs)
docker-compose up

# Start in background (detached)
docker-compose up -d

# Start and rebuild if needed
docker-compose up -d --build
```

### Stop Services
```bash
# Stop containers (keeps data)
docker-compose stop

# Stop and remove containers
docker-compose down

# Stop, remove containers, and delete data
docker-compose down -v
```

### View Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f app
docker-compose logs -f mysql

# Last 100 lines
docker-compose logs --tail=100
```

### Database Operations
```bash
# Access MySQL shell
docker-compose exec mysql mysql -uroot -p

# Backup database
docker-compose exec mysql mysqldump -uroot -p subscription_system > backup.sql

# Restore database
docker-compose exec -T mysql mysql -uroot -p subscription_system < backup.sql

# View tables
docker-compose exec mysql mysql -uroot -p -e "USE subscription_system; SHOW TABLES;"
```

### Application Management
```bash
# Restart application
docker-compose restart app

# View application container stats
docker stats subscription-app

# Execute command in container
docker-compose exec app bash

# Check health status
docker-compose exec app curl http://localhost:3001/health
```

## 📊 Monitoring

### Health Checks

Built-in health checks monitor:
- MySQL database connectivity
- Backend API responsiveness
- Nginx web server status

View health status:
```bash
docker-compose ps
```

Healthy services show "healthy" status.

### Logs Location

Inside container:
- Application logs: `/app/backend/logs/`
- Nginx logs: `/var/log/nginx/`

On host (if mounted):
- `./backend-logs/`

## 🔒 Security Best Practices

### Production Deployment

1. **Change default passwords:**
```bash
# Generate strong password
openssl rand -base64 32
```

2. **Use secrets management:**
```yaml
# docker-compose.yml
services:
  mysql:
    environment:
      MYSQL_ROOT_PASSWORD_FILE: /run/secrets/db_password
    secrets:
      - db_password

secrets:
  db_password:
    file: ./secrets/db_password.txt
```

3. **Enable HTTPS:**
Add SSL certificates and update Nginx config:
```nginx
server {
    listen 443 ssl;
    ssl_certificate /etc/nginx/ssl/cert.pem;
    ssl_certificate_key /etc/nginx/ssl/key.pem;
    # ... rest of config
}
```

4. **Firewall rules:**
```bash
# Only allow specific ports
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

## 🔄 Updates and Maintenance

### Update Application
```bash
# Pull latest changes
git pull origin main

# Rebuild and restart
docker-compose up -d --build
```

### Database Maintenance
```bash
# Optimize tables
docker-compose exec mysql mysqlcheck -uroot -p --optimize subscription_system

# Check database size
docker-compose exec mysql mysql -uroot -p -e "
SELECT 
    table_schema AS 'Database',
    ROUND(SUM(data_length + index_length) / 1024 / 1024, 2) AS 'Size (MB)'
FROM information_schema.tables 
WHERE table_schema='subscription_system';"
```

### Backup Strategy
```bash
# Automated daily backup script
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
docker-compose exec -T mysql mysqldump -uroot -p$DB_PASSWORD subscription_system > backup_$DATE.sql
# Keep only last 7 days
find . -name "backup_*.sql" -mtime +7 -delete
```

Add to crontab:
```bash
0 2 * * * /path/to/backup-script.sh
```

## 🐛 Troubleshooting

### Container won't start
```bash
# Check logs
docker-compose logs app
docker-compose logs mysql

# Check if ports are already in use
sudo lsof -i :80
sudo lsof -i :3001
sudo lsof -i :3306
```

### Database connection failed
```bash
# Verify MySQL is running
docker-compose exec mysql mysqladmin ping -h localhost -u root -p

# Check environment variables
docker-compose exec app env | grep DB_

# Restart MySQL
docker-compose restart mysql
```

### Frontend not loading
```bash
# Check Nginx status
docker-compose exec app nginx -t

# View Nginx error logs
docker-compose exec app tail -f /var/log/nginx/error.log

# Restart Nginx
docker-compose restart app
```

### Permission issues
```bash
# Fix file permissions
sudo chown -R $USER:$USER .

# Fix volume permissions
docker-compose down
docker volume rm subscription_mysql-data
docker-compose up -d
```

### Out of disk space
```bash
# Clean up unused images and containers
docker system prune -a

# Check disk usage
docker system df

# Remove old volumes
docker volume prune
```

## 📈 Scaling

### Horizontal Scaling

Run multiple app instances behind a load balancer:

```yaml
# docker-compose.yml
services:
  app:
    deploy:
      replicas: 3
      
  nginx-lb:
    image: nginx:alpine
    ports:
      - "80:80"
    volumes:
      - ./nginx-lb.conf:/etc/nginx/nginx.conf
```

### Performance Tuning

**MySQL:**
```yaml
services:
  mysql:
    environment:
      MYSQL_INNODB_BUFFER_POOL_SIZE: 1G
      MYSQL_MAX_CONNECTIONS: 200
```

**Node.js:**
```yaml
services:
  app:
    environment:
      NODE_OPTIONS: "--max-old-space-size=2048"
```

## 🌍 Cloud Deployment

### AWS ECS
```bash
# Build and push to ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <account>.dkr.ecr.us-east-1.amazonaws.com
docker tag subscription-app:latest <account>.dkr.ecr.us-east-1.amazonaws.com/subscription-app:latest
docker push <account>.dkr.ecr.us-east-1.amazonaws.com/subscription-app:latest
```

### Google Cloud Run
```bash
gcloud builds submit --tag gcr.io/PROJECT-ID/subscription-app
gcloud run deploy subscription-app --image gcr.io/PROJECT-ID/subscription-app --platform managed
```

### Azure Container Instances
```bash
az container create --resource-group myResourceGroup \
  --name subscription-app \
  --image subscription-app:latest \
  --ports 80 3001
```

## 📞 Support

For issues or questions:
1. Check logs: `docker-compose logs -f`
2. Verify health: `docker-compose ps`
3. Review this guide
4. Check GitHub issues

## 📄 License

See LICENSE file for details.
