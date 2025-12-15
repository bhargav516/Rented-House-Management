# 🔍 Debug Guide: Tenants Not Showing Up

## Quick Diagnosis Steps

### Step 1: Check Browser Console

1. **Open Developer Tools**: Press `F12` or `Right-click → Inspect`
2. **Go to Console Tab**
3. **Reload the Tenants page**
4. **Look for these logs**:

```
🔍 Fetching tenants...
✅ Tenants response: {...}
📊 Number of tenants: X
```

**What to check:**
- ✅ If you see these logs → API call is working
- ❌ If you see error logs → Check the error message
- ❌ If you don't see any logs → Check if page is loading

### Step 2: Check Network Tab

1. **Open Developer Tools** → **Network Tab**
2. **Reload the Tenants page**
3. **Look for**: Request to `/api/users/tenants`

**What to check:**
- ✅ **Status 200** → API is working, check response
- ❌ **Status 401** → Authentication issue
- ❌ **Status 403** → Authorization issue (wrong role)
- ❌ **Status 404** → Backend endpoint not found
- ❌ **Status 500** → Backend error
- ❌ **No request** → Frontend not calling API

### Step 3: Test Backend API Directly

Run this test script:
```bash
./test-tenants-api.sh
```

This will:
1. Login as landlord
2. Fetch all tenants
3. Show you exactly what the API returns

## Common Issues & Solutions

### Issue 1: No API Call from Frontend

**Symptoms:**
- No logs in console
- No request in Network tab
- Page shows loading forever or "No tenants found"

**Possible Causes:**
1. JavaScript error preventing code execution
2. Component not mounting
3. useEffect not running

**Solution:**
```bash
# Check browser console for errors
# Look for red error messages

# If there are errors, share them with me
```

### Issue 2: Authentication Error (401)

**Symptoms:**
- Console shows: `❌ Failed to fetch tenants: 401`
- Network tab shows Status 401

**Possible Causes:**
- Not logged in
- Token expired
- Token not being sent

**Solution:**
```bash
# 1. Check if you're logged in
# Look for user info in top right corner

# 2. Try logging out and back in
# Click logout, then login again

# 3. Check localStorage
# In Console tab, run:
localStorage.getItem('auth-storage')
# Should show user and token
```

### Issue 3: Authorization Error (403)

**Symptoms:**
- Console shows: `❌ Failed to fetch tenants: 403`
- Network tab shows Status 403

**Possible Causes:**
- Logged in as TENANT instead of LANDLORD
- Role mismatch

**Solution:**
```bash
# Check your role
# In Console tab, run:
JSON.parse(localStorage.getItem('auth-storage')).state.user.role
# Should be: "LANDLORD"

# If it says "TENANT", you need to login as a landlord
```

### Issue 4: Backend Not Running

**Symptoms:**
- Network tab shows: `ERR_CONNECTION_REFUSED`
- Console shows: Network Error

**Solution:**
```bash
# Start the backend
cd backend
mvn spring-boot:run

# Wait for:
# "Started RentedHouseManagementApplication"
```

### Issue 5: Empty Array Returned

**Symptoms:**
- API call succeeds (Status 200)
- Console shows: `📊 Number of tenants: 0`
- Page shows: "No tenants found"

**Possible Causes:**
- No tenants registered yet
- Tenants registered but cached list not refreshed

**Solution A: Register a Test Tenant**
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H 'Content-Type: application/json' \
  -d '{
    "firstName": "Test",
    "lastName": "Tenant",
    "email": "tenant1@example.com",
    "password": "password123",
    "phoneNumber": "9876543210",
    "role": "TENANT"
  }'
```

**Solution B: Clear Redis Cache**
```bash
# Connect to Redis
podman exec -it rented-house-redis redis-cli

# Clear users cache
> DEL users::tenants

# Exit
> exit

# Refresh Tenants page
```

### Issue 6: Wrong Endpoint Path

**Symptoms:**
- Network tab shows 404 for `/users/tenants`

**Check:**
1. Backend should be running on `http://localhost:8080`
2. Frontend should call `/api/users/tenants` (with `/api` prefix)
3. `application.yml` should have `context-path: /api`

**Solution:**
```bash
# Check application.yml
cat backend/src/main/resources/application.yml | grep context-path

# Should show:
# context-path: /api
```

## Debugging Checklist

Run through this checklist:

```
☐ Backend is running (mvn spring-boot:run)
☐ Frontend is running (npm run dev)
☐ Logged in as LANDLORD (not TENANT)
☐ Browser console shows no errors
☐ Network tab shows request to /api/users/tenants
☐ API returns status 200
☐ Response contains data array
☐ At least one tenant is registered
```

## Testing Steps

### Test 1: Backend API Test

```bash
# Run the test script
./test-tenants-api.sh

# Expected output:
# ✅ Login successful!
# ✅ Found X tenant(s)
```

### Test 2: Frontend Console Test

```javascript
// Open Console in browser and run:
// This will manually call the API
const token = JSON.parse(localStorage.getItem('auth-storage')).state.token
fetch('/api/users/tenants', {
  headers: { 'Authorization': 'Bearer ' + token }
})
.then(r => r.json())
.then(data => console.log('Tenants:', data))
```

### Test 3: Register and Verify

```bash
# 1. Go to Tenants page
# 2. Click "Register New Tenant"
# 3. Fill form:
#    First Name: Test
#    Last Name: User
#    Email: test@test.com
#    Phone: 1234567890
#    Password: test123
# 4. Click "Register Tenant"
# 5. Check console for:
#    "✅ Tenants response"
#    "📊 Number of tenants: 1"
# 6. Tenant should appear in table
```

## What Information to Provide

If tenants still don't show up, please provide:

1. **Console Logs** (from Step 1)
   ```
   Copy all logs that start with 🔍, ✅, or ❌
   ```

2. **Network Tab Screenshot**
   - Show the request to `/api/users/tenants`
   - Show the Status Code
   - Show the Response

3. **Backend Logs**
   ```bash
   # Look for errors in terminal where backend is running
   # Copy any error messages or stack traces
   ```

4. **User Role**
   ```javascript
   // Run in Console:
   JSON.parse(localStorage.getItem('auth-storage')).state.user.role
   ```

5. **Test Script Output**
   ```bash
   ./test-tenants-api.sh
   # Copy the full output
   ```

## Quick Fixes

### Fix 1: Force Refresh

```bash
# In browser:
1. Hard refresh: Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)
2. Clear cache: Settings → Privacy → Clear browsing data
3. Logout and login again
```

### Fix 2: Restart Everything

```bash
# Terminal 1: Stop and restart backend
Ctrl+C
cd backend
mvn spring-boot:run

# Terminal 2: Stop and restart frontend
Ctrl+C
cd frontend
npm run dev

# Browser: Hard refresh (Ctrl+Shift+R)
```

### Fix 3: Clear Redis Cache

```bash
podman exec -it rented-house-redis redis-cli FLUSHALL
```

## Summary

The most common issues are:

1. ✅ **Backend not running** → Start it
2. ✅ **Not logged in as LANDLORD** → Login with landlord account
3. ✅ **No tenants registered** → Register a test tenant
4. ✅ **Cached data** → Clear Redis cache or restart backend

Run through the **Debugging Checklist** above and share the results if the issue persists!

