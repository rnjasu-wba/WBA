#!/bin/bash
# ============================================================
#  WBA Subscription System — Deployment Script
#  Usage: bash deploy.sh
# ============================================================
set -e

RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'; BLUE='\033[0;34m'; NC='\033[0m'
info()    { echo -e "${BLUE}[INFO]${NC} $1"; }
success() { echo -e "${GREEN}[OK]${NC} $1"; }
warn()    { echo -e "${YELLOW}[WARN]${NC} $1"; }
error()   { echo -e "${RED}[ERROR]${NC} $1"; exit 1; }

echo ""
echo "╔══════════════════════════════════════════════╗"
echo "║   WBA Subscription System — Deploy v2.0     ║"
echo "╚══════════════════════════════════════════════╝"
echo ""

# Check Docker
command -v docker >/dev/null 2>&1 || error "Docker not found. Please install Docker first."
command -v docker compose >/dev/null 2>&1 || docker-compose --version >/dev/null 2>&1 || error "Docker Compose not found."

# Detect compose command
if docker compose version >/dev/null 2>&1; then
  COMPOSE="docker compose"
else
  COMPOSE="docker-compose"
fi

info "Using: $COMPOSE"

# Stop existing containers
info "Stopping existing containers..."
$COMPOSE down 2>/dev/null || true
success "Containers stopped"

# Build images
info "Building Docker images (this may take 2–5 minutes on first run)..."
$COMPOSE build --no-cache
success "Images built"

# Start containers
info "Starting containers..."
$COMPOSE up -d
success "Containers started"

# Wait for backend health
info "Waiting for backend to be ready..."
for i in $(seq 1 30); do
    if curl -sf http://localhost:4000/health >/dev/null 2>&1; then
        success "Backend is ready!"
        break
    fi
    if [ $i -eq 30 ]; then
        warn "Backend health check timed out — check logs: docker logs wba-backend"
    fi
    sleep 3
done

echo ""
echo "╔══════════════════════════════════════════════╗"
echo "║            Deployment Complete! 🎉           ║"
echo "╠══════════════════════════════════════════════╣"
echo "║  Frontend:    http://localhost               ║"
echo "║  Registration:http://localhost/home.html     ║"
echo "║  Admin:       http://localhost/admin-login   ║"
echo "║  Executive:   http://localhost/executive-    ║"
echo "║               dashboard.html                ║"
echo "║  Validator:   http://localhost/validator     ║"
echo "║  Backend API: http://localhost:4000/health   ║"
echo "╠══════════════════════════════════════════════╣"
echo "║  Default Login:  admin / admin123            ║"
echo "║  ⚠️  Change password after first login!      ║"
echo "╚══════════════════════════════════════════════╝"
echo ""
