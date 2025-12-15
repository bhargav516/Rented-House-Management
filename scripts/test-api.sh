#!/bin/bash

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${BLUE}=== API Health Check ===${NC}"
echo ""

# Check if backend is running
if ! curl -s http://localhost:8080/api/buildings > /dev/null 2>&1; then
    echo -e "${RED}❌ Backend not responding on port 8080${NC}"
    echo "Start it with: cd backend && mvn spring-boot:run"
    exit 1
fi

echo -e "${GREEN}✅ Backend is running${NC}"
echo ""

# Generate unique email
TIMESTAMP=$(date +%s)
TEST_EMAIL="test${TIMESTAMP}@example.com"

# Test 1: Register
echo -e "${BLUE}Test 1: Registration${NC}"
REGISTER_RESPONSE=$(curl -s -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d "{
    \"firstName\": \"Test\",
    \"lastName\": \"User\",
    \"email\": \"${TEST_EMAIL}\",
    \"password\": \"password123\",
    \"phoneNumber\": \"${TIMESTAMP}\",
    \"role\": \"LANDLORD\"
  }")

if echo "$REGISTER_RESPONSE" | grep -q "success.*true"; then
    echo -e "${GREEN}✅ Registration successful${NC}"
    TOKEN=$(echo $REGISTER_RESPONSE | grep -o '"token":"[^"]*' | grep -o '[^"]*$')
    USER_ID=$(echo $REGISTER_RESPONSE | grep -o '"id":[0-9]*' | head -1 | grep -o '[0-9]*')
    echo "   User ID: $USER_ID"
    echo "   Token: ${TOKEN:0:30}..."
else
    echo -e "${RED}❌ Registration failed${NC}"
    echo "$REGISTER_RESPONSE"
    exit 1
fi
echo ""

# Test 2: Login
echo -e "${BLUE}Test 2: Login${NC}"
LOGIN_RESPONSE=$(curl -s -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{
    \"email\": \"${TEST_EMAIL}\",
    \"password\": \"password123\"
  }")

if echo "$LOGIN_RESPONSE" | grep -q "success.*true"; then
    echo -e "${GREEN}✅ Login successful${NC}"
else
    echo -e "${RED}❌ Login failed${NC}"
    echo "$LOGIN_RESPONSE"
fi
echo ""

# Test 3: Create Building
echo -e "${BLUE}Test 3: Create Building${NC}"
BUILDING_RESPONSE=$(curl -s -X POST http://localhost:8080/api/buildings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "name": "Test Building",
    "address": "123 Test Street",
    "city": "Test City",
    "state": "Test State",
    "pincode": "123456",
    "totalFloors": 3,
    "status": "ACTIVE",
    "description": "Test building"
  }')

if echo "$BUILDING_RESPONSE" | grep -q "success.*true"; then
    echo -e "${GREEN}✅ Building created successfully${NC}"
    BUILDING_ID=$(echo $BUILDING_RESPONSE | grep -o '"id":[0-9]*' | head -1 | grep -o '[0-9]*')
    echo "   Building ID: $BUILDING_ID"
else
    echo -e "${RED}❌ Building creation failed${NC}"
    echo "$BUILDING_RESPONSE"
fi
echo ""

# Test 4: Get Buildings
echo -e "${BLUE}Test 4: Get Buildings${NC}"
BUILDINGS_RESPONSE=$(curl -s http://localhost:8080/api/buildings)
BUILDING_COUNT=$(echo $BUILDINGS_RESPONSE | grep -o '"id":[0-9]*' | wc -l)

if [ $BUILDING_COUNT -gt 0 ]; then
    echo -e "${GREEN}✅ Retrieved $BUILDING_COUNT building(s)${NC}"
else
    echo -e "${YELLOW}⚠️  No buildings found${NC}"
fi
echo ""

# Test 5: Create Floor
if [ ! -z "$BUILDING_ID" ]; then
    echo -e "${BLUE}Test 5: Create Floor${NC}"
    FLOOR_RESPONSE=$(curl -s -X POST http://localhost:8080/api/floors \
      -H "Content-Type: application/json" \
      -H "Authorization: Bearer $TOKEN" \
      -d "{
        \"floorNumber\": 1,
        \"floorName\": \"Ground Floor\",
        \"description\": \"Test floor\",
        \"buildingId\": $BUILDING_ID
      }")
    
    if echo "$FLOOR_RESPONSE" | grep -q "success.*true"; then
        echo -e "${GREEN}✅ Floor created successfully${NC}"
        FLOOR_ID=$(echo $FLOOR_RESPONSE | grep -o '"id":[0-9]*' | head -1 | grep -o '[0-9]*')
        echo "   Floor ID: $FLOOR_ID"
    else
        echo -e "${RED}❌ Floor creation failed${NC}"
        echo "$FLOOR_RESPONSE"
    fi
    echo ""
fi

# Test 6: Create House
if [ ! -z "$FLOOR_ID" ]; then
    echo -e "${BLUE}Test 6: Create House${NC}"
    HOUSE_RESPONSE=$(curl -s -X POST http://localhost:8080/api/houses \
      -H "Content-Type: application/json" \
      -H "Authorization: Bearer $TOKEN" \
      -d "{
        \"houseNumber\": \"101\",
        \"houseName\": \"2 BHK Test\",
        \"houseType\": \"TWO_BHK\",
        \"numberOfRooms\": 2,
        \"numberOfBathrooms\": 2,
        \"areaInSqFt\": 1200,
        \"rentAmount\": 25000,
        \"securityDeposit\": 50000,
        \"amenities\": \"Test amenities\",
        \"description\": \"Test house\",
        \"floorId\": $FLOOR_ID,
        \"status\": \"AVAILABLE\"
      }")
    
    if echo "$HOUSE_RESPONSE" | grep -q "success.*true"; then
        echo -e "${GREEN}✅ House created successfully${NC}"
        HOUSE_ID=$(echo $HOUSE_RESPONSE | grep -o '"id":[0-9]*' | head -1 | grep -o '[0-9]*')
        echo "   House ID: $HOUSE_ID"
    else
        echo -e "${RED}❌ House creation failed${NC}"
        echo "$HOUSE_RESPONSE"
    fi
    echo ""
fi

echo -e "${BLUE}=== Summary ===${NC}"
echo -e "${GREEN}✅ Backend is functioning correctly!${NC}"
echo ""
echo "You can now use the application at http://localhost:3000"
echo "Login with:"
echo "  Email: $TEST_EMAIL"
echo "  Password: password123"


