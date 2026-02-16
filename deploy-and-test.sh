#!/bin/bash

echo "🚀 WBA System - Complete Deployment & Diagnostic Script"
echo "========================================================"
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Step 1: Stop existing containers
echo "📦 Step 1: Stopping existing containers..."
docker-compose down 2>/dev/null
echo "✅ Done"
echo ""

# Step 2: Remove old containers and images (optional, thorough clean)
echo "🧹 Step 2: Cleaning up old containers..."
docker-compose rm -f 2>/dev/null
echo "✅ Done"
echo ""

# Step 3: Build and start
echo "🔨 Step 3: Building containers (this takes 2-3 minutes)..."
docker-compose up -d --build

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Build failed! Check errors above.${NC}"
    exit 1
fi
echo "✅ Done"
echo ""

# Step 4: Wait for containers to start
echo "⏳ Step 4: Waiting for containers to start..."
sleep 15
echo "✅ Done"
echo ""

# Step 5: Check container status
echo "🔍 Step 5: Checking container status..."
docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}" | grep wba
echo ""

# Step 6: Verify files in container
echo "📁 Step 6: Verifying files in frontend container..."
echo ""
echo "HTML Files:"
docker exec wba-frontend ls -lh /usr/share/nginx/html/*.html 2>/dev/null | awk '{print $9, $5}'

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Cannot access frontend container!${NC}"
    echo "Run: docker logs wba-frontend"
    exit 1
fi
echo ""

echo "JS Files:"
docker exec wba-frontend ls -lh /usr/share/nginx/html/js/ 2>/dev/null | awk '{print $9, $5}'
echo ""

echo "Logo:"
docker exec wba-frontend ls -lh /usr/share/nginx/html/wba-logo.png 2>/dev/null | awk '{print $9, $5}'
echo ""

# Step 7: Test nginx configuration
echo "⚙️  Step 7: Testing nginx configuration..."
docker exec wba-frontend nginx -t

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Nginx config has errors!${NC}"
    exit 1
fi
echo "✅ Nginx config is valid"
echo ""

# Step 8: Test URLs
echo "🌐 Step 8: Testing URLs..."
echo ""

test_url() {
    local url=$1
    local name=$2
    
    response=$(curl -s -o /dev/null -w "%{http_code}" "http://localhost${url}")
    
    if [ "$response" = "200" ]; then
        echo -e "${GREEN}✅${NC} $name: http://localhost${url} (HTTP $response)"
    else
        echo -e "${RED}❌${NC} $name: http://localhost${url} (HTTP $response)"
    fi
}

test_url "/" "Root"
test_url "/home" "Home"
test_url "/home.html" "Home (direct)"
test_url "/register" "Register"
test_url "/register.html" "Register (direct)"
test_url "/diagnostic.html" "Diagnostic"
test_url "/validator.html" "Validator"
test_url "/admin-login.html" "Admin Login"
test_url "/api/health" "Backend API"

echo ""

# Step 9: Show logs
echo "📋 Step 9: Recent frontend logs..."
docker logs wba-frontend --tail 20
echo ""

# Step 10: Final instructions
echo "========================================================"
echo "✅ Deployment Complete!"
echo ""
echo "🌐 Test URLs in your browser:"
echo ""
echo "   Home Page:       http://localhost/"
echo "   Diagnostic:      http://localhost/diagnostic.html"
echo "   Register:        http://localhost/register"
echo "   Validator:       http://localhost/validator.html"
echo "   Admin Login:     http://localhost/admin-login.html"
echo ""
echo "🔍 If pages don't load:"
echo "   1. Check: http://localhost/diagnostic.html"
echo "   2. View logs: docker logs wba-frontend"
echo "   3. Restart: docker-compose restart wba-frontend"
echo ""
echo "📞 Debug commands:"
echo "   - Container status: docker ps"
echo "   - Frontend logs: docker logs wba-frontend"
echo "   - Backend logs: docker logs wba-backend"
echo "   - Nginx config: docker exec wba-frontend cat /etc/nginx/conf.d/default.conf"
echo "   - List files: docker exec wba-frontend ls -la /usr/share/nginx/html/"
echo ""
echo "========================================================"
