# Tenant Settlement Modal - Visual Guide

## What You'll See When Clicking "Remove Tenant"

### 🏠 Settlement Modal Layout

```
┌───────────────────────────────────────────────────────────┐
│  ⚠️  Tenant Move-Out Settlement                      ✕   │
├───────────────────────────────────────────────────────────┤
│                                                           │
│  ╔═══════════════════════════════════════════════════╗   │
│  ║  House: 101                  Tenant: John Doe     ║   │
│  ║  Occupied Since: 2025-01-15  Phone: 1234567890   ║   │
│  ║  Total Days: 294 days                             ║   │
│  ╚═══════════════════════════════════════════════════╝   │
│                                                           │
│  ┌─────────────────────────────────────────────────┐     │
│  │  Move-Out Date: [2025-11-04]  📅              │     │
│  │  Change this to recalculate prorated rent        │     │
│  └─────────────────────────────────────────────────┘     │
│                                                           │
│  ▼ Current Month (November 2025)                         │
│  ┌─────────────────────────────────────────────────┐     │
│  │  Days Occupied in Month    4 / 30 days          │     │
│  │  Base Rent (Prorated)      ₹800                 │     │
│  │                            (₹200/day × 4 days)  │     │
│  │  Maintenance (Prorated)    ₹13                  │     │
│  └─────────────────────────────────────────────────┘     │
│                                                           │
│  ⚠️  Pending Rent Arrears: ₹12,000                       │
│     From previous months                                  │
│                                                           │
│  ┌─────────────────────────────────────────────────┐     │
│  │  Actual Electricity Bill (₹)                    │     │
│  │  [1800]                                         │     │
│  │  Estimated: ₹1,500. Enter actual bill amount.  │     │
│  └─────────────────────────────────────────────────┘     │
│                                                           │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━   │
│                                                           │
│  ┌─────────────────────────────────────────────────┐     │
│  │  Prorated Rent                        ₹800      │     │
│  │  Prorated Maintenance                 ₹13       │     │
│  │  Electricity                          ₹1,800    │     │
│  │  Pending Arrears                      ₹12,000   │     │
│  │  ─────────────────────────────────────────────  │     │
│  │  Total Due                            ₹14,613   │     │
│  │  Less: Security Deposit              -₹10,000   │     │
│  │  ═════════════════════════════════════════════  │     │
│  │  Final Amount                    ₹4,613         │     │
│  │                           (To Collect)          │     │
│  └─────────────────────────────────────────────────┘     │
│                                                           │
│  ℹ️  Important Notes:                                     │
│  ┌─────────────────────────────────────────────────┐     │
│  │  1. Please verify actual electricity bill       │     │
│  │  2. Current electricity charge is estimated     │     │
│  │  3. Maintenance charges include: Common area... │     │
│  │  4. Prorated rent calculated as: (₹6000/30)×4  │     │
│  │  5. Security deposit will be adjusted           │     │
│  │  6. Please inspect property for damages         │     │
│  └─────────────────────────────────────────────────┘     │
│                                                           │
│  ☐ Record Final Payment                                  │
│     Check this to record that payment has been...        │
│                                                           │
│  [Shows when checked ↓]                                   │
│  ┌──────────────────────┐  ┌──────────────────────┐     │
│  │ Payment Received (₹) │  │ Payment Method ▼    │     │
│  │ [4613]              │  │ [Cash]              │     │
│  └──────────────────────┘  └──────────────────────┘     │
│                                                           │
│  ┌─────────────────────────────────────────────────┐     │
│  │  Notes                                          │     │
│  │  [Any additional notes about settlement...]     │     │
│  └─────────────────────────────────────────────────┘     │
│                                                           │
├───────────────────────────────────────────────────────────┤
│                         [Cancel]  [Confirm & Remove]  │   │
└───────────────────────────────────────────────────────────┘
```

## 📊 Calculation Examples

