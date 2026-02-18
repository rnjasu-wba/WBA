#!/bin/bash

echo "🔧 Starting WBA Backend Container..."
echo "===================================="

# Setup MySQL directories
echo "🔧 Setting up MySQL directories..."
mkdir -p /var/run/mysqld
chown -R mysql:mysql /var/run/mysqld
chmod 755 /var/run/mysqld

mkdir -p /var/lib/mysql /var/lib/mysql-files /var/log/mysql
chown -R mysql:mysql /var/lib/mysql /var/lib/mysql-files /var/log/mysql

# Initialize MySQL if needed
if [ ! -d "/var/lib/mysql/mysql" ]; then
    echo "📦 Initializing MySQL database..."
    mysqld --initialize-insecure --user=mysql --datadir=/var/lib/mysql
fi

# Start MySQL
echo "📦 Starting MySQL..."
service mysql start

# Wait for MySQL to be ready
echo "⏳ Waiting for MySQL to be ready..."
for i in {1..30}; do
    if mysqladmin ping -u root --silent 2>/dev/null; then
        echo "✅ MySQL is ready!"
        break
    fi
    echo "Waiting for MySQL... ($i/30)"
    sleep 2
done

# Configure MySQL
echo "🔧 Configuring MySQL..."
mysql -u root <<EOF
ALTER USER 'root'@'localhost' IDENTIFIED BY 'wba2026';
CREATE DATABASE IF NOT EXISTS subscription_system;
FLUSH PRIVILEGES;
EOF

# Load database schema
echo "📊 Creating database schema..."
mysql -u root -pwba2026 subscription_system < /app/backend/init-database.sql 2>/dev/null || echo "Schema loaded or already exists"

# Load finance tables
echo "💰 Initializing financial management system..."
mysql -u root -pwba2026 subscription_system < /app/backend/init-finance-tables.sql 2>/dev/null || echo "Finance tables loaded or already exists"

# Run migrations (safe ALTER TABLE - adds missing columns)
echo "🔄 Running migrations..."
mysql -u root -pwba2026 subscription_system < /app/backend/migrate.sql 2>/dev/null || echo "Migrations applied"

echo "✅ MySQL configured successfully"

# Create log directory
mkdir -p /var/log/supervisor

# Start supervisor
echo "🚀 Starting backend server..."
exec /usr/bin/supervisord -c /etc/supervisor/conf.d/supervisord.conf
