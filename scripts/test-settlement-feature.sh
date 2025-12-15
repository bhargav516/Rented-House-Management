#!/bin/bash

echo "=========================================="
echo "Testing Tenant Settlement Feature"
echo "=========================================="
echo ""

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Get JWT token (you'll need to replace this with actual login)
echo "${YELLOW}Step 1: Login as Landlord${NC}"
echo "Please login through the UI first and get your JWT token"
echo ""
read -p "Enter your JWT token: " JWT_TOKEN

if [ -z "$JWT_TOKEN" ]; then
    echo "${RED}Error: JWT token is required${NC}"
    exit 1
fi

echo ""
echo "${YELLOW}Step 2: Select a house with tenant${NC}"
echo "Fetching your houses..."
echo ""

HOUSES_RESPONSE=$(curl -s -X GET \
  http://localhost:8080/api/houses/landlord \
  -H "Authorization: Bearer $JWT_TOKEN" \
  -H "Content-Type: application/json")

echo "Your houses:"
echo "$HOUSES_RESPONSE" | jq -r '.data[] | "\(.id): \(.houseName) - Status: \(.occupancyStatus)"'

echo ""
read -p "Enter house ID to calculate settlement: " HOUSE_ID

if [ -z "$HOUSE_ID" ]; then
    echo "${RED}Error: House ID is required${NC}"
    exit 1
fi

echo ""
echo "${YELLOW}Step 3: Calculate Settlement${NC}"
echo "Calculating settlement for house $HOUSE_ID..."
echo ""

# Calculate settlement with today's date
SETTLEMENT_RESPONSE=$(curl -s -X GET \
  "http://localhost:8080/api/settlement/calculate/$HOUSE_ID" \
  -H "Authorization: Bearer $JWT_TOKEN" \
  -H "Content-Type: application/json")

echo "${GREEN}Settlement Calculation:${NC}"
echo "$SETTLEMENT_RESPONSE" | jq '.'

echo ""
echo "${GREEN}Summary:${NC}"
echo "House: $(echo "$SETTLEMENT_RESPONSE" | jq -r '.data.houseName')"
echo "Tenant: $(echo "$SETTLEMENT_RESPONSE" | jq -r '.data.tenantName')"
echo "Phone: $(echo "$SETTLEMENT_RESPONSE" | jq -r '.data.tenantPhone')"
echo ""
echo "Occupancy:"
echo "  - Occupied Since: $(echo "$SETTLEMENT_RESPONSE" | jq -r '.data.occupiedDate')"
echo "  - Move-Out Date: $(echo "$SETTLEMENT_RESPONSE" | jq -r '.data.moveOutDate')"
echo "  - Total Days: $(echo "$SETTLEMENT_RESPONSE" | jq -r '.data.totalDaysOccupied') days"
echo ""
echo "Current Month ($(echo "$SETTLEMENT_RESPONSE" | jq -r '.data.currentMonth')/$(echo "$SETTLEMENT_RESPONSE" | jq -r '.data.currentYear')):"
echo "  - Days Occupied: $(echo "$SETTLEMENT_RESPONSE" | jq -r '.data.daysOccupiedInCurrentMonth') / $(echo "$SETTLEMENT_RESPONSE" | jq -r '.data.daysInCurrentMonth') days"
echo "  - Daily Rent: ₹$(echo "$SETTLEMENT_RESPONSE" | jq -r '.data.baseRentPerDay')"
echo "  - Prorated Rent: ₹$(echo "$SETTLEMENT_RESPONSE" | jq -r '.data.proratedRent')"
echo "  - Prorated Maintenance: ₹$(echo "$SETTLEMENT_RESPONSE" | jq -r '.data.proratedMaintenance')"
echo ""
echo "Charges:"
echo "  - Prorated Rent: ₹$(echo "$SETTLEMENT_RESPONSE" | jq -r '.data.proratedRent')"
echo "  - Prorated Maintenance: ₹$(echo "$SETTLEMENT_RESPONSE" | jq -r '.data.proratedMaintenance')"
echo "  - Pending Arrears: ₹$(echo "$SETTLEMENT_RESPONSE" | jq -r '.data.pendingRentArrears')"
echo "  - Electricity (Est.): ₹$(echo "$SETTLEMENT_RESPONSE" | jq -r '.data.estimatedElectricity')"
echo "  -------------------------"
echo "  - Total Due: ₹$(echo "$SETTLEMENT_RESPONSE" | jq -r '.data.totalDue')"
echo ""
echo "Adjustments:"
echo "  - Security Deposit: ₹$(echo "$SETTLEMENT_RESPONSE" | jq -r '.data.securityDeposit')"
echo "  ========================="

FINAL_AMOUNT=$(echo "$SETTLEMENT_RESPONSE" | jq -r '.data.finalAmount')
if (( $(echo "$FINAL_AMOUNT >= 0" | bc -l) )); then
    echo "  ${GREEN}FINAL AMOUNT: ₹$FINAL_AMOUNT (TO COLLECT FROM TENANT)${NC}"
else
    REFUND_AMOUNT=$(echo "$FINAL_AMOUNT * -1" | bc)
    echo "  ${YELLOW}FINAL AMOUNT: ₹$REFUND_AMOUNT (TO REFUND TO TENANT)${NC}"
fi

echo ""
echo "${YELLOW}Important Notes:${NC}"
echo "$SETTLEMENT_RESPONSE" | jq -r '.data.notes'

echo ""
echo "=========================================="
echo "${GREEN}Test Complete!${NC}"
echo "=========================================="
echo ""
echo "To test through UI:"
echo "1. Open http://localhost:5173 in browser"
echo "2. Login as landlord"
echo "3. Go to Houses page"
echo "4. Click 'Remove Tenant' on any occupied house"
echo "5. Review the settlement modal"
echo "6. Optionally mark payment as received"
echo "7. Confirm removal"
echo ""

