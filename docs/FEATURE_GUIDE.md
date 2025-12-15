# Feature Guide - Building, Floor & House Management

## 🏢 Complete Workflow

This guide shows you how to use the Building → Floor → House management features.

## 📋 Prerequisites

1. **Backend is running** on http://localhost:8080
2. **Frontend is running** on http://localhost:3000
3. **Database (PostgreSQL) and Redis are running**

## 🚀 Step-by-Step Guide

### Step 1: Register as Landlord

1. Open http://localhost:3000
2. Click **"Register here"**
3. Fill in the form:
   - First Name: John
   - Last Name: Doe
   - Email: john@example.com
   - Phone: 9876543210
   - Password: password123
   - Role: **LANDLORD** ⚠️ Important!
4. Click **Register**
5. You'll be automatically logged in

### Step 2: Create a Building

1. From the **Dashboard**, click **"Add Building"** button
2. Or go to **Buildings** page and click **"Add Building"**
3. Fill in the building form:
   ```
   Building Name: Sunrise Apartments
   Address: 123 Main Street, Sector 5
   City: Mumbai
   State: Maharashtra
   Pincode: 400001
   Total Floors: 5
   Status: Active
   Description: Modern apartments with all amenities
   ```
4. Click **Create**
5. ✅ Building is created!

### Step 3: Add Floors to the Building

1. Click on your building card to open **Building Details**
2. In the **Floors** section, click **"Add Floor"**
3. Add each floor:

**Ground Floor:**
```
Floor Number: 0
Floor Name: Ground Floor
Description: Parking and reception area
```

**First Floor:**
```
Floor Number: 1
Floor Name: First Floor
Description: Premium apartments
```

**Repeat for floors 2, 3, 4...**

4. Click **Create** for each floor
5. ✅ Floors are created!

### Step 4: Add Houses/Rooms to Floors

1. Still in Building Details page
2. In the **Recent Houses** section, click **"Add House"**
3. Fill in the house details:

**Example House:**
```
House Number: 101
House Name: 2 BHK Premium
House Type: 2 BHK
Number of Rooms: 2
Number of Bathrooms: 2
Area (sq ft): 1200
Rent Amount: ₹25000
Security Deposit: ₹50000
Amenities: AC, Parking, Gym, Swimming Pool
Status: Available
Description: Spacious 2BHK with sea view
```

4. Click **Create**
5. ✅ House is created!

### Step 5: View Your Properties

**From Dashboard:**
- See total buildings, houses, occupied/vacant stats
- Quick view of all your buildings

**From Buildings Page:**
- See all your buildings in card view
- See occupancy rates for each building

**From Building Details:**
- View all floors in a building
- View all houses in a building
- Edit floors and houses

## 🧪 Test with cURL

### 1. Register
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Test",
    "lastName": "User",
    "email": "test@example.com",
    "password": "password123",
    "phoneNumber": "9876543210",
    "role": "LANDLORD"
  }'
```

Save the token from response!

### 2. Create Building
```bash
TOKEN="your_token_here"

curl -X POST http://localhost:8080/api/buildings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "name": "Test Building",
    "address": "123 Test St",
    "city": "Mumbai",
    "state": "Maharashtra",
    "pincode": "400001",
    "totalFloors": 3,
    "status": "ACTIVE"
  }'
```

### 3. Create Floor
```bash
# Assuming building ID is 1
curl -X POST http://localhost:8080/api/floors \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "floorNumber": 1,
    "floorName": "First Floor",
    "description": "First floor",
    "buildingId": 1
  }'
```

### 4. Create House
```bash
# Assuming floor ID is 1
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

### 5. Get All Buildings
```bash
curl http://localhost:8080/api/buildings
```

### 6. Get Floors by Building
```bash
curl http://localhost:8080/api/floors/building/1
```

### 7. Get Houses by Building
```bash
curl http://localhost:8080/api/houses/building/1
```

## 📱 UI Features

### Responsive Design
✅ Works on mobile phones (320px+)
✅ Works on tablets (768px+)
✅ Works on desktop (1024px+)

### Material UI Components
- **Cards** for displaying buildings
- **Dialogs/Modals** for forms
- **Lists** for floors and houses
- **Chips** for status indicators
- **Snackbar** notifications
- **Loading spinners**
- **Responsive navigation**

### Interactive Features
- ✅ Create, Edit buildings
- ✅ Create, Edit floors
- ✅ Create, Edit houses
- ✅ View building details
- ✅ See occupancy statistics
- ✅ Mobile-friendly sidebar

