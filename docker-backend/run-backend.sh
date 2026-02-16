#!/bin/bash

# Run Backend Container
echo "=========================================="
echo "Running WBA Backend Container"
echo "=========================================="

# Check if container already exists
if [ "$(docker ps -aq -f name=wba-backend)" ]; then
    echo "Removing existing wba-backend container..."
    docker rm -f wba-backend
fi

# Create volumes if they don't exist
docker volume create wba-mysql-data 2>/dev/null
docker volume create wba-backend-uploads 2>/dev/null
docker volume create wba-backend-logs 2>/dev/null

echo ""
echo "Starting backend container..."
docker run -d \
    --name wba-backend \
    -p 3002:3002 \
    -p 3306:3306 \
    -v wba-mysql-data:/var/lib/mysql \
    -v wba-backend-uploads:/app/uploads \
    -v wba-backend-logs:/var/log \
    --restart unless-stopped \
    wba-backend:latest

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Backend container started successfully!"
    echo ""
    echo "Container name: wba-backend"
    echo "Backend API:    http://localhost:3002"
    echo "MySQL:          localhost:3306"
    echo ""
    echo "Waiting for services to start..."
    echo "This may take 60-90 seconds..."
    echo ""
    echo "To check logs:"
    echo "  docker logs -f wba-backend"
    echo ""
    echo "To check status:"
    echo "  docker ps | grep wba-backend"
    echo ""
    echo "To test backend:"
    echo "  curl http://localhost:3002/health"
    echo ""
    echo "Default MySQL credentials:"
    echo "  User: root"
    echo "  Password: wba2026"
    echo "  Database: subscription_system"
else
    echo ""
    echo "❌ Failed to start backend container!"
    exit 1
fi
