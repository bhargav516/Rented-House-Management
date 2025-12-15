# Custom Tenant Terms Feature

## Overview
This feature allows landlords to **customize rent, maintenance, and security deposit** when assigning a tenant to a house. This is useful when landlords negotiate different terms with different tenants.

## What's Been Implemented

### Backend Changes

#### 1. **AssignTenantRequest DTO** (Updated)
Added optional fields to allow custom terms:

```java
public class AssignTenantRequest {
    @NotNull
    private Long houseId;
    
    @NotNull
    private Long tenantId;
    
    // Optional: Override base rent for this tenant
    private BigDecimal baseRent;
    
    // Optional: Override maintenance charge for this tenant
    private BigDecimal maintenanceCharge;
    
    // Optional: Override security deposit for this tenant
    private BigDecimal securityDeposit;
}
```

#### 2. **HouseService.assignTenant()** (Updated)
Now accepts `AssignTenantRequest` object and updates house fields if custom values are provided:

```java
public HouseDTO assignTenant(AssignTenantRequest request, Long landlordId) {
    // ... validation logic ...
    
    // Update house details
    house.setTenant(tenant);
    house.setOccupancyStatus(House.OccupancyStatus.OCCUPIED);
    house.setOccupiedDate(LocalDateTime.now());
    
    // Update rent, maintenance, and deposit if provided
    if (request.getBaseRent() != null) {
        house.setBaseRent(request.getBaseRent());
    }
    
    if (request.getMaintenanceCharge() != null) {
        house.setMaintenanceCharge(request.getMaintenanceCharge());
    }
    
    if (request.getSecurityDeposit() != null) {
        house.setSecurityDeposit(request.getSecurityDeposit());
    }
    
    return entityMapper.toHouseDTO(house);
}
```

**Key Points:**
- If custom values are provided, they **override** the existing house values
- If custom values are NOT provided (null), the existing house values are **kept unchanged**
- The house record is updated permanently with the new values
- Logs are generated when custom terms are applied

#### 3. **HouseController.assignTenant()** (Updated)
Updated to pass the entire request object:

```java
public ResponseEntity<ApiResponse<HouseDTO>> assignTenant(
        @Valid @RequestBody AssignTenantRequest request,
        @RequestHeader("Authorization") String token) {
    
    Long landlordId = extractUserIdFromToken(token);
    HouseDTO house = houseService.assignTenant(request, landlordId);
    return ResponseEntity.ok(ApiResponse.success("Tenant assigned successfully", house));
}
```

### Frontend Changes

#### 1. **Houses.jsx - State Variables** (Added)
Added state to track custom values:

```javascript
const [customBaseRent, setCustomBaseRent] = useState('')
const [customMaintenanceCharge, setCustomMaintenanceCharge] = useState('')
const [customSecurityDeposit, setCustomSecurityDeposit] = useState('')
```

#### 2. **handleAssignTenant()** (Updated)
Pre-fills form with current house values:

```javascript
const handleAssignTenant = async (house) => {
  setSelectedHouse(house)
  // Set default values from house
  setCustomBaseRent(house.baseRent || '')
  setCustomMaintenanceCharge(house.maintenanceCharge || '')
  setCustomSecurityDeposit(house.securityDeposit || '')
  
  // ... fetch available tenants ...
}
```

#### 3. **handleConfirmAssignTenant()** (Updated)
Sends custom values to backend:

```javascript
const handleConfirmAssignTenant = async () => {
  const payload = {
    houseId: selectedHouse.id,
    tenantId: selectedTenant,
  }
  
  // Add custom values if provided
  if (customBaseRent) {
    payload.baseRent = parseFloat(customBaseRent)
  }
  if (customMaintenanceCharge) {
    payload.maintenanceCharge = parseFloat(customMaintenanceCharge)
  }
  if (customSecurityDeposit) {
    payload.securityDeposit = parseFloat(customSecurityDeposit)
  }

  await houseAPI.assignTenant(payload)
  // ... success handling ...
}
```

#### 4. **Assign Tenant Modal** (Enhanced UI)
Upgraded modal with editable fields:

```jsx
<Dialog open={assignTenantModalOpen} maxWidth="md" fullWidth>
  <DialogTitle>Assign Tenant to {selectedHouse?.houseName}</DialogTitle>
  <DialogContent>
    <Grid container spacing={2}>
      {/* Tenant Selection */}
      <Grid item xs={12}>
        <TextField
          select
          label="Select Tenant"
          value={selectedTenant}
          onChange={(e) => setSelectedTenant(e.target.value)}
        >
          {/* Tenant options */}
        </TextField>
      </Grid>

      {/* Divider */}
      <Grid item xs={12}>
        <Divider>
          <Typography variant="caption">
            Customize Terms (Optional)
          </Typography>
        </Divider>
        <Typography variant="caption">
          Negotiate custom rent, maintenance, and deposit for this tenant
        </Typography>
      </Grid>

      {/* Base Rent */}
      <Grid item xs={12} sm={4}>
        <TextField
          type="number"
          label="Base Rent (₹/month)"
          value={customBaseRent}
          onChange={(e) => setCustomBaseRent(e.target.value)}
          helperText={`Current: ₹${selectedHouse?.baseRent?.toLocaleString()}`}
        />
      </Grid>

      {/* Maintenance */}
      <Grid item xs={12} sm={4}>
        <TextField
          type="number"
          label="Maintenance (₹/month)"
          value={customMaintenanceCharge}
          onChange={(e) => setCustomMaintenanceCharge(e.target.value)}
          helperText={`Current: ₹${selectedHouse?.maintenanceCharge?.toLocaleString()}`}
        />
      </Grid>

      {/* Security Deposit */}
      <Grid item xs={12} sm={4}>
        <TextField
          type="number"
          label="Security Deposit (₹)"
          value={customSecurityDeposit}
          onChange={(e) => setCustomSecurityDeposit(e.target.value)}
          helperText={`Current: ₹${selectedHouse?.securityDeposit?.toLocaleString()}`}
        />
      </Grid>

      {/* Info Note */}
      <Grid item xs={12}>
        <Typography variant="caption" color="info.main">
          💡 Leave empty to keep current house values. Enter new values to customize.
        </Typography>
      </Grid>
    </Grid>
  </DialogContent>
  <DialogActions>
    <Button onClick={onClose}>Cancel</Button>
    <Button variant="contained" onClick={handleConfirmAssignTenant}>
      Assign Tenant
    </Button>
  </DialogActions>
</Dialog>
```

## Visual Guide

### Before (Old Modal)
```
┌─────────────────────────────┐
│ Assign Tenant to 101        │
├─────────────────────────────┤
│                             │
│ Select Tenant:              │
│ [John Doe - john@email.com] │
│                             │
│ [Cancel]     [Assign]       │
└─────────────────────────────┘
```

### After (New Modal)
```
┌───────────────────────────────────────────────┐
│ Assign Tenant to 101                          │
├───────────────────────────────────────────────┤
│                                               │
│ Select Tenant:                                │
│ [John Doe - john@email.com ▼]               │
│                                               │
│ ─── Customize Terms (Optional) ───            │
│ Negotiate custom rent, maintenance, deposit   │
│                                               │
│ ┌────────────┐ ┌────────────┐ ┌────────────┐ │
│ │ Base Rent  │ │ Maintenance│ │ Deposit    │ │
│ │ [6500]     │ │ [150]      │ │ [12000]    │ │
│ │ Current:   │ │ Current:   │ │ Current:   │ │
│ │ ₹6,000     │ │ ₹100       │ │ ₹10,000    │ │
│ └────────────┘ └────────────┘ └────────────┘ │
│                                               │
│ 💡 Leave empty to keep current house values.  │
│    Enter new values to customize.             │
│                                               │
│ [Cancel]                   [Assign Tenant]    │
└───────────────────────────────────────────────┘
```

## Use Cases

### Use Case 1: Keep Default Values
**Scenario:** House has standard terms, no negotiation needed

**Action:**
1. Landlord clicks "Assign Tenant"
2. Selects tenant from dropdown
3. **Leaves all custom fields empty**
4. Clicks "Assign Tenant"

**Result:**
- Tenant assigned to house
- House keeps existing rent, maintenance, deposit values
- No changes to house financial terms

### Use Case 2: Negotiate Lower Rent
**Scenario:** Tenant negotiates lower rent due to long-term commitment

**Action:**
1. Landlord clicks "Assign Tenant"
2. Selects tenant from dropdown
3. House shows: Base Rent ₹6,000
4. **Landlord enters: ₹5,500** in Base Rent field
5. Leaves maintenance and deposit empty
6. Clicks "Assign Tenant"

**Result:**
- Tenant assigned to house
- **Base Rent updated to ₹5,500** (overrides ₹6,000)
- Maintenance and deposit remain unchanged
- Future rent calculations use ₹5,500

### Use Case 3: Custom Terms Package
**Scenario:** Landlord offers special package with higher deposit, lower rent

**Action:**
1. Landlord clicks "Assign Tenant"
2. Selects tenant
3. House shows: Rent ₹6,000 | Maintenance ₹100 | Deposit ₹10,000
4. **Landlord enters:**
   - Base Rent: ₹5,000 (lower rent)
   - Maintenance: ₹100 (unchanged, but could edit)
   - Deposit: ₹15,000 (higher deposit)
5. Clicks "Assign Tenant"

**Result:**
- Tenant assigned with completely custom terms
- All three values updated in house record
- Rent records will use new ₹5,000 base rent
- Settlement will use new ₹15,000 deposit