## 🗂️ Data Hierarchy

```
Building (Sunrise Apartments)
  ├── Floor 0 (Ground Floor)
  │     ├── House 001 (Shop)
  │     └── House 002 (Shop)
  ├── Floor 1 (First Floor)
  │     ├── House 101 (2 BHK)
  │     ├── House 102 (2 BHK)
  │     └── House 103 (3 BHK)
  ├── Floor 2 (Second Floor)
  │     ├── House 201 (2 BHK)
  │     └── House 202 (3 BHK)
  └── Floor 3 (Third Floor)
        └── House 301 (Penthouse)
```

## 🎯 House Types Available

- **STUDIO** - Studio apartment
- **ONE_BHK** - 1 Bedroom, Hall, Kitchen
- **TWO_BHK** - 2 Bedrooms, Hall, Kitchen
- **THREE_BHK** - 3 Bedrooms, Hall, Kitchen
- **FOUR_BHK** - 4 Bedrooms, Hall, Kitchen
- **VILLA** - Independent villa
- **PENTHOUSE** - Penthouse apartment

## 🏷️ Status Types

### Building Status
- **ACTIVE** - Building is operational
- **INACTIVE** - Building is closed
- **UNDER_CONSTRUCTION** - Building is being built

### House Status
- **AVAILABLE** - Ready to rent
- **UNDER_MAINTENANCE** - Being repaired
- **NOT_AVAILABLE** - Not for rent

### Occupancy Status (Auto-managed)
- **VACANT** - No tenant assigned
- **OCCUPIED** - Tenant assigned
- **RESERVED** - Reserved for future tenant

## 🔐 Security

### Role-Based Access
- ✅ **LANDLORD** can create buildings, floors, houses
- ✅ **LANDLORD** can assign tenants
- ✅ **TENANT** can only view their assigned house (coming soon)
- ✅ Public can view buildings (GET endpoints)

### Authentication
- JWT token-based authentication
- Token expires in 24 hours
- Secure password hashing (BCrypt)

## 📊 Dashboard Statistics

The dashboard shows:
- **Total Buildings** you own
- **Total Houses** across all buildings
- **Occupied Houses** with tenants
- **Vacant Houses** available for rent
- **Recent Buildings** quick view
- Occupancy rate per building

## 🐛 Troubleshooting

### "Failed to fetch dashboard data"
✅ **FIXED!** - JWT library issue resolved

### "Cannot create building"
- Check you're logged in as LANDLORD
- Check Authorization header is present
- Check backend logs for errors

### "Floor creation failed"
- Ensure building exists
- Floor number must be unique per building
- Check you're the building owner

### "House creation failed"
- Ensure floor exists
- House number must be unique per floor
- Rent amount is required
- Check all required fields

## 🎨 UI Components Created

### Modal Components
- ✅ `BuildingModal.jsx` - Create/Edit buildings
- ✅ `FloorModal.jsx` - Create/Edit floors
- ✅ `HouseModal.jsx` - Create/Edit houses

### Page Components
- ✅ `Dashboard.jsx` - Overview and statistics
- ✅ `Buildings.jsx` - List all buildings
- ✅ `BuildingDetails.jsx` - View building, floors, houses
- ✅ `Login.jsx` - Authentication
- ✅ `Register.jsx` - User registration

### Common Components
- ✅ `Layout.jsx` - Responsive navigation
- ✅ `PrivateRoute.jsx` - Route protection

## 🚧 Coming Soon

- **Tenant Management** - Assign/remove tenants
- **Payment Tracking** - Rent payment history
- **Maintenance Requests** - Tenant requests
- **Document Management** - Upload Aadhar, agreements
- **Notifications** - Email/SMS alerts
- **Reports** - Financial and occupancy reports
- **Analytics** - Dashboard insights

## 📝 Quick Commands

```bash
# Start services
./start-local.sh

# Test APIs
./test-api.sh

# Stop services
./stop-local.sh

# View database
podman exec -it rented-house-postgres psql -U postgres -d rented_house_db

# Check backend logs
tail -f backend/logs/app.log  # if logging is enabled
```

## 🎉 You're All Set!

Your Building → Floor → House management system is fully functional with:
- ✅ Complete CRUD operations
- ✅ Responsive Material UI
- ✅ JWT Authentication
- ✅ PostgreSQL with Liquibase
- ✅ Redis caching
- ✅ Mobile-friendly interface

Happy House Managing! 🏠

