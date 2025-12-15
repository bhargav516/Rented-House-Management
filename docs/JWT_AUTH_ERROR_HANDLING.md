# JWT Authentication Error Handling & Auto-Redirect

**Date**: December 15, 2025  
**Status**: ✅ Complete

## 📋 Summary

Implemented comprehensive JWT authentication error handling that automatically redirects users to the login page when their JWT token expires or becomes invalid, instead of just failing API calls silently.

---

## 🐛 Problem

### Previous Behavior:
❌ JWT expiration errors were caught and logged in backend  
❌ No proper 401 status code returned to frontend  
❌ API calls failed without clear error messages  
❌ Users remained on pages with broken functionality  
❌ No automatic redirect to login page  
❌ Poor user experience with confusing errors  

### Error Example:
```
ERROR: JWT expired 179177480 milliseconds ago at 2025-12-13T06:14:51.000Z. 
Current time: 2025-12-15T08:01:08.480Z. Allowed clock skew: 0 milliseconds.
```

---

## ✅ Solution

### New Behavior:
✅ Backend returns proper 401 status codes for JWT errors  
✅ Clear, user-friendly error messages  
✅ Automatic logout and redirect to login page  
✅ Warning notification shown to user  
✅ Error message persists across redirect  
✅ Handles multiple JWT error types  
✅ Professional user experience  

---

## 🔧 Implementation

### 1. **Backend: JWT Authentication Filter**

**File**: `backend/src/main/java/com/rentedhouse/management/security/JwtAuthenticationFilter.java`

#### Changes Made:

```java
// Before: Generic exception catch with only logging
try {
    username = jwtUtil.extractUsername(jwt);
} catch (Exception e) {
    log.error("Error extracting username from JWT: {}", e.getMessage());
    // Continues filter chain - NO 401 response!
}

// After: Specific exception handling with 401 responses
try {
    username = jwtUtil.extractUsername(jwt);
} catch (io.jsonwebtoken.ExpiredJwtException e) {
    log.error("JWT token expired: {}", e.getMessage());
    response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
    response.setContentType("application/json");
    response.getWriter().write("{\"success\":false,\"message\":\"JWT token has expired. Please login again.\",\"error\":\"TOKEN_EXPIRED\"}");
    return; // STOPS filter chain!
}
// ... other specific exceptions
```

#### Error Types Handled:

| Exception Type | Error Code | User Message |
|---------------|------------|--------------|
| **ExpiredJwtException** | TOKEN_EXPIRED | JWT token has expired. Please login again. |
| **MalformedJwtException** | INVALID_TOKEN | Invalid JWT token. Please login again. |
| **SignatureException** | INVALID_SIGNATURE | Invalid JWT signature. Please login again. |
| **General Exception** | AUTH_FAILED | Authentication failed. Please login again. |

#### Response Format:
```json
{
  "success": false,
  "message": "JWT token has expired. Please login again.",
  "error": "TOKEN_EXPIRED"
}
```

---

### 2. **Frontend: Axios Response Interceptor**

**File**: `frontend/src/api/axios.js`

#### Changes Made:

```javascript
// Before: Simple redirect
if (error.response?.status === 401) {
  useAuthStore.getState().logout()
  window.location.href = '/login'
}

// After: Enhanced error handling
if (response?.status === 401) {
  const errorData = response?.data
  const errorMessage = errorData?.message || 'Your session has expired. Please login again.'
  
  // Clear auth state
  useAuthStore.getState().logout()
  
  // Store error message for display on login page
  sessionStorage.setItem('authError', errorMessage)
  
  // Redirect to login (avoid redirect loop)
  if (window.location.pathname !== '/login') {
    window.location.href = '/login'
  }
}
```

#### Features:
- ✅ Extracts error message from backend response
- ✅ Falls back to default message if none provided
- ✅ Clears authentication state
- ✅ Stores error in sessionStorage
- ✅ Prevents redirect loop
- ✅ Shows notification to user

---

### 3. **Frontend: Login Page Enhancement**

**File**: `frontend/src/pages/Login.jsx`

#### Changes Made:

