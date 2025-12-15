# ⚡ Added Electricity Account ID to Houses

## Overview

Added **Electricity Account ID / BESCOM ID** field to houses to track utility bills and electricity accounts for each room/house.

## User Request

> "when we create a room, we should allow to add the electricity id (account id) (bescom id) to be tagged to that room"

## 🎯 What Was Added

### Backend Changes

#### 1. **House Entity** (`House.java`)

Added new field:
```java
@Column(length = 100)
private String electricityAccountId;
```

**Location**: After `description` field, before the `floor` relationship
**Type**: Optional text field (VARCHAR 100)
**Purpose**: Store electricity account number (BESCOM ID, meter number, etc.)

#### 2. **HouseDTO** (`HouseDTO.java`)

Added field to DTO:
```java
private String electricityAccountId;
```

This ensures the field is included in API responses.

#### 3. **HouseRequest** (`HouseRequest.java`)

Added field to request DTO:
```java
private String electricityAccountId;
```

This allows the field to be sent when creating/updating houses.

#### 4. **EntityMapper** (`EntityMapper.java`)

Updated mapper to include the field:
```java
.electricityAccountId(house.getElectricityAccountId())
```

#### 5. **HouseService** (`HouseService.java`)

**In `createHouse` method:**
```java
House house = House.builder()
        // ... other fields
        .electricityAccountId(request.getElectricityAccountId())
        .floor(floor)
        // ... rest of fields
        .build();
```

**In `updateHouse` method:**
```java
house.setElectricityAccountId(request.getElectricityAccountId());
```

#### 6. **Liquibase Migration** (`007-add-electricity-account-id-to-houses.yaml`)

Created database migration:
```yaml
databaseChangeLog:
  - changeSet:
      id: 007-add-electricity-account-id-to-houses
      author: system
      changes:
        - addColumn:
            tableName: houses
            columns:
              - column:
                  name: electricity_account_id
                  type: VARCHAR(100)
                  remarks: "Electricity account ID/BESCOM ID for utility bill tracking"
```

**Rollback Support**: Includes rollback that drops the column if needed.

#### 7. **Master Changelog** (`db.changelog-master.yaml`)

Added inclusion:
```yaml
  - include:
      file: db/changelog/changes/007-add-electricity-account-id-to-houses.yaml
```

### Frontend Changes

#### 1. **HouseModal Component** (`HouseModal.jsx`)

**Added to form state:**
```javascript
const [formData, setFormData] = useState({
  // ... other fields
  electricityAccountId: '',
  // ... other fields
})
```

**Added to edit mode initialization:**
```javascript
electricityAccountId: house.electricityAccountId || '',
```

**Added UI field:**
```jsx
<Grid item xs={12} sm={6}>
  <TextField
    fullWidth
    label="Electricity Account ID / BESCOM ID"
    name="electricityAccountId"
    value={formData.electricityAccountId}
    onChange={handleChange}
    placeholder="e.g., 123456789012"
    helperText="Electricity/BESCOM account number for utility bills"
  />
</Grid>
```

**Field Properties:**
- ✅ Full-width on mobile (xs={12})
- ✅ Half-width on tablet/desktop (sm={6})
- ✅ Shares row with Status field for efficient layout
- ✅ Includes placeholder text for guidance
- ✅ Includes helper text explaining the purpose
- ✅ Not required (optional field)

## 🖼️ UI Layout

### House Creation Form

```
┌─────────────────────────────────────────────────────────────┐
│  Add New House/Room                                       × │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Floor *                                                     │
│  ┌────────────────────────────────────────────────────────┐│
│  │ Ground Floor - Floor 0                               ▼ ││
│  └────────────────────────────────────────────────────────┘│
│                                                              │
│  House Number *         House Name *                        │
│  ┌────────────────┐    ┌────────────────────────────────┐ │
│  │ 101            │    │ 101                            │ │
│  └────────────────┘    └────────────────────────────────┘ │
│                                                              │
│  House Type *           Number of Rooms *                   │
│  Number of Bathrooms    Area (sq ft)                        │
│  Rent Amount (₹) *      Security Deposit (₹)                │
│                                                              │
│  Amenities                                                   │
│  ┌────────────────────────────────────────────────────────┐│
│  │ AC, Parking, Gym...                                    ││
│  └────────────────────────────────────────────────────────┘│
│                                                              │
│  Electricity Account ID / BESCOM ID      Status             │
│  ┌───────────────────────────────┐      ┌────────────────┐│
│  │ 123456789012                  │      │ Available    ▼ ││  ⭐ NEW!
│  └───────────────────────────────┘      └────────────────┘│
│  Electricity/BESCOM account number                          │
│                                                              │
│  Description                                                 │
│  ┌────────────────────────────────────────────────────────┐│
│  │ Additional details...                                  ││
│  └────────────────────────────────────────────────────────┘│
│                                                              │
│                              [Cancel]   [Create]            │
└─────────────────────────────────────────────────────────────┘
```

