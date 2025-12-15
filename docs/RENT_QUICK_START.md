# 🚀 Rent Management - Quick Start Guide

## 🎯 What You Need

Before using the Rent Management feature, ensure you have:
- ✅ At least one building created
- ✅ At least one floor in that building
- ✅ At least one house/room created
- ✅ At least one tenant registered
- ✅ Tenant assigned to a house (house status = OCCUPIED)

## 📋 Step-by-Step Guide

### Step 1: Setup Houses with Rent Details

1. Navigate to **Houses** page
2. For each house, click **Edit** or create a new house
3. Fill in the rent details:
   ```
   Base Rent: 10000  (Monthly rent amount)
   Maintenance Charge: 1000  (Monthly maintenance)
   Electricity Account ID: BESCOM123456  (Optional)
   ```
4. Click **Save**

**Why?** The system uses these values to automatically calculate monthly rent.

### Step 2: Assign Tenants to Houses

1. Go to **Buildings** → Select building → Select floor
2. Click on a house
3. Click **Assign Tenant**
4. Select a tenant from the dropdown
5. Click **Assign**

**Result:** House status changes to OCCUPIED.

### Step 3: Generate Monthly Rent

1. Navigate to **Rent Management** (from sidebar)
2. Click **Generate Rent** button
3. Fill in the details:
   ```
   Month: November (Current or upcoming month)
   Year: 2025
   Due Date: 2025-12-05  (When payment is due)
   Notes: November 2025 Rent  (Optional)
   ```
4. Click **Generate Rent**

**What happens:**
- System finds all OCCUPIED houses
- Calculates rent for each:
  - Base Rent: ₹10,000
  - Maintenance: ₹1,000
  - Electricity: ₹1,500 (random, for now)
  - Arrears: ₹0 (first time) or unpaid from previous months
  - **Total: ₹12,500**
- Creates rent records for each house

### Step 4: View Generated Rents

After generation, you'll see a table with:
- **House** name and building
- **Tenant** name and phone
- **Breakdown** of charges
- **Total Amount**
- **Balance** (initially = Total)
- **Status** (initially = PENDING)
- **Pay** button

### Step 5: Record Tenant Payments

When a tenant pays:

1. Find their rent record in the table
2. Click **Pay** button
3. Fill in payment details:
   ```
   Amount Received: 12500  (Full or partial)
   Payment Date: 2025-11-10
   Payment Method: UPI
   Transaction Reference: UPI123456789  (Optional)
   Notes: Full payment received  (Optional)
   ```
4. Click **Record Payment**

**What happens:**
- Payment is recorded in transaction history
- Balance is updated: `Balance = Total - Paid`
- Status changes:
  - If balance = 0 → **PAID** ✅
  - If 0 < balance < total → **PARTIAL_PAID** ⚠️
  - If past due date → **OVERDUE** ❌

### Step 6: View Payment History

1. Click the **▼** arrow icon next to a rent record
2. See all payments made:
   - Date
   - Amount
   - Method
   - Reference
   - Recorded by (Landlord name)
   - Notes

## 🎨 Dashboard Understanding

### Summary Cards

| Card | Meaning |
|------|---------|
| **Total Rent** | Sum of all rent amounts for the selected month |
| **Paid** | Total amount received |
| **Pending** | Amount yet to be paid (for PENDING & PARTIAL_PAID records) |
| **Overdue** | Amount overdue (past due date) |

### Status Colors

| Status | Color | Meaning |
|--------|-------|---------|
| PAID | 🟢 Green | Fully paid |
| PARTIAL_PAID | 🟡 Orange | Partially paid |
| PENDING | ⚪ Gray | Not yet paid |
| OVERDUE | 🔴 Red | Past due date, not paid |

## 💡 Common Scenarios

### Scenario 1: First Month Rent

```
Month: November 2025
Base Rent: ₹10,000
Maintenance: ₹1,000
Electricity: ₹1,500 (random)
Arrears: ₹0 (first month)
─────────────────────
Total: ₹12,500
```

### Scenario 2: Tenant Pays Full Amount

```
Total: ₹12,500
Payment: ₹12,500
─────────────────────
Balance: ₹0
Status: PAID ✅
```

### Scenario 3: Tenant Pays Partial Amount

```
Total: ₹12,500
Payment: ₹7,000
─────────────────────
Balance: ₹5,500
Status: PARTIAL_PAID ⚠️
```

### Scenario 4: Second Month with Arrears