### Example 1: Tenant Owes Money
```
House: 101
Tenant: John Doe
Occupied: Jan 15, 2025 → Nov 4, 2025 (294 days)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CURRENT MONTH (November 2025)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Days in Month: 30
Days Occupied: 4 (Nov 1-4)

Base Rent: ₹6,000/month
  → Daily Rate: ₹6,000 ÷ 30 = ₹200/day
  → Prorated: ₹200 × 4 = ₹800

Maintenance: ₹100/month
  → Daily Rate: ₹100 ÷ 30 = ₹3.33/day
  → Prorated: ₹3.33 × 4 = ₹13.33

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
PENDING DUES
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
September Rent: ₹6,100 (unpaid)
October Rent:   ₹6,100 (unpaid)
Total Arrears:  ₹12,200

Electricity:    ₹1,800 (actual bill)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
FINAL CALCULATION
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Prorated Rent:        ₹800.00
Prorated Maintenance: ₹13.33
Electricity:          ₹1,800.00
Pending Arrears:      ₹12,200.00
                     ─────────
Total Due:            ₹14,813.33

Less: Security Deposit: -₹10,000.00
                       ═══════════
FINAL AMOUNT:         ₹4,813.33
                     (TO COLLECT FROM TENANT)
```

### Example 2: Refund to Tenant
```
House: 202
Tenant: Jane Smith
Occupied: Jan 1, 2025 → Nov 2, 2025 (306 days)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CURRENT MONTH (November 2025)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Days in Month: 30
Days Occupied: 2 (Nov 1-2)

Base Rent: ₹6,000/month
  → Daily Rate: ₹6,000 ÷ 30 = ₹200/day
  → Prorated: ₹200 × 2 = ₹400

Maintenance: ₹100/month
  → Daily Rate: ₹100 ÷ 30 = ₹3.33/day
  → Prorated: ₹3.33 × 2 = ₹6.67

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
PENDING DUES
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
No Pending Arrears: ₹0.00
Electricity:        ₹1,200 (actual bill)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
FINAL CALCULATION
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Prorated Rent:        ₹400.00
Prorated Maintenance: ₹6.67
Electricity:          ₹1,200.00
Pending Arrears:      ₹0.00
                     ─────────
Total Due:            ₹1,606.67

Less: Security Deposit: -₹10,000.00
                       ═══════════
FINAL AMOUNT:         -₹8,393.33
                     (TO REFUND TO TENANT)
```

## 🎯 User Actions

### 1️⃣ Review Calculation
- ✅ Check days occupied
- ✅ Verify prorated rent calculation
- ✅ Review pending arrears (if any)
- ✅ Update electricity bill with actual amount

### 2️⃣ Adjust Move-Out Date
```
[2025-11-04] ← Click to change date
              ↓
[2025-11-10] → Recalculates everything
              ↓
Days Occupied: 10 instead of 4
Prorated Rent: ₹2,000 instead of ₹800
```

### 3️⃣ Update Electricity
```
Estimated: ₹1,500
           ↓
[Type actual amount: 1800]
           ↓
Total Updated: ₹14,313 → ₹14,613
```

### 4️⃣ Record Payment
```
☐ Record Final Payment
↓ Click checkbox
☑ Record Final Payment
  ↓
  Payment fields appear:
  
  Payment Received: [₹4,613] (auto-filled)
  Payment Method:   [Cash ▼]
  Notes:           [Settlement done via cash...]
```

### 5️⃣ Confirm & Remove
```
[Confirm & Remove Tenant]
        ↓
    Processing...
        ↓
✅ Payment recorded (if checked)
✅ Tenant removed
✅ House becomes vacant
✅ Success message shown
```

## 🎨 Visual Indicators

### Status Colors

**Positive Amount (To Collect)**
```
┌────────────────────────────────┐
│ Final Amount: ₹4,613          │  ← Orange/Warning color
│           (To Collect)         │
└────────────────────────────────┘
```

