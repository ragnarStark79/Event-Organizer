#!/bin/bash

# API Testing Script for Event Management Platform
# Base URL
BASE_URL="http://127.0.0.1:5000"

# Generate unique emails using timestamp
TIMESTAMP=$(date +%s)
ORGANIZER_EMAIL="organizer_${TIMESTAMP}@test.com"
ATTENDEE_EMAIL="attendee_${TIMESTAMP}@test.com"

echo "=========================================="
echo "🚀 TESTING EVENT MANAGEMENT PLATFORM API"
echo "=========================================="
echo "Using unique test emails:"
echo "Organizer: $ORGANIZER_EMAIL"
echo "Attendee: $ATTENDEE_EMAIL"
echo ""

# Test 1: Register Organizer
echo "📝 TEST 1: Register Organizer"
ORGANIZER_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/register-organizer" \
  -H "Content-Type: application/json" \
  -d "{
    \"name\": \"John Doe\",
    \"email\": \"$ORGANIZER_EMAIL\",
    \"password\": \"TestPass123\",
    \"company_name\": \"EventPro Inc\"
  }")
echo "$ORGANIZER_RESPONSE" | python3 -m json.tool

# Check if registration was successful
if echo "$ORGANIZER_RESPONSE" | python3 -c "import sys, json; data=json.load(sys.stdin); sys.exit(0 if 'access_token' in data else 1)"; then
    ORGANIZER_TOKEN=$(echo "$ORGANIZER_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin)['access_token'])")
    echo "✅ Organizer Token obtained"
else
    echo "❌ Failed to register organizer"
    exit 1
fi
echo ""

# Test 2: Register Attendee
echo "📝 TEST 2: Register Attendee"
ATTENDEE_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/register-attendee" \
  -H "Content-Type: application/json" \
  -d "{
    \"name\": \"Jane Smith\",
    \"email\": \"$ATTENDEE_EMAIL\",
    \"password\": \"TestPass123\"
  }")
echo "$ATTENDEE_RESPONSE" | python3 -m json.tool

# Check if registration was successful
if echo "$ATTENDEE_RESPONSE" | python3 -c "import sys, json; data=json.load(sys.stdin); sys.exit(0 if 'access_token' in data else 1)"; then
    ATTENDEE_TOKEN=$(echo "$ATTENDEE_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin)['access_token'])")
    echo "✅ Attendee Token obtained"
else
    echo "❌ Failed to register attendee"
    exit 1
fi
echo ""

# Test 3: Organizer Dashboard
echo "📊 TEST 3: Organizer Dashboard"
curl -s -X GET "$BASE_URL/organizer/dashboard" \
  -H "Authorization: Bearer $ORGANIZER_TOKEN" | python3 -m json.tool
echo ""

# Test 4: Create Event (Draft)
echo "🎉 TEST 4: Create Event (Draft)"
EVENT_RESPONSE=$(curl -s -X POST "$BASE_URL/organizer/events" \
  -H "Authorization: Bearer $ORGANIZER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Tech Conference 2026",
    "description": "Annual technology conference with amazing speakers",
    "location": "San Francisco, CA",
    "start_time": "2026-06-15T09:00:00",
    "end_time": "2026-06-15T18:00:00",
    "status": "draft"
  }')
echo "$EVENT_RESPONSE" | python3 -m json.tool

if echo "$EVENT_RESPONSE" | python3 -c "import sys, json; data=json.load(sys.stdin); sys.exit(0 if 'event_id' in data else 1)"; then
    EVENT_ID=$(echo "$EVENT_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin)['event_id'])")
    echo "✅ Event ID: $EVENT_ID"
else
    echo "❌ Failed to create event"
    exit 1
fi
echo ""

# Test 5: Create VIP Ticket
echo "🎟️  TEST 5: Create VIP Ticket"
TICKET_VIP=$(curl -s -X POST "$BASE_URL/organizer/events/$EVENT_ID/tickets" \
  -H "Authorization: Bearer $ORGANIZER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "VIP Pass",
    "price": 299.99,
    "total_quantity": 50
  }')
echo "$TICKET_VIP" | python3 -m json.tool

if echo "$TICKET_VIP" | python3 -c "import sys, json; data=json.load(sys.stdin); sys.exit(0 if 'ticket_id' in data else 1)"; then
    TICKET_VIP_ID=$(echo "$TICKET_VIP" | python3 -c "import sys, json; print(json.load(sys.stdin)['ticket_id'])")
    echo "✅ VIP Ticket ID: $TICKET_VIP_ID"