## 📊 Data Flow

### Creating a House with Electricity ID

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   Frontend   │ --> │ HouseRequest │ --> │ HouseService │ --> │  Database    │
│  HouseModal  │     │     DTO      │     │              │     │  (houses)    │
└──────────────┘     └──────────────┘     └──────────────┘     └──────────────┘

User Input:
{
  "houseNumber": "101",
  "houseName": "101",
  "electricityAccountId": "BESCOM123456789",  ⭐ NEW FIELD
  "rentAmount": 10000,
  ...
}

                         ↓

Database Record:
houses table:
- id: 1
- house_number: "101"
- house_name: "101"
- electricity_account_id: "BESCOM123456789"  ⭐ NEW COLUMN
- rent_amount: 10000
- ...
```

### Fetching House with Electricity ID

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│  Database    │ --> │    House     │ --> │ EntityMapper │ --> │  HouseDTO    │
│  (houses)    │     │   Entity     │     │              │     │              │
└──────────────┘     └──────────────┘     └──────────────┘     └──────────────┘

                         ↓

Frontend Display:
{
  "id": 1,
  "houseNumber": "101",
  "houseName": "101",
  "electricityAccountId": "BESCOM123456789",  ⭐ INCLUDED
  "rentAmount": 10000,
  ...
}
```

## 🔧 Usage Examples

### Example 1: Creating a House with Electricity ID

**Frontend:**
```javascript
const houseData = {
  floorId: 1,
  houseNumber: "101",
  houseName: "101",
  houseType: "TWO_BHK",
  numberOfRooms: 2,
  numberOfBathrooms: 1,
  areaInSqFt: 1200,
  rentAmount: 10000,
  securityDeposit: 20000,
  amenities: "AC, Parking",
  electricityAccountId: "BESCOM123456789012",  // ⭐ NEW
  status: "AVAILABLE"
}

await houseAPI.create(houseData)
```

**Backend Request:**
```json
POST /api/houses
{
  "floorId": 1,
  "houseNumber": "101",
  "houseName": "101",
  "houseType": "TWO_BHK",
  "numberOfRooms": 2,
  "numberOfBathrooms": 1,
  "areaInSqFt": 1200,
  "rentAmount": 10000,
  "securityDeposit": 20000,
  "amenities": "AC, Parking",
  "electricityAccountId": "BESCOM123456789012",
  "status": "AVAILABLE"
}
```

**Database:**
```sql
INSERT INTO houses (
  floor_id, house_number, house_name, house_type,
  number_of_rooms, number_of_bathrooms, area_in_sq_ft,
  rent_amount, security_deposit, amenities,
  electricity_account_id,  -- ⭐ NEW
  occupancy_status, status, created_at, updated_at
) VALUES (
  1, '101', '101', 'TWO_BHK',
  2, 1, 1200,
  10000.00, 20000.00, 'AC, Parking',
  'BESCOM123456789012',  -- ⭐ NEW
  'VACANT', 'AVAILABLE', NOW(), NOW()
);
```

### Example 2: Updating Electricity ID

**Frontend:**
```javascript
const updatedData = {
  ...existingHouse,
  electricityAccountId: "NEWBESCOM987654321"
}

await houseAPI.update(houseId, updatedData)
```

**Backend:**
```sql
UPDATE houses
SET electricity_account_id = 'NEWBESCOM987654321',
    updated_at = NOW()
WHERE id = 1;
```

### Example 3: Common Electricity ID Formats

**Karnataka BESCOM:**
```
electricityAccountId: "123456789012"
```

**Other Formats:**
```
electricityAccountId: "BESCOM-2024-001"
electricityAccountId: "MTR-456-789"
electricityAccountId: "12-34-5678-90"
```

## 🎯 Use Cases