### Use Case 4: Increase Maintenance
**Scenario:** Tenant has pets, landlord charges extra maintenance

**Action:**
1. Landlord clicks "Assign Tenant"
2. Selects tenant
3. House shows: Maintenance ₹100
4. **Landlord enters: ₹300** (higher for pet maintenance)
5. Leaves rent and deposit empty
6. Clicks "Assign Tenant"

**Result:**
- Tenant assigned
- Maintenance updated to ₹300
- Rent and deposit unchanged
- Monthly rent calculations include ₹300 maintenance

## API Request Examples

### Example 1: Assign with Default Values
```json
POST /api/houses/assign-tenant
{
  "houseId": 1,
  "tenantId": 5
}
```
**Result:** Tenant assigned, all house values remain unchanged

### Example 2: Assign with Custom Rent
```json
POST /api/houses/assign-tenant
{
  "houseId": 1,
  "tenantId": 5,
  "baseRent": 5500.00
}
```
**Result:** Tenant assigned, base rent updated to ₹5,500

### Example 3: Assign with All Custom Terms
```json
POST /api/houses/assign-tenant
{
  "houseId": 1,
  "tenantId": 5,
  "baseRent": 5000.00,
  "maintenanceCharge": 300.00,
  "securityDeposit": 15000.00
}
```
**Result:** Tenant assigned, all three values updated

## Impact on Other Features

### ✅ Rent Generation
When generating monthly rent, the system uses the **current house values** (which may have been customized):

```java
// RentService.generateMonthlyRent()
BigDecimal baseRent = house.getBaseRent(); // Uses custom value if set
BigDecimal maintenance = house.getMaintenanceCharge(); // Uses custom value if set
```

### ✅ Tenant Settlement
When calculating move-out settlement, uses **current house values**:

```java
// TenantSettlementService.calculateSettlement()
BigDecimal baseRent = house.getBaseRent(); // Custom negotiated rent
BigDecimal securityDeposit = house.getSecurityDeposit(); // Custom deposit
```

### ✅ House Display
House cards and details show the **actual current values**:

```jsx
<Typography>
  ₹{house.baseRent.toLocaleString()}/month
  {house.maintenanceCharge > 0 && ` + ₹${house.maintenanceCharge.toLocaleString()}`}
</Typography>
```

## Database Changes
No schema changes required! Uses existing columns:
- `houses.base_rent`
- `houses.maintenance_charge`
- `houses.security_deposit`

## Benefits

### For Landlords:
✅ **Flexibility** - Negotiate custom terms per tenant  
✅ **Competitive** - Offer deals to good tenants  
✅ **Transparent** - Terms clearly shown during assignment  
✅ **Simple** - Optional fields, defaults to house values  

### For Tenants:
✅ **Negotiable** - Can negotiate better terms  
✅ **Clear** - Sees exact terms agreed upon  
✅ **Fair** - Custom terms honored in rent calculations  

## Testing

### Manual Testing Steps:

1. **Test Default Assignment:**
   - Click "Assign Tenant" on any house
   - Select a tenant
   - Don't enter any custom values
   - Assign
   - ✅ Verify house values unchanged

2. **Test Custom Rent:**
   - Click "Assign Tenant"
   - Select tenant
   - Enter custom base rent (e.g., ₹5,500)
   - Assign
   - ✅ Verify rent updated in house details
   - ✅ Verify rent generation uses new value

3. **Test All Custom Terms:**
   - Click "Assign Tenant"
   - Select tenant
   - Enter custom rent, maintenance, deposit
   - Assign
   - ✅ Verify all three values updated
   - ✅ Verify settlement uses new deposit
   - ✅ Verify rent uses new base rent and maintenance

4. **Test Edge Cases:**
   - Enter 0 values
   - Enter very large values
   - Enter decimal values
   - Leave some fields empty, fill others

## Notes

- **Optional Fields:** All custom fields are optional
- **Permanent Change:** Custom values permanently update the house record
- **Future Impact:** Rent calculations and settlements use the updated values
- **Per-Tenant:** Each tenant can have different terms for the same house (over time)
- **No History:** Currently doesn't track historical terms (future enhancement)

## Future Enhancements

1. **Terms History:** Track what terms each tenant had
2. **Expiry Date:** Set terms that expire after X months
3. **Bulk Apply:** Apply same custom terms to multiple houses
4. **Templates:** Save common term packages as templates
5. **Approval Workflow:** Require approval for terms outside normal range
6. **Notes Field:** Add notes explaining why terms were customized

## Conclusion

This feature provides **complete flexibility** for landlords to negotiate custom terms while maintaining a **simple, user-friendly interface**. It integrates seamlessly with existing rent and settlement features, ensuring all financial calculations use the correct negotiated values.

**Status: ✅ Complete and Ready to Use!**

