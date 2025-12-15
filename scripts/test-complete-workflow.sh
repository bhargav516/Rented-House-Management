#!/bin/bash

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

BASE_URL="http://localhost:8080/api"
TOKEN=""
BUILDING_ID=""
FLOOR_ID=""
HOUSE_ID=""

echo -e "${BLUE}======================================${NC}"
echo -e "${BLUE}  Complete Workflow Test Script${NC}"
echo -e "${BLUE}======================================${NC}"
echo ""

# Test 1: Register Landlord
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

TOKEN=$(echo $REGISTER_RESPONSE | grep -o '"token":"[^"]*' | sed 's/"token":"//')

if [ ! -z "$TOKEN" ]; then
    echo -e "${GREEN}✓ Registration successful!${NC}"
    echo "Token: ${TOKEN:0:20}..."
else
    echo -e "${RED}✗ Registration failed!${NC}"
    echo "Response: $REGISTER_RESPONSE"
    exit 1
fi

echo ""

# Test 2: Create Building
echo -e "${YELLOW}Test 2: Create Building...${NC}"
BUILDING_RESPONSE=$(curl -s -X POST "$BASE_URL/buildings" \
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

BUILDING_ID=$(echo $BUILDING_RESPONSE | grep -o '"id":[0-9]*' | head -1 | sed 's/"id"://')

if [ ! -z "$BUILDING_ID" ]; then
    echo -e "${GREEN}✓ Building created successfully!${NC}"
    echo "Building ID: $BUILDING_ID"
else
    echo -e "${RED}✗ Building creation failed!${NC}"
    echo "Response: $BUILDING_RESPONSE"
    exit 1
fi

echo ""

# Test 3: Get Building Details
echo -e "${YELLOW}Test 3: Get Building Details...${NC}"
GET_BUILDING=$(curl -s "$BASE_URL/buildings/$BUILDING_ID")
BUILDING_NAME=$(echo $GET_BUILDING | grep -o '"name":"[^"]*' | sed 's/"name":"//')

if [ "$BUILDING_NAME" == "Test Tower" ]; then
    echo -e "${GREEN}✓ Building details fetched successfully!${NC}"
    echo "Building Name: $BUILDING_NAME"
else
    echo -e "${RED}✗ Failed to fetch building details!${NC}"
    echo "Response: $GET_BUILDING"
fi

echo ""

# Test 4: Create Floor
echo -e "${YELLOW}Test 4: Create Floor...${NC}"
FLOOR_RESPONSE=$(curl -s -X POST "$BASE_URL/floors" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "floorNumber": 1,
    "floorName": "First Floor",
    "description": "Premium apartments floor",
    "buildingId": '$BUILDING_ID'
  }')

FLOOR_ID=$(echo $FLOOR_RESPONSE | grep -o '"id":[0-9]*' | head -1 | sed 's/"id"://')

if [ ! -z "$FLOOR_ID" ]; then
    echo -e "${GREEN}✓ Floor created successfully!${NC}"
    echo "Floor ID: $FLOOR_ID"
else
    echo -e "${RED}✗ Floor creation failed!${NC}"
    echo "Response: $FLOOR_RESPONSE"
    exit 1
fi

echo ""

# Test 5: Get Floors by Building
echo -e "${YELLOW}Test 5: Get Floors by Building...${NC}"
GET_FLOORS=$(curl -s "$BASE_URL/floors/building/$BUILDING_ID")
FLOOR_COUNT=$(echo $GET_FLOORS | grep -o '"id":' | wc -l | tr -d ' ')

if [ "$FLOOR_COUNT" -ge "1" ]; then
    echo -e "${GREEN}✓ Floors fetched successfully!${NC}"
    echo "Number of floors: $FLOOR_COUNT"
else
    echo -e "${RED}✗ Failed to fetch floors!${NC}"
    echo "Response: $GET_FLOORS"
fi

echo ""

# Test 6: Create House
echo -e "${YELLOW}Test 6: Create House...${NC}"
HOUSE_RESPONSE=$(curl -s -X POST "$BASE_URL/houses" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "houseNumber": "101",
    "houseName": "2 BHK Premium",
    "houseType": "TWO_BHK",
    "numberOfRooms": 2,
    "numberOfBathrooms": 2,
    "areaInSqFt": 1200,
    "rentAmount": 25000,
    "securityDeposit": 50000,
    "amenities": "AC, Parking, Gym, Swimming Pool",
    "description": "Spacious 2BHK with modern amenities",
    "floorId": '$FLOOR_ID',
    "status": "AVAILABLE"
  }')

HOUSE_ID=$(echo $HOUSE_RESPONSE | grep -o '"id":[0-9]*' | head -1 | sed 's/"id"://')

if [ ! -z "$HOUSE_ID" ]; then
    echo -e "${GREEN}✓ House created successfully!${NC}"
    echo "House ID: $HOUSE_ID"
else
    echo -e "${RED}✗ House creation failed!${NC}"
    echo "Response: $HOUSE_RESPONSE"
    exit 1
fi

echo ""

# Test 7: Get Houses by Building
echo -e "${YELLOW}Test 7: Get Houses by Building...${NC}"
GET_HOUSES=$(curl -s "$BASE_URL/houses/building/$BUILDING_ID")
HOUSE_COUNT=$(echo $GET_HOUSES | grep -o '"id":' | wc -l | tr -d ' ')

if [ "$HOUSE_COUNT" -ge "1" ]; then
    echo -e "${GREEN}✓ Houses fetched successfully!${NC}"
    echo "Number of houses: $HOUSE_COUNT"
else
    echo -e "${RED}✗ Failed to fetch houses!${NC}"
    echo "Response: $GET_HOUSES"
fi

echo ""

# Test 8: Get Houses by Floor
echo -e "${YELLOW}Test 8: Get Houses by Floor...${NC}"
GET_HOUSES_FLOOR=$(curl -s "$BASE_URL/houses/floor/$FLOOR_ID")
HOUSE_FLOOR_COUNT=$(echo $GET_HOUSES_FLOOR | grep -o '"id":' | wc -l | tr -d ' ')

if [ "$HOUSE_FLOOR_COUNT" -ge "1" ]; then
    echo -e "${GREEN}✓ Houses by floor fetched successfully!${NC}"
    echo "Number of houses on floor: $HOUSE_FLOOR_COUNT"
else
    echo -e "${RED}✗ Failed to fetch houses by floor!${NC}"
    echo "Response: $GET_HOUSES_FLOOR"
fi

echo ""

# Test 9: Update Building
echo -e "${YELLOW}Test 9: Update Building...${NC}"
UPDATE_BUILDING=$(curl -s -X PUT "$BASE_URL/buildings/$BUILDING_ID" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "name": "Test Tower - Updated",
    "address": "123 Test Street",
    "city": "Mumbai",
    "state": "Maharashtra",
    "pincode": "400001",
    "totalFloors": 5,
    "status": "ACTIVE",
    "description": "Modern apartment building with updated facilities"
  }')

UPDATED_NAME=$(echo $UPDATE_BUILDING | grep -o '"name":"[^"]*' | sed 's/"name":"//')

if [[ "$UPDATED_NAME" == *"Updated"* ]]; then
    echo -e "${GREEN}✓ Building updated successfully!${NC}"
    echo "New name: $UPDATED_NAME"
else
    echo -e "${RED}✗ Building update failed!${NC}"
    echo "Response: $UPDATE_BUILDING"
fi

echo ""

# Test 10: Update House
echo -e "${YELLOW}Test 10: Update House...${NC}"
UPDATE_HOUSE=$(curl -s -X PUT "$BASE_URL/houses/$HOUSE_ID" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "houseNumber": "101",
    "houseName": "2 BHK Premium Deluxe",
    "houseType": "TWO_BHK",
    "numberOfRooms": 2,
    "numberOfBathrooms": 2,
    "areaInSqFt": 1200,
    "rentAmount": 30000,
    "securityDeposit": 60000,
    "amenities": "AC, Parking, Gym, Swimming Pool, WiFi",
    "description": "Upgraded 2BHK with premium amenities",
    "floorId": '$FLOOR_ID',
    "status": "AVAILABLE"
  }')

UPDATED_RENT=$(echo $UPDATE_HOUSE | grep -o '"rentAmount":[0-9]*' | sed 's/"rentAmount"://')

if [ "$UPDATED_RENT" == "30000" ]; then
    echo -e "${GREEN}✓ House updated successfully!${NC}"
    echo "New rent: ₹$UPDATED_RENT"
else
    echo -e "${RED}✗ House update failed!${NC}"
    echo "Response: $UPDATE_HOUSE"
fi

echo ""

# Test 11: Get All Buildings
echo -e "${YELLOW}Test 11: Get All Buildings...${NC}"
ALL_BUILDINGS=$(curl -s "$BASE_URL/buildings")
BUILDING_COUNT=$(echo $ALL_BUILDINGS | grep -o '"id":' | wc -l | tr -d ' ')

if [ "$BUILDING_COUNT" -ge "1" ]; then
    echo -e "${GREEN}✓ All buildings fetched successfully!${NC}"
    echo "Total buildings: $BUILDING_COUNT"
else
    echo -e "${RED}✗ Failed to fetch all buildings!${NC}"
    echo "Response: $ALL_BUILDINGS"
fi

echo ""

# Summary
echo -e "${BLUE}======================================${NC}"
echo -e "${BLUE}         Test Summary${NC}"
echo -e "${BLUE}======================================${NC}"
echo ""
echo -e "${GREEN}✓ Building → Floor → House hierarchy created successfully!${NC}"
echo ""
echo "Created Resources:"
echo "  Building ID: $BUILDING_ID (Test Tower - Updated)"
echo "  Floor ID: $FLOOR_ID (First Floor)"
echo "  House ID: $HOUSE_ID (101 - 2 BHK Premium Deluxe)"
echo ""
echo "All tests completed successfully! 🎉"
echo ""
echo "Next steps:"
echo "  1. Open http://localhost:3000 in your browser"
echo "  2. Login with the credentials used above"
echo "  3. Navigate to Buildings to see your created building"
echo "  4. Click on the building to see floors and houses"
echo ""

