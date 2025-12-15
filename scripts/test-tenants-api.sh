#!/bin/bash

echo "=========================================="
echo "Testing Tenants API"
echo "=========================================="
echo ""

# First, login to get a token
echo "1. Logging in as landlord..."
LOGIN_RESPONSE=$(curl -s -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "landlord1@example.com",
    "password": "password123"
  }')

echo "Login Response:"
echo "$LOGIN_RESPONSE" | jq '.'
echo ""

# Extract token
TOKEN=$(echo "$LOGIN_RESPONSE" | jq -r '.data.token')

if [ "$TOKEN" = "null" ] || [ -z "$TOKEN" ]; then
  echo "❌ Login failed! Please check credentials or register a landlord first."
  echo ""
  echo "To register a landlord, run:"
  echo "curl -X POST http://localhost:8080/api/auth/register \\"
  echo "  -H 'Content-Type: application/json' \\"
  echo "  -d '{"
  echo "    \"firstName\": \"Landlord\","
  echo "    \"lastName\": \"One\","
  echo "    \"email\": \"landlord1@example.com\","
  echo "    \"password\": \"password123\","
  echo "    \"phoneNumber\": \"1234567890\","
  echo "    \"role\": \"LANDLORD\""
  echo "  }'"
  exit 1
fi

echo "✅ Login successful!"
echo "Token: ${TOKEN:0:50}..."
echo ""

# Test getting all tenants
echo "2. Fetching all tenants..."
TENANTS_RESPONSE=$(curl -s -X GET http://localhost:8080/api/users/tenants \
  -H "Authorization: Bearer $TOKEN")

echo "Tenants Response:"
echo "$TENANTS_RESPONSE" | jq '.'
echo ""

# Count tenants
TENANT_COUNT=$(echo "$TENANTS_RESPONSE" | jq '.data | length')
echo "Total tenants found: $TENANT_COUNT"
echo ""

if [ "$TENANT_COUNT" = "0" ]; then
  echo "ℹ️  No tenants registered yet."
  echo ""
  echo "To register a test tenant, run:"
  echo "curl -X POST http://localhost:8080/api/auth/register \\"
  echo "  -H 'Content-Type: application/json' \\"
  echo "  -d '{"
  echo "    \"firstName\": \"Test\","
  echo "    \"lastName\": \"Tenant\","
  echo "    \"email\": \"tenant1@example.com\","
  echo "    \"password\": \"password123\","
  echo "    \"phoneNumber\": \"9876543210\","
  echo "    \"role\": \"TENANT\""
  echo "  }'"
else
  echo "✅ Found $TENANT_COUNT tenant(s)"
fi

echo ""
echo "=========================================="
echo "Test completed!"
echo "=========================================="

