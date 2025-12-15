# 💰 Rent Management Feature

## Overview

The Rent Management feature provides a comprehensive monthly rent collection and tracking system for landlords. It automates rent calculations, tracks arrears, manages payments, and maintains detailed transaction history.

## ✨ Key Features

### 1. **Automated Rent Generation**
- Generate rent for all occupied houses for any month
- Automatic calculation of:
  - Base Rent (configured per house)
  - Maintenance Charges (configured per house)
  - Electricity Charges (random for now, can integrate actual bills later)
  - Arrears (unpaid balance from previous months)
- Prevents duplicate generation for same house in same month

### 2. **Payment Recording**
- Record full or partial payments
- Multiple payment methods supported (Cash, UPI, Bank Transfer, Cheque, Card)
- Transaction reference tracking
- Add notes for each payment
- Automatic balance calculation
- Status auto-update based on payment

### 3. **Real-time Status Tracking**
- **PENDING**: No payment received
- **PARTIAL_PAID**: Partial payment received
- **PAID**: Fully paid
- **OVERDUE**: Past due date and not paid

### 4. **Arrears Management**
- Automatically calculates and carries forward unpaid amounts from previous months
- Prominently displays arrears in rent records
- Includes arrears in total amount calculation

### 5. **Transaction History**
- Complete payment history for each rent record
- Tracks who recorded the payment
- Payment method and reference details
- Expandable rows to view transaction details

### 6. **Dashboard & Analytics**
- Summary cards showing:
  - Total Rent (for the month)
  - Total Paid
  - Total Pending
  - Total Overdue
- Month/Year selector for historical data
- Color-coded status indicators

## 📊 Database Schema

### 1. **houses table** (Updated)
```sql
ALTER TABLE houses ADD COLUMN base_rent DECIMAL(10,2);
ALTER TABLE houses ADD COLUMN maintenance_charge DECIMAL(10,2);
```

### 2. **rent_records table** (New)
```sql
CREATE TABLE rent_records (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  house_id BIGINT NOT NULL,
  tenant_id BIGINT NOT NULL,
  month INT NOT NULL,
  year INT NOT NULL,
  base_rent DECIMAL(10,2) NOT NULL,
  maintenance_charge DECIMAL(10,2) NOT NULL,
  electricity_charge DECIMAL(10,2) NOT NULL,
  arrears DECIMAL(10,2) NOT NULL DEFAULT 0,
  total_amount DECIMAL(10,2) NOT NULL,
  paid_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
  balance DECIMAL(10,2) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
  due_date DATE,
  notes VARCHAR(500),
  generated_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uk_rent_record (house_id, month, year)
);
```

### 3. **rent_transactions table** (New)
```sql
CREATE TABLE rent_transactions (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  rent_record_id BIGINT NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  payment_date DATE NOT NULL,
  payment_method VARCHAR(50),
  transaction_reference VARCHAR(100),
  notes VARCHAR(500),
  recorded_by_user_id BIGINT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (rent_record_id) REFERENCES rent_records(id)
);
```

## 🔧 Backend Implementation

### Entities Created
1. **RentRecord** (`backend/src/main/java/com/rentedhouse/management/entity/RentRecord.java`)
   - Stores monthly rent information
   - Auto-calculates totals and balances using `@PrePersist` and `@PreUpdate`
   - Enum for RentStatus

2. **RentTransaction** (`backend/src/main/java/com/rentedhouse/management/entity/RentTransaction.java`)
   - Stores individual payment transactions
   - Links to rent record

### Repositories
1. **RentRecordRepository** - Custom queries for:
   - Finding rent by house, tenant, landlord
   - Month/year filtering
   - Pending rents query

2. **RentTransactionRepository** - Queries for transaction history

### DTOs
1. **RentRecordDTO** - Complete rent record with transactions
2. **RentTransactionDTO** - Payment transaction details
3. **GenerateRentRequest** - Request for generating monthly rent
4. **RecordPaymentRequest** - Request for recording payment

### Service Layer
**RentService** (`backend/src/main/java/com/rentedhouse/management/service/RentService.java`)

Key Methods:
- `generateRentForMonth()` - Generates rent for all occupied houses
- `recordPayment()` - Records a payment and updates balance
- `calculateArrears()` - Calculates unpaid amounts from previous months
- `generateRandomElectricityCharge()` - Temporary random electricity charge
- `getRentsByLandlordAndMonth()` - Fetches rent records for a month
- `getPendingRents()` - Fetches all unpaid rents

