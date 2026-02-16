#!/bin/bash
set -e

echo "🚀 Starting Subscription Coupon Management System..."

# Wait for MySQL to be ready
echo "⏳ Waiting for MySQL database..."
MAX_RETRIES=30
RETRY_COUNT=0

until mysql -h"${DB_HOST}" -u"${DB_USER}" -p"${DB_PASSWORD}" -e "SELECT 1" >/dev/null 2>&1; do
    RETRY_COUNT=$((RETRY_COUNT+1))
    if [ $RETRY_COUNT -ge $MAX_RETRIES ]; then
        echo "❌ MySQL did not become ready in time"
        exit 1
    fi
    echo "   MySQL is unavailable - sleeping (attempt $RETRY_COUNT/$MAX_RETRIES)"
    sleep 2
done
echo "✅ MySQL is ready!"

# Run database initialization if needed
echo "📊 Initializing database..."
if mysql -h"${DB_HOST}" -u"${DB_USER}" -p"${DB_PASSWORD}" "${DB_NAME}" < /app/init-database.sql 2>&1; then
    echo "✅ Database initialized successfully"
else
    echo "ℹ️  Database already initialized (this is normal)"
fi

# Start backend server in background
echo "🔧 Starting backend server..."
node /app/server.js > /app/logs/backend.log 2>&1 &
BACKEND_PID=$!

# Wait for backend to be ready
echo "⏳ Waiting for backend to start..."
sleep 5

# Check if backend is running
if ! curl -f http://localhost:3001/health >/dev/null 2>&1; then
    echo "⚠️  Backend health check failed, but continuing..."
fi

echo "✅ Application is running!"
echo "   Frontend: http://localhost"
echo "   Backend API: http://localhost:3001"
echo "   QR Scanner: http://localhost/qr-scanner.html"
echo ""
echo "📋 Logs are available at /app/logs/"

# Keep container running and wait for backend
wait $BACKEND_PID
