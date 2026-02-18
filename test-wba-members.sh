#!/bin/bash
# Test script to check WBA members data

echo "=== Testing WBA Members API ==="
echo ""

echo "1. Check if backend is running:"
curl -s http://localhost:4000/health || echo "Backend not responding"
echo ""
echo ""

echo "2. Check database for WBA members (wba_member=1):"
docker exec -i wba-backend mysql -u root -pwba2026 subscription_system -e "
SELECT COUNT(*) AS total_wba_members 
FROM subscriptions 
WHERE wba_member = 1;
" 2>/dev/null
echo ""

echo "3. Show actual WBA member records:"
docker exec -i wba-backend mysql -u root -pwba2026 subscription_system -e "
SELECT id, name, flat_number, total_amount, wba_member 
FROM subscriptions 
WHERE wba_member = 1 
LIMIT 5;
" 2>/dev/null
echo ""

echo "4. Test /api/wba/members endpoint (no auth - should fail):"
curl -s http://localhost:4000/api/wba/members | head -100
echo ""
echo ""

echo "5. Get a fresh admin token:"
TOKEN=$(curl -s -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}' | grep -o '"token":"[^"]*"' | cut -d'"' -f4)

if [ -z "$TOKEN" ]; then
  echo "Failed to get token - check login credentials"
else
  echo "Token obtained: ${TOKEN:0:30}..."
  echo ""
  
  echo "6. Test /api/wba/members with auth token:"
  curl -s http://localhost:4000/api/wba/members \
    -H "Authorization: Bearer $TOKEN" | head -200
  echo ""
  echo ""
  
  echo "7. Test /api/wba/stats with auth token:"
  curl -s http://localhost:4000/api/wba/stats \
    -H "Authorization: Bearer $TOKEN"
  echo ""
fi