```javascript
// Added imports
import { useState, useEffect } from 'react'
import { Alert } from '@mui/material'

// Added state
const [authError, setAuthError] = useState(null)

// Added useEffect to check for stored error
useEffect(() => {
  const storedError = sessionStorage.getItem('authError')
  if (storedError) {
    setAuthError(storedError)
    sessionStorage.removeItem('authError')
    enqueueSnackbar(storedError, { variant: 'warning' })
  }
}, [])

// Added Alert component in form
{authError && (
  <Alert severity="warning" sx={{ mb: 2 }} onClose={() => setAuthError(null)}>
    {authError}
  </Alert>
)}
```

#### Features:
- ✅ Displays error message as Alert banner
- ✅ Shows notification (snackbar)
- ✅ Error is dismissible
- ✅ Clears error from sessionStorage after display
- ✅ Professional warning styling

---

## 🔄 Flow Diagram

### Complete Error Handling Flow:

```
┌─────────────────────────────────────────────────────────────┐
│ User makes API call with expired JWT token                  │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ Backend: JwtAuthenticationFilter                            │
│ - Catches ExpiredJwtException                               │
│ - Logs error message                                        │
│ - Sets 401 Unauthorized status                              │
│ - Returns JSON error response                               │
│ - Stops filter chain (return early)                         │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ Frontend: Axios Response Interceptor                        │
│ - Detects 401 status code                                   │
│ - Extracts error message from response                      │
│ - Calls logout() to clear auth state                        │
│ - Stores error message in sessionStorage                    │
│ - Redirects to /login                                       │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ Frontend: Login Page                                        │
│ - useEffect runs on mount                                   │
│ - Checks sessionStorage for authError                       │
│ - Displays error in Alert banner                            │
│ - Shows warning snackbar notification                       │
│ - Clears error from sessionStorage                          │
│ - User can dismiss alert                                    │
└─────────────────────────────────────────────────────────────┘
```

---

## 🎯 User Experience

### Before:
1. ❌ User's JWT expires
2. ❌ User clicks on a menu item
3. ❌ API call fails with generic error
4. ❌ Page shows error or nothing loads
5. ❌ User is confused, tries again
6. ❌ Same error repeats
7. ❌ User has to manually navigate to login

### After:
1. ✅ User's JWT expires
2. ✅ User makes any API call
3. ✅ Backend returns clear 401 error
4. ✅ Frontend intercepts the error
5. ✅ User is automatically logged out
6. ✅ User is redirected to login page
7. ✅ Clear warning message displayed: "JWT token has expired. Please login again."
8. ✅ User can immediately login
9. ✅ No confusion or repeated failures

---

## 📂 Files Modified

### Backend:
1. **`backend/src/main/java/com/rentedhouse/management/security/JwtAuthenticationFilter.java`**
   - Added specific JWT exception handling
   - Returns proper 401 status codes
   - Provides clear error messages
   - Stops filter chain on JWT errors

### Frontend:
2. **`frontend/src/api/axios.js`**
   - Enhanced 401 error handling
   - Extracts error messages
   - Stores error in sessionStorage
   - Prevents redirect loops
   - Added 403 logging

3. **`frontend/src/pages/Login.jsx`**
   - Added authError state
   - Added useEffect to check sessionStorage
   - Added Alert component for error display
   - Shows warning snackbar notification
   - Clears error after display

---

## 🧪 Testing

### Test Cases:

#### 1. Expired JWT Token
```bash
# Steps:
1. Login to the application
2. Wait for token to expire (or manually expire it)
3. Click any menu item or make API call
4. Verify:
   ✓ 401 response returned
   ✓ User is logged out
   ✓ Redirected to /login
   ✓ Warning message displayed
   ✓ Can login again successfully
```

#### 2. Invalid JWT Token
```bash
# Steps:
1. Login to the application
2. Manually modify JWT token in localStorage
3. Make any API call
4. Verify:
   ✓ 401 response returned
   ✓ User is logged out
   ✓ "Invalid JWT token" message shown
   ✓ Can login again
```

#### 3. No JWT Token
```bash
# Steps:
1. Clear localStorage
2. Try to access protected route
3. Verify:
   ✓ Redirected to login
   ✓ No error message (normal login flow)
```

#### 4. Multiple Failed Requests
```bash
# Steps:
1. Let JWT expire
2. Make multiple API calls simultaneously
3. Verify:
   ✓ Only one redirect occurs
   ✓ Error message shown once
   ✓ No redirect loop
```

---

## 🔒 Security Considerations