**Negative Amount (To Refund)**
```
┌────────────────────────────────┐
│ Final Amount: ₹8,393          │  ← Blue/Info color
│           (To Refund)          │
└────────────────────────────────┘
```

**Pending Arrears Warning**
```
⚠️ Pending Rent Arrears: ₹12,000
   From previous months
```
^ Yellow warning box

**Important Notes**
```
ℹ️ Important Notes:
   1. Please verify actual electricity bill
   2. ...
```
^ Blue info box

## 📱 Mobile View

```
┌───────────────────────┐
│  ⚠️ Settlement    ✕  │
├───────────────────────┤
│ House: 101            │
│ Tenant: John Doe      │
│ Phone: 1234567890     │
├───────────────────────┤
│ Occupied: Jan 15      │
│ Total Days: 294       │
├───────────────────────┤
│ Move-Out: [Nov 4]     │
├───────────────────────┤
│ Nov 2025              │
│ ┌───────────────────┐ │
│ │ Days: 4/30        │ │
│ │ Rent: ₹800        │ │
│ │ Maint: ₹13        │ │
│ └───────────────────┘ │
├───────────────────────┤
│ ⚠️ Arrears: ₹12,000  │
├───────────────────────┤
│ Electricity: [1800]   │
├───────────────────────┤
│ TOTAL DUE: ₹14,613   │
│ DEPOSIT: -₹10,000    │
│ ═══════════════════   │
│ FINAL: ₹4,613        │
│ (To Collect)         │
├───────────────────────┤
│ ℹ️ Notes...          │
├───────────────────────┤
│ ☐ Record Payment     │
├───────────────────────┤
│ [Cancel] [Confirm]   │
└───────────────────────┘
```

## 🔄 Dynamic Updates

### Scenario: Change Move-Out Date

**Initial State (Nov 4)**
```
Days Occupied: 4
Prorated Rent: ₹800
Total Due: ₹14,613
Final Amount: ₹4,613 (To Collect)
```

**After Changing to Nov 15**
```
Days Occupied: 15  ← Updated
Prorated Rent: ₹3,000  ← Updated
Total Due: ₹16,813  ← Updated
Final Amount: ₹6,813 (To Collect)  ← Updated
```

All calculations update **automatically** as you type!

## ✨ Key Benefits

1. **Transparency**: Shows exact calculation formula
2. **Accuracy**: Prorated to the day
3. **Completeness**: Includes all pending dues
4. **Flexibility**: Adjustable move-out date and electricity
5. **Convenience**: Mark payment directly during removal
6. **Documentation**: Notes field for record-keeping
7. **Professional**: Clear, organized settlement statement

## 🎬 Complete Flow Animation

```
Step 1: Houses Page
┌──────────────────────┐
│ [Remove Tenant]     │ ← Click
└──────────────────────┘
         ↓
Step 2: Modal Opens
┌──────────────────────┐
│ Loading...          │
└──────────────────────┘
         ↓
Step 3: Calculation Shown
┌──────────────────────┐
│ Settlement Details  │
│ ✓ Prorated rent     │
│ ✓ Arrears           │
│ ✓ Electricity       │
│ ✓ Deposit adjusted  │
└──────────────────────┘
         ↓
Step 4: Review & Adjust
┌──────────────────────┐
│ Change date?        │
│ Update electricity? │
│ Record payment?     │
└──────────────────────┘
         ↓
Step 5: Confirm
┌──────────────────────┐
│ [Confirm & Remove]  │ ← Click
└──────────────────────┘
         ↓
Step 6: Processing
┌──────────────────────┐
│ Processing...       │
│ ⚙️ Recording payment│
│ ⚙️ Removing tenant  │
│ ⚙️ Updating house   │
└──────────────────────┘
         ↓
Step 7: Success!
┌──────────────────────┐
│ ✅ Tenant removed!  │
│ House is now vacant │
└──────────────────────┘
```

---

**Ready to use!** 🎉

Just click "Remove Tenant" and the system handles all the calculations automatically!