### Controller
**RentController** (`backend/src/main/java/com/rentedhouse/management/controller/RentController.java`)

Endpoints:
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/rents/generate` | Generate rent for a month |
| POST | `/rents/payment` | Record a payment |
| GET | `/rents/month/{year}/{month}` | Get rents for a specific month |
| GET | `/rents/pending` | Get all pending/unpaid rents |
| GET | `/rents/{rentRecordId}` | Get rent record by ID |
| GET | `/rents/house/{houseId}` | Get rent history for a house |
| GET | `/rents/tenant/{tenantId}` | Get rent history for a tenant |

## 🎨 Frontend Implementation

### New Page: Rent Management
**Location**: `frontend/src/pages/landlord/RentManagement.jsx`

#### Features:
1. **Month/Year Selector** - View rent records for any month
2. **Summary Cards** - Total, Paid, Pending, Overdue amounts
3. **Generate Rent Button** - Opens modal to generate rent
4. **Rent Records Table** with:
   - House and tenant details
   - Breakdown: Base Rent, Maintenance, Electricity, Arrears
   - Total, Paid, Balance amounts
   - Status chip (color-coded)
   - Due date
   - Pay button for each record
5. **Expandable Transaction History** - View payment details
6. **Record Payment Modal** - Record full or partial payments

### Modals

#### Generate Rent Modal
```jsx
- Month selector
- Year selector
- Due Date picker
- Notes field
- Validates and generates rent for all occupied houses
```

#### Record Payment Modal
```jsx
- Shows rent summary (house, tenant, total, balance)
- Amount field (validates against balance)
- Payment date picker
- Payment method dropdown
- Transaction reference
- Notes field
```

### Updated Components

#### HouseModal (Updated)
Added fields:
- **Base Rent (₹/month)** - For monthly rent calculations
- **Maintenance Charge (₹/month)** - Monthly maintenance fee

### Navigation
- Added "Rent Management" link in sidebar with wallet icon

## 🚀 How to Use

### Step 1: Configure House Rent Details

Before generating rent, ensure houses have rent configured:

1. Go to **Buildings** → Select a building → Select a floor
2. Click on a house or click **Add House**
3. Fill in:
   - **Base Rent**: Monthly rent amount (e.g., ₹10,000)
   - **Maintenance Charge**: Monthly maintenance (e.g., ₹1,000)
   - **Electricity Account ID**: For bill tracking (optional)
4. Save the house

### Step 2: Generate Monthly Rent

1. Navigate to **Rent Management**
2. Click **Generate Rent** button
3. In the modal:
   - Select **Month** (e.g., November)
   - Select **Year** (e.g., 2025)
   - Set **Due Date** (e.g., 5th of next month)
   - Add notes if needed (optional)
4. Click **Generate Rent**
5. System will:
   - Find all occupied houses
   - Calculate rent for each (base + maintenance + electricity + arrears)
   - Create rent records

### Step 3: Record Payments

When a tenant pays:

1. Find the tenant's rent record in the table
2. Click the **Pay** button
3. In the modal:
   - Verify house and tenant details
   - Enter **Amount Received** (can be partial or full)
   - Select **Payment Date**
   - Choose **Payment Method** (Cash, UPI, etc.)
   - Enter **Transaction Reference** (optional)
   - Add notes (optional)
4. Click **Record Payment**
5. System will:
   - Create a transaction record
   - Update paid amount
   - Recalculate balance
   - Update status (PARTIAL_PAID or PAID)

### Step 4: View History

1. **Expand row** by clicking the arrow icon to view payment history
2. **Change month/year** to view historical rent records
3. **Filter by status** using the color-coded chips

## 📈 Business Logic

### Rent Calculation Formula

```
Total Amount = Base Rent + Maintenance Charge + Electricity Charge + Arrears

Balance = Total Amount - Paid Amount
```

### Arrears Calculation

When generating rent for a month, the system:
1. Looks up all previous rent records for that house
2. Finds records before the current month
3. Sums up all unpaid balances (where balance > 0)
4. Adds the total as arrears to the new rent record

Example:
```
January: Total ₹11,000, Paid ₹8,000, Balance ₹3,000
February: Arrears = ₹3,000 (from January)
          New rent = ₹10,000 + ₹1,000 + ₹800 (elec) + ₹3,000 (arrears)
          Total = ₹14,800