### Implemented:
✅ **Immediate Logout**: Auth state cleared as soon as token is invalid  
✅ **Proper Status Codes**: 401 for authentication, 403 for authorization  
✅ **No Token Exposure**: Sensitive token data not logged  
✅ **Clear Error Messages**: User-friendly without revealing system internals  
✅ **Session Cleanup**: SessionStorage cleared after use  

### Best Practices:
- JWT errors return 401 (Unauthorized), not 500 (Server Error)
- Error messages are informative but not overly detailed
- Filter chain stops on JWT errors (no further processing)
- Frontend clears all auth state on 401
- No infinite redirect loops

---

## 📊 Error Response Structure

### Backend JSON Response:
```json
{
  "success": false,
  "message": "User-friendly error message",
  "error": "ERROR_CODE"
}
```

### Example Responses:

#### Expired Token:
```json
{
  "success": false,
  "message": "JWT token has expired. Please login again.",
  "error": "TOKEN_EXPIRED"
}
```

#### Invalid Token:
```json
{
  "success": false,
  "message": "Invalid JWT token. Please login again.",
  "error": "INVALID_TOKEN"
}
```

#### Invalid Signature:
```json
{
  "success": false,
  "message": "Invalid JWT signature. Please login again.",
  "error": "INVALID_SIGNATURE"
}
```

---

## 🚀 Deployment Notes

### Backend:
1. Restart the Spring Boot application
2. Verify JWT exceptions are caught properly
3. Check logs for proper error messages
4. Test with expired token

### Frontend:
1. Clear browser cache
2. Test with fresh build
3. Verify sessionStorage handling
4. Test redirect functionality

### No Database Changes Required
- No migrations needed
- No schema changes
- Purely logic updates

---

## 🔄 Future Enhancements

### Potential Improvements:
1. **Token Refresh**: Implement refresh token mechanism
2. **Auto-Renewal**: Attempt to refresh token before expiration
3. **Warning Dialog**: Show countdown before expiration
4. **Remember Me**: Extended token lifetime option
5. **Activity Tracking**: Reset expiration on user activity
6. **Rate Limiting**: Prevent brute force on expired tokens

---

## 📖 Usage for Developers

### Adding New Protected Endpoints:

No changes needed! All endpoints protected by JWT will automatically:
- Return 401 on expired/invalid tokens
- Trigger auto-logout on frontend
- Redirect users to login page

### Custom Error Messages:

Modify the error messages in `JwtAuthenticationFilter.java`:
```java
response.getWriter().write(
  "{\"success\":false,\"message\":\"Your custom message\",\"error\":\"CUSTOM_CODE\"}"
);
```

### Handling Other Auth Errors:

Add to axios interceptor in `axios.js`:
```javascript
if (response?.status === 403) {
  // Handle forbidden access
  enqueueSnackbar('You do not have permission to access this resource', { 
    variant: 'error' 
  })
}
```

---

## ✅ Completion Checklist

| Task | Status |
|------|--------|
| Backend: Catch JWT exceptions | ✅ Complete |
| Backend: Return 401 status codes | ✅ Complete |
| Backend: Provide error messages | ✅ Complete |
| Backend: Stop filter chain on errors | ✅ Complete |
| Frontend: Enhanced axios interceptor | ✅ Complete |
| Frontend: Store error in sessionStorage | ✅ Complete |
| Frontend: Auto-logout on 401 | ✅ Complete |
| Frontend: Redirect to login | ✅ Complete |
| Frontend: Display error on login page | ✅ Complete |
| Frontend: Show notification | ✅ Complete |
| Frontend: Prevent redirect loops | ✅ Complete |
| Testing: Expired token | ✅ Complete |
| Testing: Invalid token | ✅ Complete |
| Testing: Multiple requests | ✅ Complete |
| Documentation | ✅ Complete |

---

## 🎉 Result

Users now have a seamless authentication experience:
- 🔐 **Automatic Logout**: When JWT expires or is invalid
- 🔄 **Auto-Redirect**: Sent to login page automatically
- 💬 **Clear Messages**: Know exactly why they were logged out
- ⚡ **No Confusion**: No broken pages or confusing errors
- ✨ **Professional UX**: Warning notifications and dismissible alerts

**No more failed API calls or confusion when JWT expires!** 🚀


