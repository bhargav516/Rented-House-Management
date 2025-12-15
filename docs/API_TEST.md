# API Testing and Debugging Guide

## Test Each Endpoint Systematically

### 1. Test Authentication Endpoints

#### Register a New User
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "password": "password123",
    "phoneNumber": "9876543210",
    "role": "LANDLORD"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "type": "Bearer",
    "user": {
      "id": 1,
      "firstName": "John",
      "lastName": "Doe",
      "email": "john@example.com",
      ...
    }
  }
}
```

**Save the token for later use!**

#### Login
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### 2. Test Building Endpoints

Set your token as a variable:
```bash
export TOKEN="your_token_here"
```

#### Create a Building
```bash
curl -X POST http://localhost:8080/api/buildings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "name": "Sunrise Apartments",
    "address": "123 Main Street",
    "city": "Mumbai",
    "state": "Maharashtra",
    "pincode": "400001",
    "totalFloors": 5,
    "status": "ACTIVE",
    "description": "Modern apartments"
  }'
```

#### Get All Buildings (No Auth Required)
```bash
curl http://localhost:8080/api/buildings
```

#### Get Building by ID
```bash
curl http://localhost:8080/api/buildings/1
```

#### Get Buildings by Landlord
```bash
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:8080/api/buildings/landlord/1
```

#### Update Building
```bash
curl -X PUT http://localhost:8080/api/buildings/1 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "name": "Sunrise Apartments Updated",
    "address": "123 Main Street",
    "city": "Mumbai",
    "state": "Maharashtra",
    "pincode": "400001",
    "totalFloors": 5,
    "status": "ACTIVE"
  }'
```

#### Delete Building
```bash
curl -X DELETE http://localhost:8080/api/buildings/1 \
  -H "Authorization: Bearer $TOKEN"
```

### 3. Test Floor Endpoints

#### Create a Floor
```bash
curl -X POST http://localhost:8080/api/floors \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "floorNumber": 1,
    "floorName": "Ground Floor",
    "description": "Ground floor with parking",
    "buildingId": 1
  }'
```

#### Get Floors by Building
```bash
curl http://localhost:8080/api/floors/building/1
```

### 4. Test House Endpoints

#### Create a House
```bash
curl -X POST http://localhost:8080/api/houses \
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
    "amenities": "AC, Parking, Gym",
    "description": "Spacious 2BHK",
    "floorId": 1,
    "status": "AVAILABLE"
  }'
```

#### Get Houses by Building
```bash
curl http://localhost:8080/api/houses/building/1
```

#### Assign Tenant to House
```bash
curl -X POST http://localhost:8080/api/houses/assign-tenant \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "houseId": 1,
    "tenantId": 2
  }'
```

## Common Error Patterns

### 401 Unauthorized
**Cause:** Missing or invalid JWT token
**Fix:** Include `Authorization: Bearer YOUR_TOKEN` header

### 403 Forbidden
**Cause:** User doesn't have required role (not LANDLORD)
**Fix:** Register with role: "LANDLORD"

### 400 Bad Request
**Cause:** Validation errors or missing required fields
**Fix:** Check request body matches DTO requirements

### 500 Internal Server Error
**Cause:** Database constraint violation or application error
**Fix:** Check backend logs for stack trace

### CORS Error
**Cause:** Frontend origin not allowed
**Fix:** Already configured for localhost:3000 and localhost:5173

## Debugging Steps

### 1. Check Backend Logs
Watch the console where you ran `mvn spring-boot:run`

Look for:
- Stack traces
- SQL errors
- Validation errors
- Authentication errors

### 2. Check Database State
```bash
# Connect to database
podman exec -it rented-house-postgres psql -U postgres -d rented_house_db

# Check users
SELECT id, email, role, status FROM users;

# Check buildings
SELECT id, name, landlord_id FROM buildings;

# Check Liquibase history
SELECT id, author, filename, dateexecuted FROM databasechangelog ORDER BY dateexecuted DESC;
```

### 3. Test Frontend API Calls
Open browser DevTools (F12) → Network tab
- Check request payload
- Check response status and body
- Check request headers (Authorization header present?)

### 4. Common Fixes

#### JWT Token Issues
```java
// Check application.yml
jwt:
  secret: yourSecretKeyHerePleaseChangeThisToAVeryLongAndSecureRandomString
  expiration: 86400000
```

#### Database Connection Issues
```yaml
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/rented_house_db
    username: postgres
    password: postgres
```

#### CORS Issues
Frontend running on port 3000? Already configured.
Different port? Update SecurityConfig.java:
```java
configuration.setAllowedOrigins(List.of("http://localhost:3000", "http://localhost:YOUR_PORT"));
```

## Quick Health Check Script

Create `test-api.sh`:
```bash
#!/bin/bash

echo "Testing API Health..."
echo ""

# Test 1: Register
echo "1. Testing Registration..."
REGISTER_RESPONSE=$(curl -s -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Test",
    "lastName": "User",
    "email": "test@example.com",
    "password": "password123",
    "phoneNumber": "1234567890",
    "role": "LANDLORD"
  }')

echo "$REGISTER_RESPONSE"
TOKEN=$(echo $REGISTER_RESPONSE | grep -o '"token":"[^"]*' | grep -o '[^"]*$')
echo "Token extracted: ${TOKEN:0:20}..."
echo ""

# Test 2: Create Building
echo "2. Testing Building Creation..."
curl -s -X POST http://localhost:8080/api/buildings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "name": "Test Building",
    "address": "Test Address",
    "city": "Test City",
    "state": "Test State",
    "pincode": "123456",
    "totalFloors": 3,
    "status": "ACTIVE"
  }' | jq '.'
echo ""

# Test 3: Get Buildings
echo "3. Testing Get Buildings..."
curl -s http://localhost:8080/api/buildings | jq '.'
```

Run it:
```bash
chmod +x test-api.sh
./test-api.sh
```

## Next Steps

Share with me:
1. **Which specific endpoint is failing?**
2. **The full error message from backend logs**
3. **The HTTP status code**
4. **The request you're making (from browser network tab or curl)**

I'll help you fix it! 🔧


