#!/bin/bash

# Build Frontend Container
echo "=========================================="
echo "Building WBA Frontend Container"
echo "=========================================="

cd "$(dirname "$0")"

# Build frontend image
echo "Building frontend Docker image..."
echo "This may take several minutes..."
docker build -f Dockerfile.frontend -t wba-frontend:latest ..

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Frontend image built successfully!"
    echo ""
    echo "To run the frontend container:"
    echo "  ./run-frontend.sh"
    echo ""
    echo "Or manually:"
    echo "  docker run -d --name wba-frontend -p 80:80 --link wba-backend:backend wba-frontend:latest"
else
    echo ""
    echo "❌ Frontend build failed!"
    exit 1
fi
