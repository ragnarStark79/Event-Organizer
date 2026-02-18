#!/bin/bash

# Admin & Advanced API Testing Script
BASE_URL="http://127.0.0.1:5000"

# Generate unique timestamp for emails
TIMESTAMP=$(date +%s)

echo "=========================================="
echo "🔐 ADMIN SYSTEM & VALIDATION TESTING"
echo "=========================================="
echo ""
echo "Using unique test emails with timestamp: $TIMESTAMP"
echo ""

# Test 1: Register Admin
echo "👑 TEST 1: Register Admin User"
ADMIN_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/register-admin" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Super Admin",
    "email": "admin_'"$TIMESTAMP"'@eventplatform.com",
    "password": "SecurePass123",
    "admin_secret": "super-secret-admin-key-2026"
  }')
echo "$ADMIN_RESPONSE" | python3 -m json.tool
ADMIN_TOKEN=$(echo "$ADMIN_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin)['access_token'])" 2>/dev/null || echo "")
echo "✅ Admin Token: $ADMIN_TOKEN"
echo ""

# Test 2: Admin Dashboard
echo "📊 TEST 2: Admin Dashboard - Platform Analytics"
curl -s -X GET "$BASE_URL/admin/dashboard" \
  -H "Authorization: Bearer $ADMIN_TOKEN" | python3 -m json.tool
echo ""

# Test 3: Create Organizer for Testing
echo "📝 TEST 3: Create Test Organizer"
ORG_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/register-organizer" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Organizer",
    "email": "organizer_'"$TIMESTAMP"'@test.com",
    "password": "TestPass123",
    "company_name": "Test Events Co"
  }')
echo "$ORG_RESPONSE" | python3 -m json.tool
ORG_TOKEN=$(echo "$ORG_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin)['access_token'])" 2>/dev/null || echo "")
echo ""

# Test 4: List All Organizers
echo "📋 TEST 4: Admin - List All Organizers"
curl -s -X GET "$BASE_URL/admin/organizers?status=pending" \
  -H "Authorization: Bearer $ADMIN_TOKEN" | python3 -m json.tool
echo ""

# Test 5: Approve Organizer
echo "✅ TEST 5: Admin - Approve Organizer"
curl -s -X PUT "$BASE_URL/admin/organizers/1/verify" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"action": "approve"}' | python3 -m json.tool
echo ""

# Test 6: Validation Test - Invalid Email
echo "❌ TEST 6: Validation - Invalid Email Format"
curl -s -X POST "$BASE_URL/auth/register-attendee" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "invalid-email",
    "password": "TestPass123"
  }' | python3 -m json.tool
echo ""

# Test 7: Validation Test - Weak Password
echo "❌ TEST 7: Validation - Weak Password"
curl -s -X POST "$BASE_URL/auth/register-attendee" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "user@test.com",
    "password": "weak"
  }' | python3 -m json.tool
echo ""

# Test 8: Create Event with Validation
echo "🎉 TEST 8: Create Event with Valid Data"
EVENT_RESPONSE=$(curl -s -X POST "$BASE_URL/organizer/events" \
  -H "Authorization: Bearer $ORG_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Music Festival 2026",
    "description": "Amazing music festival with top artists",
    "location": "New York, NY",
    "start_time": "2026-08-15T18:00:00",
    "end_time": "2026-08-15T23:00:00",
    "status": "published"
  }')
echo "$EVENT_RESPONSE" | python3 -m json.tool
EVENT_ID=$(echo "$EVENT_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin)['event_id'])")
echo ""

# Test 9: Invalid Event - Past Date
echo "❌ TEST 9: Validation - Event in Past"
curl -s -X POST "$BASE_URL/organizer/events" \
  -H "Authorization: Bearer $ORG_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Past Event",
    "description": "This should fail",
    "location": "Test City",
    "start_time": "2020-01-15T18:00:00",
    "end_time": "2020-01-15T23:00:00"
  }' | python3 -m json.tool
echo ""

# Test 10: Admin - View All Events
echo "📅 TEST 10: Admin - View All Events Across Platform"
curl -s -X GET "$BASE_URL/admin/events?page=1&per_page=10" \
  -H "Authorization: Bearer $ADMIN_TOKEN" | python3 -m json.tool
echo ""

# Test 11: Admin Analytics
echo "📈 TEST 11: Admin - Platform Analytics"
curl -s -X GET "$BASE_URL/admin/analytics" \
  -H "Authorization: Bearer $ADMIN_TOKEN" | python3 -m json.tool
echo ""

# Test 12: Admin - List Users
echo "👥 TEST 12: Admin - List All Users"
curl -s -X GET "$BASE_URL/admin/users?role=organizer" \
  -H "Authorization: Bearer $ADMIN_TOKEN" | python3 -m json.tool
echo ""

# Test 13: Error Handler - 404
echo "❌ TEST 13: Error Handler - 404 Not Found"
curl -s -X GET "$BASE_URL/nonexistent/route" | python3 -m json.tool
echo ""

# Test 14: Create Ticket with Validation
echo "🎟️  TEST 14: Create Ticket with Valid Data"
curl -s -X POST "$BASE_URL/organizer/events/$EVENT_ID/tickets" \
  -H "Authorization: Bearer $ORG_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "VIP Access",
    "price": 199.99,
    "total_quantity": 100
  }' | python3 -m json.tool
echo ""

# Test 15: Invalid Ticket - Negative Price
echo "❌ TEST 15: Validation - Negative Ticket Price"
curl -s -X POST "$BASE_URL/organizer/events/$EVENT_ID/tickets" \
  -H "Authorization: Bearer $ORG_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Invalid Ticket",
    "price": -50,
    "total_quantity": 100
  }' | python3 -m json.tool
echo ""

echo "=========================================="
echo "✅ ADMIN & VALIDATION TESTS COMPLETED!"
echo "=========================================="
