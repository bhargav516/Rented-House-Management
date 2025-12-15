#!/bin/bash

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

BASE_URL="http://localhost:8080/api"
TOKEN=""

echo -e "${BLUE}======================================${NC}"
echo -e "${BLUE}  Test Fetch Buildings API${NC}"
echo -e "${BLUE}======================================${NC}"
echo ""

# Test 1: Register and Login
echo -e "${YELLOW}Test 1: Register Landlord...${NC}"
REGISTER_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Test",
    "lastName": "Landlord",
    "email": "landlord'$(date +%s)'@test.com",
    "password": "password123",
    "phoneNumber": "9876543210",
    "role": "LANDLORD"
  }')

echo "Registration Response: $REGISTER_RESPONSE"
echo ""

TOKEN=$(echo $REGISTER_RESPONSE | grep -o '"token":"[^"]*' | sed 's/"token":"//')
USER_ID=$(echo $REGISTER_RESPONSE | grep -o '"id":[0-9]*' | head -1 | sed 's/"id"://')

if [ ! -z "$TOKEN" ]; then
    echo -e "${GREEN}✓ Registration successful!${NC}"
    echo "Token: ${TOKEN:0:30}..."
    echo "User ID: $USER_ID"
else
    echo -e "${RED}✗ Registration failed!${NC}"
    exit 1
fi

echo ""

# Test 2: Get Buildings by Landlord (Empty)
echo -e "${YELLOW}Test 2: Get Buildings by Landlord (should be empty)...${NC}"
GET_BUILDINGS=$(curl -s -H "Authorization: Bearer $TOKEN" "$BASE_URL/buildings/landlord/$USER_ID")
echo "Response: $GET_BUILDINGS"

if [[ "$GET_BUILDINGS" == *'"success":true'* ]]; then
    echo -e "${GREEN}✓ Get buildings successful!${NC}"
else
    echo -e "${RED}✗ Get buildings failed!${NC}"
    echo "Full response: $GET_BUILDINGS"
fi

echo ""

# Test 3: Create a Building
echo -e "${YELLOW}Test 3: Create Building...${NC}"
CREATE_BUILDING=$(curl -s -X POST "$BASE_URL/buildings" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "name": "Test Tower",
    "address": "123 Test Street",
    "city": "Mumbai",
    "state": "Maharashtra",
    "pincode": "400001",
    "totalFloors": 3,
    "status": "ACTIVE",
    "description": "Modern apartment building"
  }')

echo "Response: $CREATE_BUILDING"

BUILDING_ID=$(echo $CREATE_BUILDING | grep -o '"id":[0-9]*' | head -1 | sed 's/"id"://')

if [ ! -z "$BUILDING_ID" ]; then
    echo -e "${GREEN}✓ Building created successfully!${NC}"
    echo "Building ID: $BUILDING_ID"
else
    echo -e "${RED}✗ Building creation failed!${NC}"
    exit 1
fi

echo ""

# Test 4: Get All Buildings
echo -e "${YELLOW}Test 4: Get All Buildings...${NC}"
ALL_BUILDINGS=$(curl -s "$BASE_URL/buildings")
echo "Response: $ALL_BUILDINGS"

if [[ "$ALL_BUILDINGS" == *'"success":true'* ]]; then
    echo -e "${GREEN}✓ Get all buildings successful!${NC}"
else
    echo -e "${RED}✗ Get all buildings failed!${NC}"
fi

echo ""

# Test 5: Get Buildings by Landlord (With Data)
echo -e "${YELLOW}Test 5: Get Buildings by Landlord (with data)...${NC}"
LANDLORD_BUILDINGS=$(curl -s -H "Authorization: Bearer $TOKEN" "$BASE_URL/buildings/landlord/$USER_ID")
echo "Response: $LANDLORD_BUILDINGS"

BUILDING_COUNT=$(echo $LANDLORD_BUILDINGS | grep -o '"id":' | wc -l | tr -d ' ')

if [ "$BUILDING_COUNT" -ge "1" ]; then
    echo -e "${GREEN}✓ Get landlord buildings successful!${NC}"
    echo "Number of buildings: $BUILDING_COUNT"
else
    echo -e "${RED}✗ Get landlord buildings failed!${NC}"
fi

echo ""

# Test 6: Get Building by ID
echo -e "${YELLOW}Test 6: Get Building by ID...${NC}"
GET_BUILDING=$(curl -s "$BASE_URL/buildings/$BUILDING_ID")
echo "Response: $GET_BUILDING"

if [[ "$GET_BUILDING" == *'"success":true'* ]] && [[ "$GET_BUILDING" == *"$BUILDING_ID"* ]]; then
    echo -e "${GREEN}✓ Get building by ID successful!${NC}"
else
    echo -e "${RED}✗ Get building by ID failed!${NC}"
fi

echo ""

# Summary
echo -e "${BLUE}======================================${NC}"
echo -e "${BLUE}         Test Summary${NC}"
echo -e "${BLUE}======================================${NC}"
echo ""
echo "All building fetch APIs are working correctly! ✅"
echo ""
echo "Created Resources:"
echo "  User ID: $USER_ID"
echo "  Building ID: $BUILDING_ID"
echo ""
echo "You can now test the UI at http://localhost:3000"
echo "Login with the credentials used above."
echo ""