```
Month: December 2025
Base Rent: ₹10,000
Maintenance: ₹1,000
Electricity: ₹1,200
Arrears: ₹5,500 (from November unpaid balance)
─────────────────────
Total: ₹17,700
```

### Scenario 5: Multiple Payments

```
Total: ₹17,700

Payment 1 (Dec 5): ₹10,000
Balance: ₹7,700
Status: PARTIAL_PAID ⚠️

Payment 2 (Dec 15): ₹7,700
Balance: ₹0
Status: PAID ✅
```

## 🔄 Monthly Workflow

### Beginning of Month

1. **Generate Rent** for the new month (e.g., November)
2. Set **Due Date** (e.g., 5th December)
3. Notify tenants (manual for now, automated in future)

### During the Month

1. As payments come in, **Record Payment** immediately
2. Track status in real-time
3. Follow up with tenants having PARTIAL_PAID or OVERDUE status

### End of Month

1. Review unpaid rents
2. Send reminders to overdue tenants
3. Generate next month's rent (includes arrears automatically)

## 📊 Month Selector Usage

**To view historical data:**

1. Change **Month** dropdown (e.g., October)
2. Change **Year** dropdown (e.g., 2024)
3. View rent records and payments for that month

**To view current month:**

1. Set Month to current month (e.g., November)
2. Set Year to current year (e.g., 2025)

## ⚠️ Important Notes

### ✅ DO:
- Generate rent once per month per house
- Record payments immediately when received
- Add transaction references for digital payments
- Use notes field for important information
- Check arrears before generating new month rent

### ❌ DON'T:
- Generate rent multiple times for same house in same month (system prevents this)
- Delete rent records (impacts arrears calculation)
- Record negative payment amounts
- Record future payments (use actual payment date)

## 🎯 Example: Complete Flow

```
📅 November 1, 2025
─────────────────────
1. Landlord: Generates rent for November
   - House 101: ₹12,500
   - House 102: ₹15,000
   - House 103: ₹10,000
   Total: ₹37,500

📅 November 5, 2025 (Due Date)
─────────────────────
2. Tenant of House 101 pays full amount
   - Records payment: ₹12,500 (UPI)
   - Status: PAID ✅

📅 November 10, 2025
─────────────────────
3. Tenant of House 102 pays partial
   - Records payment: ₹10,000 (Cash)
   - Status: PARTIAL_PAID ⚠️
   - Balance: ₹5,000

📅 November 15, 2025
─────────────────────
4. Tenant of House 102 pays remaining
   - Records payment: ₹5,000 (Bank Transfer)
   - Status: PAID ✅
   - Balance: ₹0

📅 November 30, 2025
─────────────────────
5. House 103 still unpaid
   - Status: OVERDUE ❌
   - Balance: ₹10,000

📅 December 1, 2025
─────────────────────
6. Generate December rent
   - House 103 rent:
     Base: ₹10,000
     Maintenance: ₹1,000
     Electricity: ₹1,800
     Arrears: ₹10,000 (from November)
     Total: ₹22,800
```

## 🎓 Tips & Tricks

1. **Bulk Generation**: Generating rent generates for ALL occupied houses at once
2. **Partial Payments**: You can record multiple partial payments until fully paid
3. **Payment Methods**: Choose correct method for better tracking
4. **Transaction Ref**: Always add UPI/bank transfer IDs for verification
5. **Notes Field**: Use for special cases (e.g., "Waived off ₹500 maintenance")
6. **Expandable Rows**: Click arrow to see full payment history
7. **Status Filter**: Use color chips to quickly filter by status
8. **Month Navigation**: Easily navigate between months to check history

## 🆘 Quick Troubleshooting

| Problem | Solution |
|---------|----------|
| Generate Rent button shows 0 houses | Ensure houses are OCCUPIED with assigned tenants |
| Can't find Rent Management | Check sidebar navigation, look for wallet icon |
| Electricity charge is wrong | Currently random; will integrate actual bills later |
| Arrears showing wrong amount | Check previous months' rent records and balances |
| Pay button is disabled | Rent is already fully paid (PAID status) |
| Transaction not showing | Click arrow icon to expand row and view transactions |

## 📈 Next Steps

After mastering the basics:

1. Explore **pending rents** view
2. Check **rent history** by house
3. Review **transaction details** for auditing
4. Export reports (coming soon)
5. Set up reminders (coming soon)

---

**🎉 You're ready to manage rent efficiently!**

For detailed documentation, see: `RENT_MANAGEMENT_FEATURE.md`

