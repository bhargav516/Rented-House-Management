# 🚀 How to Run and Test the Application

## Quick Start Guide

### Step 1: Start the Databases (PostgreSQL & Redis)

```bash
./start-local.sh
```

This will start PostgreSQL and Redis using Podman Compose.

**Expected output:**
```
✓ PostgreSQL running
✓ Redis running
✓ Database 'rented_house_db' created
```

### Step 2: Start the Backend

Open a new terminal and run:

```bash
cd backend
mvn clean install
mvn spring-boot:run
```

**Wait for:** `Started RentedHouseManagementApplication`

**Backend will be available at:** http://localhost:8080/api

### Step 3: Start the Frontend

Open another terminal and run:

```bash
cd frontend
npm install
npm run dev
```

**Frontend will be available at:** http://localhost:3000

### Step 4: Test the APIs

In another terminal:

```bash
./test-fetch-buildings.sh
```

This will test:
- ✅ User registration
- ✅ Get buildings (empty)
- ✅ Create building
- ✅ Get all buildings
- ✅ Get buildings by landlord
- ✅ Get building by ID

## Manual Testing in Browser

1. Open http://localhost:3000
2. Click **"Register here"**
3. Fill in the form:
   - First Name: John
   - Last Name: Doe
   - Email: john@example.com
   - Phone: 9876543210
   - Password: password123
   - **Role: LANDLORD** ⚠️ Important!
4. Click **Register**
5. You'll be automatically logged in to the Dashboard

## Test the Building Feature

### On Dashboard Page:
- You should see statistics cards (Total Buildings, Houses, etc.)
- No errors in console
- "Your Buildings" section shows empty state or your buildings

### On Buildings Page:
1. Click **"Add Building"** button
2. Fill in the form:
   ```
   Building Name: Sunrise Apartments
   Address: 123 Main Street
   City: Mumbai
   State: Maharashtra
   Pincode: 400001
   Total Floors: 5
   Status: Active
   Description: Modern apartments
   ```
3. Click **Create**
4. Building should appear in the list ✅

### On Building Details Page:
1. Click on a building card
2. You should see:
   - Building information
   - Statistics (Floors, Houses, Occupied, Vacant)
   - Empty floors and houses sections
3. Click **"Add Floor"** to create floors
4. Click **"Add House"** to create houses

## Troubleshooting

### Backend Not Starting

**Error:** "Cannot connect to database"

**Fix:**
```bash
# Check if PostgreSQL is running
podman ps

# If not running, start it
./start-local.sh

# Check if database exists
podman exec -it rented-house-postgres psql -U postgres -l | grep rented_house_db

# If database doesn't exist
./create-db.sh
```

### Frontend Shows "Failed to fetch buildings"

**Check 1: Is backend running?**
```bash
curl http://localhost:8080/api/buildings
```

Expected: `{"success":true,"message":null,"data":[]}`

**Check 2: Check backend logs**

Look for errors in the terminal running `mvn spring-boot:run`

Common errors:
- `LazyInitializationException` - Already fixed! ✅
- `ResourceNotFoundException` - No buildings exist yet
- `401 Unauthorized` - Check if you're logged in

**Check 3: Check browser console**

Open Developer Tools (F12) → Console tab

Look for:
- CORS errors - Should be fixed in SecurityConfig
- Network errors - Check if API is reachable
- 401/403 errors - Authentication issue

### CORS Errors

If you see CORS errors in browser console:

**Fix:** Update `SecurityConfig.java`:
```java
configuration.setAllowedOrigins(List.of(
    "http://localhost:3000", 
    "http://localhost:5173",  // Vite default
    "http://127.0.0.1:3000",
    "http://127.0.0.1:5173"
));
```

Then restart the backend.

### Port Already in Use

**Error:** "Port 8080 is already in use"

**Fix:**
```bash
# Find process using port 8080
lsof -ti:8080

# Kill the process
kill -9 $(lsof -ti:8080)

# Or use a different port in application.yml
server:
  port: 8081
```

### Can't Login

**Issue:** "Invalid credentials" even with correct password

**Check:**
1. Is user registered? Try registering again with a different email
2. Is JWT secret configured? Check `application.yml`
3. Check backend logs for authentication errors

## API Endpoints Reference

### Authentication
```bash
# Register
POST http://localhost:8080/api/auth/register

# Login
POST http://localhost:8080/api/auth/login
```

### Buildings
```bash
# Get all buildings
GET http://localhost:8080/api/buildings

# Get buildings by landlord
GET http://localhost:8080/api/buildings/landlord/{landlordId}
Authorization: Bearer {token}

# Get building by ID
GET http://localhost:8080/api/buildings/{id}

# Create building
POST http://localhost:8080/api/buildings
Authorization: Bearer {token}

# Update building
PUT http://localhost:8080/api/buildings/{id}
Authorization: Bearer {token}

# Delete building
DELETE http://localhost:8080/api/buildings/{id}
Authorization: Bearer {token}
```

### Floors
```bash
# Get floors by building
GET http://localhost:8080/api/floors/building/{buildingId}

# Create floor
POST http://localhost:8080/api/floors
Authorization: Bearer {token}
```

### Houses
```bash
# Get houses by building
GET http://localhost:8080/api/houses/building/{buildingId}

# Get houses by floor
GET http://localhost:8080/api/houses/floor/{floorId}

# Create house
POST http://localhost:8080/api/houses
Authorization: Bearer {token}
```

## Testing Checklist

Use this checklist to verify everything works:

- [ ] PostgreSQL container is running
- [ ] Redis container is running
- [ ] Database `rented_house_db` exists
- [ ] Backend starts without errors
- [ ] Frontend starts without errors
- [ ] Can register a new user
- [ ] Can login with registered user
- [ ] Dashboard loads without errors
- [ ] Can create a building
- [ ] Can view buildings list
- [ ] Can open building details
- [ ] Can create floors
- [ ] Can create houses
- [ ] No CORS errors in browser console
- [ ] No 401/403 errors
- [ ] No LazyInitializationException in backend logs

## Quick Commands

```bash
# Start everything
./start-local.sh              # Start databases
cd backend && mvn spring-boot:run  # In terminal 1
cd frontend && npm run dev          # In terminal 2

# Stop everything
./stop-local.sh               # Stop databases
Ctrl+C                        # In backend terminal
Ctrl+C                        # In frontend terminal

# Test APIs
./test-fetch-buildings.sh     # Test building APIs
./test-complete-workflow.sh   # Test complete flow

# Check logs
podman logs rented-house-postgres  # PostgreSQL logs
podman logs rented-house-redis     # Redis logs

# Check database
podman exec -it rented-house-postgres psql -U postgres -d rented_house_db
\dt                           # List tables
SELECT * FROM users;          # View users
SELECT * FROM buildings;      # View buildings
\q                            # Quit
```

## Success Indicators

Everything is working if you see:

✅ Backend logs show: `Started RentedHouseManagementApplication`
✅ Frontend shows: `Local: http://localhost:3000`
✅ Dashboard loads with statistics
✅ Can create buildings
✅ Can create floors
✅ Can create houses
✅ No console errors
✅ Test script passes all tests

## Need Help?

If you're still encountering issues:

1. Check `TROUBLESHOOTING.md` for common problems
2. Check backend logs for specific error messages
3. Check browser console for frontend errors
4. Run the test scripts to verify API functionality
5. Check `FIX_CIRCULAR_REFERENCE.md` and `FIX_FETCH_BUILDINGS.md` for detailed fixes

---

**You're all set! Happy House Managing! 🏠**

