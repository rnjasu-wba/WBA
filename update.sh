#!/bin/bash
# ============================================================
#  WBA — Hot-update script (no rebuild needed)
#  Copies changed files directly into running containers
# ============================================================
RED='\033[0;31m'; GREEN='\033[0;32m'; BLUE='\033[0;34m'; NC='\033[0m'
info()    { echo -e "${BLUE}[INFO]${NC} $1"; }
success() { echo -e "${GREEN}[OK]${NC} $1"; }
error()   { echo -e "${RED}[ERROR]${NC} $1"; }

echo ""
echo "╔══════════════════════════════════════════════╗"
echo "║      WBA Hot-Update (no rebuild)            ║"
echo "╚══════════════════════════════════════════════╝"
echo ""

info "Copying backend server.js..."
docker cp backend/server.js wba-backend:/app/backend/server.js && success "server.js updated"

info "Copying frontend HTML files..."
for f in frontend/public/*.html; do
    docker cp "$f" wba-frontend:/usr/share/nginx/html/ 2>/dev/null && echo "  ✓ $f"
done

info "Copying JS files..."
for f in frontend/public/js/*.js; do
    docker cp "$f" wba-frontend:/usr/share/nginx/html/js/ 2>/dev/null && echo "  ✓ $f"
done

info "Restarting backend process..."
docker restart wba-backend

info "Waiting for backend..."
for i in $(seq 1 15); do
    if curl -sf http://localhost:4000/health >/dev/null 2>&1; then
        success "Backend restarted and healthy!"
        break
    fi
    sleep 2
done

echo ""
success "Hot-update complete! No rebuild was needed."
echo ""
