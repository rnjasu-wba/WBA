#!/bin/bash

# Build Backend Container
echo "=========================================="
echo "Building WBA Backend Container"
echo "=========================================="

cd "$(dirname "$0")"

# Build backend image
echo "Building backend Docker image..."
docker build -f Dockerfile.backend -t wba-backend:latest ..

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Backend image built successfully!"
    echo ""
    echo "To run the backend container:"
    echo "  ./run-backend.sh"
    echo ""
    echo "Or manually:"
    echo "  docker run -d --name wba-backend -p 3002:3002 -p 3306:3306 wba-backend:latest"
else
    echo ""
    echo "❌ Backend build failed!"
    exit 1
fi
