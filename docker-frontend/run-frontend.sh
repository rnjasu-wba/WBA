#!/bin/bash

# Run Frontend Container
echo "=========================================="
echo "Running WBA Frontend Container"
echo "=========================================="

# Check if backend is running
if [ ! "$(docker ps -q -f name=wba-backend)" ]; then
    echo "⚠️  WARNING: Backend container 'wba-backend' is not running!"
    echo "Frontend will not be able to connect to backend API."
    echo ""
    read -p "Do you want to continue anyway? (y/N): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "Cancelled. Please start backend first:"
        echo "  cd docker-backend && ./run-backend.sh"
        exit 1
    fi
fi

# Check if container already exists
if [ "$(docker ps -aq -f name=wba-frontend)" ]; then
    echo "Removing existing wba-frontend container..."
    docker rm -f wba-frontend
fi

echo ""
echo "Starting frontend container..."

# Check if using Docker Compose network or linking
if docker network ls | grep -q wba-network; then
    echo "Using existing wba-network..."
    docker run -d \
        --name wba-frontend \
        --network wba-network \
        -p 80:80 \
        --restart unless-stopped \
        wba-frontend:latest
else
    echo "Using container linking..."
    docker run -d \
        --name wba-frontend \
        --link wba-backend:backend \
        -p 80:80 \
        --restart unless-stopped \
        wba-frontend:latest
fi

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Frontend container started successfully!"
    echo ""
    echo "Container name: wba-frontend"
    echo "Web Interface:  http://localhost"
    echo ""
    echo "Available pages:"
    echo "  Home:           http://localhost"
    echo "  Admin Login:    http://localhost/admin-login.html"
    echo "  Validator:      http://localhost/validator.html"
    echo ""
    echo "To check logs:"
    echo "  docker logs -f wba-frontend"
    echo ""
    echo "To check status:"
    echo "  docker ps | grep wba-frontend"
else
    echo ""
    echo "❌ Failed to start frontend container!"
    exit 1
fi
