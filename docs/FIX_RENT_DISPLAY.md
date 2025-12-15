# 🔧 Fix: Rent Display Update

## Problem

The application was showing two rent fields which was confusing:
1. **Rent Amount (₹)** - Old field (deprecated)
2. **Base Rent (₹/month)** - New field for rent calculations

The UI (Houses page, Building Details) was still displaying the old `rentAmount` field instead of the new `baseRent` and `maintenanceCharge` fields.

## Solution

### 1. Frontend Updates ✅

#### Files Modified:
- `frontend/src/components/HouseModal.jsx` - Removed duplicate rent field
- `frontend/src/pages/landlord/Houses.jsx` - Updated to show Base Rent + Maintenance
- `frontend/src/pages/landlord/BuildingDetails.jsx` - Updated to show Base Rent + Maintenance

#### Changes:

**Before:**
```jsx
₹{house.rentAmount?.toLocaleString()} / month
```

**After:**
```jsx
₹{(house.baseRent || 0).toLocaleString()} / month
{house.maintenanceCharge > 0 && (
  <Typography variant="caption" color="text.secondary">
    + ₹{house.maintenanceCharge?.toLocaleString()} maintenance
  </Typography>
)}
```

### 2. Data Migration 📊

Created SQL migration script to copy old `rent_amount` values to `base_rent`:

**File:** `migrate-rent-data.sql`

```sql
-- Copy rent_amount to base_rent where base_rent is null
UPDATE houses
SET base_rent = rent_amount
WHERE base_rent IS NULL AND rent_amount IS NOT NULL;

-- Set default maintenance_charge to 0
UPDATE houses
SET maintenance_charge = 0
WHERE maintenance_charge IS NULL;
```

### 3. Easy Migration Script 🚀

**File:** `run-rent-migration.sh`

Simple script to run the migration with confirmation.

## How to Apply the Fix

### Step 1: Migrate Existing Data

```bash
cd /Users/b0n02gu/Documents/RentedHouseManagement

# Run the migration script
./run-rent-migration.sh

# Or manually:
podman exec -i rented-house-postgres psql -U postgres -d rented_house_db < migrate-rent-data.sql
```

### Step 2: Restart Backend (if running)

```bash
# Stop the backend (Ctrl+C in the terminal where it's running)

# Start it again
cd backend
mvn spring-boot:run
```

### Step 3: Refresh Frontend

```bash
# Just refresh your browser (Ctrl+R or Cmd+R)
# Or restart frontend if needed:
cd frontend
npm run dev
```

## What Changed in the UI

### House Card Display

**Before:**
```
Rent & Deposit
₹6,000 / month
Deposit: ₹10,000
```

**After:**
```
Rent & Deposit
₹5,000 / month
+ ₹1,000 maintenance
Deposit: ₹10,000
```

### House Modal (Add/Edit)

**Before:**
- Rent Amount (₹) *
- Base Rent (₹/month)
- Maintenance Charge (₹/month)

**After:**
- Base Rent (₹/month) * ← Only this one, marked as required
- Maintenance Charge (₹/month)

## Benefits

1. ✅ **No Confusion** - Only one rent field to manage
2. ✅ **Clear Breakdown** - Shows base rent + maintenance separately
3. ✅ **Accurate Calculations** - Rent management system uses correct values
4. ✅ **Backward Compatible** - Old data migrated automatically
5. ✅ **Better UX** - Users understand what each charge is for

## Database Schema

The `houses` table now uses:

| Field | Type | Purpose |
|-------|------|---------|
| `rent_amount` | DECIMAL(10,2) | Deprecated (for backward compatibility) |
| `base_rent` | DECIMAL(10,2) | **Primary** - Monthly base rent |
| `maintenance_charge` | DECIMAL(10,2) | **Optional** - Monthly maintenance |

**Note:** `rent_amount` is automatically set to `baseRent` value when submitting the form for backward compatibility with existing code.

## Verification

### Check if Migration Worked

```sql
-- Run this in PostgreSQL
SELECT 
    id,
    house_name,
    rent_amount as "Old Rent",
    base_rent as "Base Rent",
    maintenance_charge as "Maintenance",
    (base_rent + COALESCE(maintenance_charge, 0)) as "Total"
FROM houses
ORDER BY id;
```

### Expected Results

All houses should have:
- `base_rent` populated (copied from `rent_amount` if it was null)
- `maintenance_charge` set to 0 if it was null
- Display showing "₹X,XXX / month" with optional maintenance line

## Troubleshooting

### Issue: Still showing old values

**Solution:**
1. Clear browser cache (Ctrl+Shift+Del)
2. Hard refresh (Ctrl+Shift+R)
3. Check if backend was restarted

### Issue: Rent showing ₹0

**Solution:**
1. Run the migration script: `./run-rent-migration.sh`
2. Or manually update houses in the UI with correct base rent values

### Issue: Migration script fails

**Solution:**
```bash
# Check if PostgreSQL is running
podman ps | grep postgres

# If not running, start it
./start-local.sh

# Then run migration again
./run-rent-migration.sh
```

## Files Changed

### Frontend
1. ✅ `frontend/src/components/HouseModal.jsx` - Removed duplicate rent field, made base rent required
2. ✅ `frontend/src/pages/landlord/Houses.jsx` - Updated rent display
3. ✅ `frontend/src/pages/landlord/BuildingDetails.jsx` - Updated rent display

### Backend
- No changes needed (already supports both fields)

### Database Migration
1. ✅ `migrate-rent-data.sql` - SQL script to migrate data
2. ✅ `run-rent-migration.sh` - Bash script to run migration

### Documentation
1. ✅ `FIX_RENT_DISPLAY.md` - This file

## Testing Checklist

- [ ] Run migration script successfully
- [ ] Restart backend
- [ ] Refresh frontend
- [ ] View Houses page - should show base rent + maintenance
- [ ] View Building Details - should show base rent + maintenance
- [ ] Edit a house - should see only Base Rent field (required)
- [ ] Create new house - base rent is required
- [ ] Generate rent - should use base rent + maintenance correctly

## Summary

Successfully consolidated rent display to show only **Base Rent** and **Maintenance Charge**, eliminating confusion from having two rent fields. All existing data is preserved and migrated automatically.

---

**Date:** November 4, 2025  
**Status:** ✅ Fixed  
**Migration Required:** Yes (run `./run-rent-migration.sh`)

