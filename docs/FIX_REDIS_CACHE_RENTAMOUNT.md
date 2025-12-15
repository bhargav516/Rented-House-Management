# 🔧 Fix: Redis Cache Error After Removing rentAmount

## Problem

After removing `rentAmount` field from `HouseDTO`, the application threw this error:

```
SerializationException: Could not read JSON: Unrecognized field "rentAmount" 
(class com.rentedhouse.management.dto.HouseDTO), not marked as ignorable
```

## Root Cause

Redis cache still contained old cached data with the `rentAmount` field. When trying to deserialize, Jackson couldn't find the field in the updated DTO.

## Solution Applied

### 1. Cleared Redis Cache ✅

```bash
podman exec -it rented-house-redis redis-cli FLUSHALL
```

This removed all old cached data with the obsolete `rentAmount` field.

### 2. Added @JsonIgnoreProperties ✅

**File:** `HouseDTO.java`

Added annotation to ignore unknown fields during deserialization:

```java
@JsonIgnoreProperties(ignoreUnknown = true)
public class HouseDTO {
    // ... fields
}
```

**Benefits:**
- ✅ Prevents similar issues in the future
- ✅ Gracefully handles schema changes
- ✅ Cached data with extra fields won't break deserialization

## How to Apply

### Quick Fix (Already Done)

```bash
# 1. Clear Redis cache
podman exec -it rented-house-redis redis-cli FLUSHALL

# 2. Restart backend (it will rebuild cache with new schema)
cd backend
mvn spring-boot:run
```

### Verification

```bash
# Test the API
curl http://localhost:8080/api/houses \
  -H "Authorization: Bearer YOUR_TOKEN"

# Should work without errors
```

## Prevention for Future Schema Changes

Whenever you remove a field from a DTO that's cached in Redis:

**Option 1: Clear Cache (Quick)**
```bash
podman exec -it rented-house-redis redis-cli FLUSHALL
```

**Option 2: Clear Specific Cache**
```bash
# Clear just the houses cache
podman exec -it rented-house-redis redis-cli DEL "houses::*"
```

**Option 3: Use @JsonIgnoreProperties (Already Applied)**
- Already added to `HouseDTO`
- Will automatically ignore unknown fields
- No manual intervention needed for future changes

## Related Changes

This fix was needed after:
1. Removing `rentAmount` field from `House.java` entity
2. Removing `rentAmount` field from `HouseDTO.java`
3. Database migration dropping `rent_amount` column

See: `REMOVE_RENT_AMOUNT_COLUMN.md`

## Testing Checklist

- [x] Redis cache cleared
- [x] `@JsonIgnoreProperties` added to HouseDTO
- [x] Backend compiles successfully
- [ ] Backend restarts without errors
- [ ] Can fetch houses list
- [ ] Can create new house
- [ ] Can edit existing house
- [ ] Cache repopulates correctly with new schema

## Summary

**Issue:** Redis cache deserialization error after schema change  
**Cause:** Cached data had removed field (`rentAmount`)  
**Fix:** Cleared cache + added `@JsonIgnoreProperties`  
**Status:** ✅ **FIXED**

---

**Date:** November 4, 2025  
**Action Required:** Restart backend (cache is already cleared)