else
    echo "❌ Failed to create VIP ticket"
    exit 1
fi
echo ""

# Test 6: Create Regular Ticket
echo "🎟️  TEST 6: Create Regular Ticket"
TICKET_REGULAR=$(curl -s -X POST "$BASE_URL/organizer/events/$EVENT_ID/tickets" \
  -H "Authorization: Bearer $ORGANIZER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Regular Pass",
    "price": 99.99,
    "total_quantity": 200
  }')
echo "$TICKET_REGULAR" | python3 -m json.tool
echo ""

# Test 7: Get Organizer's Events
echo "📋 TEST 7: Get Organizer Events"
curl -s -X GET "$BASE_URL/organizer/events" \
  -H "Authorization: Bearer $ORGANIZER_TOKEN" | python3 -m json.tool
echo ""

# Test 8: Publish Event
echo "✨ TEST 8: Publish Event"
curl -s -X PUT "$BASE_URL/organizer/events/$EVENT_ID" \
  -H "Authorization: Bearer $ORGANIZER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status": "published"}' | python3 -m json.tool
echo ""

# Test 9: Public API - List Events
echo "🌐 TEST 9: Public API - List Published Events"
curl -s -X GET "$BASE_URL/public/events?page=1&per_page=10" | python3 -m json.tool
echo ""

# Test 10: Public API - Get Event Details
echo "🔍 TEST 10: Public API - Get Event Details"
curl -s -X GET "$BASE_URL/public/events/$EVENT_ID" | python3 -m json.tool
echo ""

# Test 11: Public API - Get Event Tickets
echo "🎫 TEST 11: Public API - Get Event Tickets"
curl -s -X GET "$BASE_URL/public/events/$EVENT_ID/tickets" | python3 -m json.tool
echo ""

# Test 12: Search Events
echo "🔎 TEST 12: Search Events by Location"
curl -s -X GET "$BASE_URL/public/events/search?location=San%20Francisco" | python3 -m json.tool
echo ""

# Test 13: Attendee Dashboard
echo "👤 TEST 13: Attendee Dashboard"
DASHBOARD_RESPONSE=$(curl -s -X GET "$BASE_URL/attendee/dashboard" \
  -H "Authorization: Bearer $ATTENDEE_TOKEN")
echo "$DASHBOARD_RESPONSE" | python3 -m json.tool
echo ""

# Test 14: Book Event
echo "🎟️  TEST 14: Book Event Ticket"
BOOKING_RESPONSE=$(curl -s -X POST "$BASE_URL/attendee/book" \
  -H "Authorization: Bearer $ATTENDEE_TOKEN" \
  -H "Content-Type: application/json" \
  -d "{
    \"ticket_id\": $TICKET_VIP_ID,
    \"quantity\": 2
  }")
echo "$BOOKING_RESPONSE" | python3 -m json.tool

if echo "$BOOKING_RESPONSE" | python3 -c "import sys, json; data=json.load(sys.stdin); sys.exit(0 if 'booking_id' in data else 1)"; then
    BOOKING_ID=$(echo "$BOOKING_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin)['booking_id'])")
    echo "✅ Booking ID: $BOOKING_ID"
else
    echo "❌ Failed to create booking"
    BOOKING_ID=""
fi
echo ""

# Test 15: Get Attendee Bookings
echo "📜 TEST 15: Get Attendee Bookings"
curl -s -X GET "$BASE_URL/attendee/bookings" \
  -H "Authorization: Bearer $ATTENDEE_TOKEN" | python3 -m json.tool
echo ""

# Test 16: Cancel Booking
if [ -n "$BOOKING_ID" ]; then
    echo "❌ TEST 16: Cancel Booking"
    curl -s -X PUT "$BASE_URL/attendee/bookings/$BOOKING_ID/cancel" \
      -H "Authorization: Bearer $ATTENDEE_TOKEN" | python3 -m json.tool
    echo ""
else
    echo "⚠️  TEST 16: Skipped (no booking ID)"
    echo ""
fi

echo "=========================================="
echo "✅ ALL API TESTS COMPLETED!"
echo "=========================================="
echo ""
echo "📊 Test Summary:"
echo "   Organizer: $ORGANIZER_EMAIL"
echo "   Attendee: $ATTENDEE_EMAIL"
echo "   Event ID: $EVENT_ID"
if [ -n "$BOOKING_ID" ]; then
    echo "   Booking ID: $BOOKING_ID"
fi
echo "=========================================="
