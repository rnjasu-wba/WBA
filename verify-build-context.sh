#!/bin/bash

# Docker Build Context Verification Script
# Run this from wba-subscription-system directory

set -e

echo "🔍 Verifying Docker build context for all-in-one container..."
echo ""

# Check current directory
if [ ! -d "docker-allinone" ]; then
    echo "❌ Error: docker-allinone directory not found!"
    echo "Please run this script from wba-subscription-system directory"
    exit 1
fi

echo "📁 Current directory: $(pwd)"
echo ""

# Check required directories
echo "📋 Checking required directories..."
REQUIRED_DIRS=(
    "frontend"
    "frontend/src"
    "frontend/src/components"
    "frontend/public"
    "backend"
    "docker-allinone"
)

for dir in "${REQUIRED_DIRS[@]}"; do
    if [ -d "$dir" ]; then
        echo "  ✅ $dir"
    else
        echo "  ❌ $dir - NOT FOUND!"
        exit 1
    fi
done

echo ""
echo "📋 Checking required files..."

# Check required files with their full paths
REQUIRED_FILES=(
    "frontend/package.json"
    "frontend/src/components/SubscriptionApp.jsx"
    "frontend/src/components/CouponValidator.jsx"
    "frontend/src/App.js"
    "frontend/src/index.js"
    "frontend/public/qr-scanner.html"
    "frontend/public/index.html"
    "backend/package.json"
    "backend/server.js"
    "backend/init-database.sql"
    "docker-allinone/Dockerfile.allinone"
    "docker-allinone/startup-allinone.sh"
    "docker-allinone/supervisord-allinone.conf"
    "docker-allinone/nginx-allinone.conf"
)

ALL_FOUND=true
for file in "${REQUIRED_FILES[@]}"; do
    if [ -f "$file" ]; then
        echo "  ✅ $file"
    else
        echo "  ❌ $file - NOT FOUND!"
        ALL_FOUND=false
    fi
done

echo ""

if [ "$ALL_FOUND" = false ]; then
    echo "❌ Some files are missing. Please check the errors above."
    exit 1
fi

# Check file permissions
echo "📋 Checking file permissions..."
if [ -x "docker-allinone/startup-allinone.sh" ]; then
    echo "  ✅ startup-allinone.sh is executable"
else
    echo "  ⚠️  startup-allinone.sh is not executable (Docker will handle this)"
fi

if [ -x "docker-allinone/build-allinone.sh" ]; then
    echo "  ✅ build-allinone.sh is executable"
else
    echo "  ⚠️  Making build-allinone.sh executable..."
    chmod +x docker-allinone/build-allinone.sh
fi

echo ""
echo "✅ All required files found!"
echo ""
echo "🚀 Ready to build! You can now run:"
echo ""
echo "   cd docker-allinone"
echo "   ./build-allinone.sh"
echo "   # Select: 10) Build and run (quick start)"
echo ""
echo "Or build directly:"
echo ""
echo "   docker build -f docker-allinone/Dockerfile.allinone -t wba-allinone ."
echo ""
