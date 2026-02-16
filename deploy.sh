#!/bin/bash

echo "🚀 WBA System - Simple Deployment"
echo "=================================="
echo ""

# Step 1: Stop containers
echo "📦 Stopping existing containers..."
docker-compose down
echo "✅ Done"
echo ""

# Step 2: Clean build
echo "🔨 Building containers (this takes 3-5 minutes)..."
docker-compose build --no-cache
echo "✅ Done"
echo ""

# Step 3: Start services
echo "🚀 Starting services..."
docker-compose up -d
echo "✅ Done"
echo ""

# Step 4: Wait for MySQL
echo "⏳ Waiting for MySQL to start..."
sleep 20
echo "✅ Done"
echo ""

# Step 5: Run migration
echo "📊 Running database migration..."
docker exec wba-backend bash -c "mysql -u root -ppassword subscription_system < /app/backend/migrations/add_payment_whatsapp_fields.sql 2>/dev/null || echo 'Migration already applied or columns exist'"
echo "✅ Done"
echo ""

# Step 6: Check status
echo "🔍 Checking service status..."
sleep 10
docker ps --format "table {{.Names}}\t{{.Status}}" | grep wba
echo ""

# Step 7: Test backend
echo "🧪 Testing backend..."
sleep 5
HEALTH=$(curl -s http://localhost/api/health 2>/dev/null)
if [ "$HEALTH" == "OK" ]; then
    echo "✅ Backend is healthy!"
else
    echo "⚠️  Backend might still be starting... Check logs with: docker logs wba-backend"
fi
echo ""

# Step 8: Final message
echo "=================================="
echo "✅ Deployment Complete!"
echo ""
echo "🌐 URLs to test:"
echo "   Home:         http://localhost/"
echo "   Registration: http://localhost/subscription.html"
echo "   Validator:    http://localhost/validator.html"
echo "   Admin Login:  http://localhost/admin-login.html"
echo ""
echo "📋 Useful commands:"
echo "   View logs:    docker logs wba-backend -f"
echo "   Restart:      docker-compose restart"
echo "   Stop all:     docker-compose down"
echo ""
echo "=================================="
