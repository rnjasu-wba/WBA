#!/bin/bash

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${BLUE}╔═══════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   Subscription Coupon Management System - Docker     ║${NC}"
echo -e "${BLUE}╚═══════════════════════════════════════════════════════╝${NC}"
echo ""

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo -e "${RED}❌ Docker is not installed!${NC}"
    echo "Please install Docker first: https://docs.docker.com/get-docker/"
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo -e "${RED}❌ Docker Compose is not installed!${NC}"
    echo "Please install Docker Compose first: https://docs.docker.com/compose/install/"
    exit 1
fi

echo -e "${GREEN}✅ Docker and Docker Compose are installed${NC}"
echo ""

# Menu
echo "What would you like to do?"
echo "1) 🚀 Start application (first time / full restart)"
echo "2) ▶️  Start application (quick start)"
echo "3) ⏹️  Stop application"
echo "4) 🔄 Restart application"
echo "5) 📊 View logs"
echo "6) 📈 View status"
echo "7) 💾 Backup database"
echo "8) 🗑️  Remove everything (including data)"
echo "9) 🔧 Open MySQL shell"
echo "0) ❌ Exit"
echo ""
read -p "Enter your choice [0-9]: " choice

case $choice in
    1)
        echo -e "${YELLOW}🚀 Building and starting application...${NC}"
        docker-compose down -v
        docker-compose up -d --build
        echo ""
        echo -e "${GREEN}✅ Application is running!${NC}"
        echo ""
        echo "📱 Access URLs:"
        echo "   Frontend: ${BLUE}http://localhost${NC}"
        echo "   QR Scanner: ${BLUE}http://localhost/qr-scanner.html${NC}"
        echo "   API: ${BLUE}http://localhost:3001${NC}"
        echo ""
        echo "View logs: ${YELLOW}docker-compose logs -f${NC}"
        ;;
    2)
        echo -e "${YELLOW}▶️  Starting application...${NC}"
        docker-compose up -d
        echo ""
        echo -e "${GREEN}✅ Application started!${NC}"
        echo ""
        echo "📱 Access URLs:"
        echo "   Frontend: ${BLUE}http://localhost${NC}"
        echo "   QR Scanner: ${BLUE}http://localhost/qr-scanner.html${NC}"
        echo "   API: ${BLUE}http://localhost:3001${NC}"
        ;;
    3)
        echo -e "${YELLOW}⏹️  Stopping application...${NC}"
        docker-compose stop
        echo -e "${GREEN}✅ Application stopped${NC}"
        ;;
    4)
        echo -e "${YELLOW}🔄 Restarting application...${NC}"
        docker-compose restart
        echo -e "${GREEN}✅ Application restarted${NC}"
        ;;
    5)
        echo -e "${BLUE}📊 Showing logs (Ctrl+C to exit)...${NC}"
        docker-compose logs -f
        ;;
    6)
        echo -e "${BLUE}📈 Application Status:${NC}"
        echo ""
        docker-compose ps
        echo ""
        echo -e "${BLUE}💾 Disk Usage:${NC}"
        docker system df
        ;;
    7)
        echo -e "${YELLOW}💾 Backing up database...${NC}"
        BACKUP_FILE="backup_$(date +%Y%m%d_%H%M%S).sql"
        docker-compose exec -T mysql mysqldump -uroot -prootpassword subscription_system > "$BACKUP_FILE"
        echo -e "${GREEN}✅ Database backed up to: $BACKUP_FILE${NC}"
        ;;
    8)
        echo -e "${RED}⚠️  WARNING: This will delete ALL data including database!${NC}"
        read -p "Are you sure? (yes/no): " confirm
        if [ "$confirm" == "yes" ]; then
            echo -e "${YELLOW}🗑️  Removing everything...${NC}"
            docker-compose down -v
            echo -e "${GREEN}✅ Everything removed${NC}"
        else
            echo "Cancelled"
        fi
        ;;
    9)
        echo -e "${BLUE}🔧 Opening MySQL shell...${NC}"
        echo "Password: rootpassword (or your custom password)"
        docker-compose exec mysql mysql -uroot -p subscription_system
        ;;
    0)
        echo "Goodbye!"
        exit 0
        ;;
    *)
        echo -e "${RED}❌ Invalid choice${NC}"
        exit 1
        ;;
esac