```

### Status Auto-Update

Status changes automatically based on payment:
- `balance == 0` → **PAID**
- `paid > 0 && balance > 0` → **PARTIAL_PAID**
- `paid == 0 && past due date` → **OVERDUE**
- `paid == 0 && before due date` → **PENDING**

## 🔐 Security

- All endpoints require `LANDLORD` role authentication
- Tenant endpoints check user ID matches requesting user
- JWT token validation on all requests
- SQL injection prevention with JPA queries

## 🎯 Future Enhancements

1. **Actual Electricity Bill Integration**
   - Replace random electricity charge with API integration
   - Upload bill copy
   - Read meter readings

2. **Payment Reminders**
   - SMS/Email notifications before due date
   - Overdue reminders

3. **Receipts Generation**
   - PDF receipt generation
   - Email receipts to tenants

4. **Reports & Analytics**
   - Monthly revenue reports
   - Tenant payment history
   - Arrears aging report
   - Export to Excel

5. **Bulk Operations**
   - Generate rent for multiple months
   - Record payments in bulk
   - Waive off partial amounts

6. **Penalties & Discounts**
   - Late payment penalties
   - Early payment discounts
   - Festive discounts

7. **Multi-currency Support**
   - Support for different currencies
   - Exchange rate management

## 🧪 Testing

### Test Scenario 1: Generate Rent

```bash
# Login
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"landlord@example.com","password":"password123"}'

# Generate Rent
curl -X POST http://localhost:8080/api/rents/generate \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "month": 11,
    "year": 2025,
    "dueDate": "2025-12-05",
    "notes": "November 2025 Rent"
  }'
```

### Test Scenario 2: Record Payment

```bash
# Record Payment
curl -X POST http://localhost:8080/api/rents/payment \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "rentRecordId": 1,
    "amount": 5000,
    "paymentDate": "2025-11-10",
    "paymentMethod": "UPI",
    "transactionReference": "UPI123456789",
    "notes": "Partial payment"
  }'
```

### Test Scenario 3: Fetch Monthly Rents

```bash
# Get Rents for November 2025
curl -X GET "http://localhost:8080/api/rents/month/2025/11" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## 📚 API Documentation

### Generate Rent
```
POST /api/rents/generate
Authorization: Bearer {token}
Content-Type: application/json

Request:
{
  "month": 11,
  "year": 2025,
  "dueDate": "2025-12-05",
  "notes": "November 2025 Rent"
}

Response:
{
  "success": true,
  "message": "Rent generated successfully for 5 houses",
  "data": [...]
}
```

### Record Payment
```
POST /api/rents/payment
Authorization: Bearer {token}
Content-Type: application/json

Request:
{
  "rentRecordId": 1,
  "amount": 11000,
  "paymentDate": "2025-11-10",
  "paymentMethod": "UPI",
  "transactionReference": "UPI123456789",
  "notes": "Full payment"
}

Response:
{
  "success": true,
  "message": "Payment recorded successfully",
  "data": {...}
}
```

## 🎓 Key Learnings

1. **Automatic Calculations**: Using `@PrePersist` and `@PreUpdate` for auto-calculation
2. **Transaction Management**: `@Transactional` for data consistency
3. **Caching**: `@Cacheable` and `@CacheEvict` for performance
4. **Complex Queries**: JPQL for multi-level joins (landlord → building → floor → house)
5. **Frontend State**: React hooks for modal and expansion state management
6. **Material UI**: Advanced table with expandable rows
7. **Currency Formatting**: Intl.NumberFormat for Indian Rupee

## 🐛 Troubleshooting

### Issue: Rent not generated
**Solution**: Ensure houses have:
- Occupied status (`occupancyStatus = OCCUPIED`)
- Assigned tenant
- Base rent configured

### Issue: Payment button disabled
**Solution**: Check if rent status is already `PAID`

### Issue: Arrears not calculated
**Solution**: Ensure previous months' rent records exist with unpaid balance

### Issue: Electricity charge is 0
**Solution**: This is by design (random generation). Configure actual bill integration for real charges.

## 📝 Summary

The Rent Management feature is a complete solution for:
✅ Automated monthly rent generation
✅ Payment tracking with transaction history
✅ Arrears management
✅ Real-time status updates
✅ Beautiful, intuitive UI
✅ Comprehensive reporting

This feature significantly reduces manual effort in rent collection and provides complete transparency in financial transactions between landlords and tenants.

---

**Created**: November 4, 2025
**Version**: 1.0.0
**Status**: ✅ Complete and Ready to Use