### 1. **Utility Bill Tracking**
- Landlord can track electricity consumption per house
- Easy to identify which electricity bill belongs to which house
- Useful for calculating tenant bills

### 2. **Tenant Onboarding**
- When assigning tenant, electricity account ID is readily available
- Can be shared with tenant for utility payments
- Helps in setting up automatic bill payments

### 3. **Maintenance Records**
- Link electricity issues to specific account IDs
- Track power outages or meter problems
- Maintain history of electrical work

### 4. **Reporting**
- Generate reports of electricity accounts across all properties
- Identify houses without registered electricity accounts
- Bulk operations for utility company registrations

## 📁 Files Modified

### Backend
- ✅ `backend/src/main/java/com/rentedhouse/management/entity/House.java`
- ✅ `backend/src/main/java/com/rentedhouse/management/dto/HouseDTO.java`
- ✅ `backend/src/main/java/com/rentedhouse/management/dto/request/HouseRequest.java`
- ✅ `backend/src/main/java/com/rentedhouse/management/mapper/EntityMapper.java`
- ✅ `backend/src/main/java/com/rentedhouse/management/service/HouseService.java`
- ✅ `backend/src/main/resources/db/changelog/changes/007-add-electricity-account-id-to-houses.yaml` (NEW)
- ✅ `backend/src/main/resources/db/changelog/db.changelog-master.yaml`

### Frontend
- ✅ `frontend/src/components/HouseModal.jsx`

## 🚀 Deployment & Testing

### 1. **Database Migration**

When you restart the backend, Liquibase will automatically:
1. Detect the new changeset `007-add-electricity-account-id-to-houses`
2. Add the `electricity_account_id` column to the `houses` table
3. Mark the changeset as executed in `databasechangelog` table

**No manual intervention needed!**

### 2. **Testing**

**Create a House:**
```bash
# 1. Start backend and frontend
# 2. Navigate to a building details page
# 3. Click "Add House"
# 4. Fill in all details
# 5. Enter electricity account ID (e.g., "BESCOM123456789012")
# 6. Click "Create"
# 7. Verify house is created
```

**Edit a House:**
```bash
# 1. Click edit on any house
# 2. Verify electricity account ID field is populated (if exists)
# 3. Modify the electricity account ID
# 4. Click "Update"
# 5. Verify the change is saved
```

**View Houses:**
```bash
# On the Houses page, click on a house to view details
# The electricity account ID should be visible in the API response
# (Frontend display in house cards can be added if needed)
```

### 3. **Verification**

**Check Database:**
```sql
-- View the new column
DESC houses;

-- Check houses with electricity accounts
SELECT id, house_number, house_name, electricity_account_id
FROM houses
WHERE electricity_account_id IS NOT NULL;
```

**Check API Response:**
```bash
# Get a house by ID
curl -X GET http://localhost:8080/api/houses/1 \
  -H "Authorization: Bearer YOUR_TOKEN"

# Response should include:
{
  "success": true,
  "data": {
    "id": 1,
    "houseNumber": "101",
    "houseName": "101",
    "electricityAccountId": "BESCOM123456789012",
    ...
  }
}
```

## 🎯 Status

✅ **Backend**: BUILD SUCCESS
✅ **Frontend**: No linter errors
✅ **Database Migration**: Liquibase changeset created
✅ **UI Component**: Form field added
✅ **API Integration**: Complete
✅ **Documentation**: Complete

## 🔄 Next Steps

1. **Restart Backend** (for Liquibase migration to run):
   ```bash
   cd backend
   mvn spring-boot:run
   ```

2. **Refresh Frontend** (or it will auto-reload):
   ```bash
   cd frontend
   npm run dev
   ```

3. **Test the Feature**:
   - Create a new house with electricity account ID
   - Edit an existing house to add electricity account ID
   - Verify it's saved and retrieved correctly

4. **Optional Enhancements** (Future):
   - Display electricity account ID on house cards
   - Add validation for electricity account ID format
   - Add bulk import for electricity accounts
   - Create reports grouped by electricity accounts

## 🎉 Summary

Successfully added **Electricity Account ID / BESCOM ID** field to houses:

✅ Database column added via Liquibase
✅ Backend entities and DTOs updated
✅ Service layer handles create/update
✅ Frontend form includes the field
✅ Proper UI with placeholder and helper text
✅ Complete documentation

The feature is ready to use! 🚀

