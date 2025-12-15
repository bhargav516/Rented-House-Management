# Monthly Rent Collection Graph Feature

## Overview
This feature provides landlords with a **visual month-over-month analysis** of their rent collection performance. The interactive line graph shows expected rent, received payments, and outstanding arrears, with powerful filtering by building and floor.

---

## 🎯 What's Been Implemented

### Backend Components

#### 1. **MonthlyRentStatisticsDTO** (`dto/MonthlyRentStatisticsDTO.java`)
Data transfer object containing monthly statistics:
```java
{
    year: 2025,
    month: 11,
    monthName: "Nov 2025",
    expectedAmount: 60000,      // Total rent generated
    receivedAmount: 55000,      // Total payments received
    arrearsAmount: 5000,        // Outstanding balance
    collectionRate: 91.67,      // (received/expected) * 100
    occupiedHouses: 10,         // Number of occupied houses
    totalRentRecords: 10        // Number of rent records
}
```

#### 2. **RentStatisticsFilterRequest** (`dto/request/RentStatisticsFilterRequest.java`)
Filter request for customizing the data:
```java
{
    buildingId: null,           // Optional: Filter by specific building
    floorId: null,              // Optional: Filter by specific floor
    numberOfMonths: 12          // Default: 12 months
}
```

#### 3. **RentService.getMonthlyStatistics()** (Updated)
Core calculation logic:
- Fetches all rent records for the landlord
- Applies building/floor filters if specified
- Groups records by month/year
- Calculates:
  - **Expected Amount**: Sum of `totalAmount` from rent records
  - **Received Amount**: Sum of `paidAmount` from rent records
  - **Arrears**: Sum of `balance` from rent records
  - **Collection Rate**: (Received / Expected) × 100
  - **Occupied Houses**: Unique count of houses
- Returns data for last N months (default 12)

```java
@Transactional(readOnly = true)
public List<MonthlyRentStatisticsDTO> getMonthlyStatistics(
        Long landlordId, 
        RentStatisticsFilterRequest filter) {
    
    // 1. Fetch all rent records for landlord
    List<RentRecord> allRentRecords = rentRecordRepository.findByLandlordId(landlordId);
    
    // 2. Apply filters
    List<RentRecord> filteredRecords = allRentRecords.stream()
        .filter(record -> matchesBuildingFilter(record, filter.getBuildingId()))
        .filter(record -> matchesFloorFilter(record, filter.getFloorId()))
        .collect(Collectors.toList());
    
    // 3. Group by month
    Map<String, List<RentRecord>> groupedByMonth = filteredRecords.stream()
        .collect(Collectors.groupingBy(record -> 
            record.getYear() + "-" + String.format("%02d", record.getMonth())
        ));
    
    // 4. Calculate statistics for each month
    // ... calculation logic
    
    return statistics;
}
```

#### 4. **RentController** (Updated)
New endpoint for statistics:
```java
@GetMapping("/statistics/monthly")
@PreAuthorize("hasRole('LANDLORD')")
public ResponseEntity<ApiResponse<List<MonthlyRentStatisticsDTO>>> getMonthlyStatistics(
        @RequestParam(required = false) Long buildingId,
        @RequestParam(required = false) Long floorId,
        @RequestParam(required = false, defaultValue = "12") Integer numberOfMonths,
        @RequestHeader("Authorization") String token) {
    // ... implementation
}
```

**API Endpoint:**
```
GET /api/rents/statistics/monthly?buildingId=1&floorId=2&numberOfMonths=12
```

#### 5. **RentRecordRepository** (Updated)
Added query method:
```java
@Query("SELECT r FROM RentRecord r WHERE r.house.floor.building.landlord.id = :landlordId")
List<RentRecord> findByLandlordId(@Param("landlordId") Long landlordId);
```

### Frontend Components

#### 1. **MonthlyRentGraph Component** (`components/MonthlyRentGraph.jsx`)
Interactive graph component with:
- **Three-line chart**:
  - 🔵 Blue Line: Expected Rent
  - 🟢 Green Line: Received Payments
  - 🔴 Red Line: Outstanding Arrears

- **Filters**:
  - Building dropdown (All Buildings / Specific Building)
  - Floor dropdown (All Floors / Specific Floor)
  - Time Period dropdown (6 / 12 / 24 months)

- **Interactive Tooltip**:
  Shows detailed information on hover:
  - Month name
  - Expected amount
  - Received amount
  - Arrears
  - Collection rate %
  - Occupied houses count

- **Summary Statistics**:
  Below the graph:
  - Total Expected (sum across all months)
  - Total Received (sum across all months)
  - Total Arrears (sum across all months)
  - Average Collection Rate

**Key Features:**
```jsx
<MonthlyRentGraph />
```

- ✅ Real-time data fetching
- ✅ Automatic refresh when filters change
- ✅ Loading states
- ✅ Empty state handling
- ✅ Responsive design
- ✅ Currency formatting (₹)
- ✅ Percentage display for collection rate

#### 2. **Dashboard Integration** (`pages/landlord/Dashboard.jsx`)
Graph is prominently displayed:
- Positioned after stats cards
- Positioned before buildings list
- Full-width display
- Auto-loads on dashboard visit

---

## 🎨 Visual Preview

```
┌─────────────────────────────────────────────────────────────┐
│  Monthly Rent Collection Trends                             │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  [Building ▼] [Floor ▼] [Time Period: 12 months ▼]       │
│                                                             │
│  ₹70k ┤                                                     │
│       │        ╱──────╲                                     │
│  ₹60k ┤   ╱──╱        ╲──╲   (Expected - Blue)           │
│       │  ╱              ╲  ╲                               │
│  ₹50k ┤ ╱   ╱────╲       ╲──╲ (Received - Green)         │
│       │╱   ╱      ╲                                         │
│  ₹40k ┤   ╱        ╲────────  (Arrears - Red)            │
│       │                                                     │
│  ₹30k ┤                                                     │
│       └─┬───┬───┬───┬───┬───┬───┬───┬───┬───┬───┬───┬─   │
│         Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec    │
│         2025                                                │
│                                                             │
│  Total Expected:    ₹660,000                               │
│  Total Received:    ₹605,000                               │
│  Total Arrears:     ₹55,000                                │
│  Avg Collection:    91.7%                                   │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔍 Filter Examples

### Example 1: All Buildings, Last 12 Months
```
Building: [All Buildings]
Floor: [All Floors]
Period: [Last 12 Months]

Result: Shows rent trends across ALL properties
```

### Example 2: Specific Building, Last 6 Months
```
Building: [Sunrise Apartments]
Floor: [All Floors]
Period: [Last 6 Months]

Result: Shows rent trends for Sunrise Apartments only
```

### Example 3: Specific Floor, Last 12 Months
```
Building: [Sunrise Apartments]
Floor: [Floor 2]
Period: [Last 12 Months]

Result: Shows rent trends for Floor 2 of Sunrise Apartments
```

### Example 4: Extended History
```
Building: [All Buildings]
Floor: [All Floors]
Period: [Last 24 Months]

Result: Shows 2-year rent collection history
```

---

## 📊 Data Calculation Examples

### Scenario: October 2025 Stats

**Rent Records:**
1. House 101: Expected ₹6,100 | Received ₹6,100 | Balance ₹0
2. House 102: Expected ₹6,100 | Received ₹6,100 | Balance ₹0
3. House 103: Expected ₹6,100 | Received ₹5,000 | Balance ₹1,100
4. House 104: Expected ₹6,100 | Received ₹0 | Balance ₹6,100

**Calculated Statistics:**
```
Expected Amount: ₹24,400 (6100 + 6100 + 6100 + 6100)
Received Amount: ₹17,200 (6100 + 6100 + 5000 + 0)
Arrears Amount:  ₹7,200 (0 + 0 + 1100 + 6100)
Collection Rate: 70.5% (17200 / 24400 * 100)
Occupied Houses: 4
```

---

## 🚀 User Flow

1. **Landlord opens Dashboard**
   ↓
2. **Graph automatically loads with last 12 months data (all buildings)**
   ↓
3. **Landlord wants to see specific building performance**
   - Selects "Sunrise Apartments" from Building dropdown
   ↓
4. **Graph updates to show only Sunrise Apartments data**
   ↓
5. **Landlord wants to drill down to specific floor**
   - Floor dropdown becomes enabled
   - Selects "Floor 2"
   ↓
6. **Graph updates to show only Floor 2 data**
   ↓
7. **Landlord hovers over a month on the graph**
   - Tooltip appears with detailed breakdown
   ↓
8. **Landlord changes time period to 6 months**
   - Graph updates to show last 6 months
   ↓
9. **Landlord reviews summary statistics below graph**
   - Total Expected: ₹180,000
   - Total Received: ₹165,000
   - Total Arrears: ₹15,000
   - Avg Collection: 91.7%

---

## 💡 Use Cases

### Use Case 1: Identify Collection Issues
**Goal:** Find months with low collection rates

**Steps:**
1. View graph on dashboard
2. Look for large gaps between Expected (blue) and Received (green) lines
3. Check arrears (red) line for spikes
4. Click on problem month for details

**Insight:** "October had only 70% collection rate. Need to follow up with tenants."

### Use Case 2: Building Performance Comparison
**Goal:** Compare different buildings

**Steps:**
1. View all buildings graph (default)
2. Note overall collection rate
3. Filter by Building A
4. Note collection rate
5. Filter by Building B
6. Note collection rate

**Insight:** "Building A has 95% collection, Building B only 80%. Focus on Building B."

### Use Case 3: Seasonal Trends
**Goal:** Identify seasonal patterns

**Steps:**
1. View last 24 months
2. Look for recurring patterns
3. Identify months with consistent low collection

**Insight:** "Every April and December have lower collections due to festival season."

### Use Case 4: Floor-Level Analysis
**Goal:** Identify problematic floors

**Steps:**
1. Select specific building
2. View all floors graph
3. Filter by Floor 1, note collection rate
4. Filter by Floor 2, note collection rate
5. Continue for all floors

**Insight:** "Floor 3 has persistent arrears. Need property inspection."

---

## 🔧 API Documentation

### Get Monthly Statistics

**Endpoint:**
```
GET /api/rents/statistics/monthly
```

**Headers:**
```
Authorization: Bearer {JWT_TOKEN}
```

**Query Parameters:**
```
buildingId: Long (optional) - Filter by specific building
floorId: Long (optional) - Filter by specific floor
numberOfMonths: Integer (optional, default: 12) - Number of months to fetch
```

**Request Examples:**

1. **All buildings, last 12 months:**
```http
GET /api/rents/statistics/monthly
```

2. **Specific building, last 6 months:**
```http
GET /api/rents/statistics/monthly?buildingId=1&numberOfMonths=6
```

3. **Specific floor, last 24 months:**
```http
GET /api/rents/statistics/monthly?buildingId=1&floorId=5&numberOfMonths=24
```

**Response:**
```json
{
  "success": true,
  "message": "Monthly statistics fetched successfully",
  "data": [
    {
      "year": 2024,
      "month": 12,
      "monthName": "Dec 2024",
      "expectedAmount": 61000,
      "receivedAmount": 55000,
      "arrearsAmount": 6000,
      "collectionRate": 90.16,
      "occupiedHouses": 10,
      "totalRentRecords": 10
    },
    {
      "year": 2025,
      "month": 1,
      "monthName": "Jan 2025",
      "expectedAmount": 61000,
      "receivedAmount": 58000,
      "arrearsAmount": 3000,
      "collectionRate": 95.08,
      "occupiedHouses": 10,
      "totalRentRecords": 10
    }
    // ... more months
  ]
}
```

---

## ✨ Key Features Summary

✅ **Visual Analytics** - Line graph shows trends at a glance  
✅ **Multi-Level Filtering** - Building → Floor level drill-down  
✅ **Flexible Time Periods** - 6, 12, or 24 months  
✅ **Three Key Metrics** - Expected, Received, Arrears  
✅ **Collection Rate** - Percentage-based performance tracking  
✅ **Interactive Tooltips** - Hover for detailed month breakdown  
✅ **Summary Statistics** - Totals and averages below graph  
✅ **Responsive Design** - Works on desktop and mobile  
✅ **Real-Time Updates** - Filters update graph immediately  
✅ **Empty State Handling** - Clear message when no data  

---

## 🎯 Benefits

### For Landlords:
- 📊 **Visual Insights**: See trends at a glance
- 🔍 **Quick Problem Detection**: Spot collection issues immediately
- 🏢 **Performance Comparison**: Compare buildings/floors
- 📈 **Trend Analysis**: Identify seasonal patterns
- 💰 **Cash Flow Monitoring**: Track expected vs received
- 🎯 **Data-Driven Decisions**: Make informed collection strategies

### Business Value:
- 💸 **Improved Collections**: Early detection of issues
- ⏱️ **Time Savings**: Visual vs spreadsheet analysis
- 📱 **Accessibility**: View from anywhere
- 📉 **Reduced Arrears**: Proactive follow-ups
- 🤝 **Tenant Relations**: Identify tenants needing assistance

---

## 🧪 Testing

### Manual Testing Steps:

1. **Test Default View:**
   - Login as landlord
   - Go to Dashboard
   - ✅ Verify graph loads with 12 months data
   - ✅ Verify all three lines visible

2. **Test Building Filter:**
   - Select a specific building from dropdown
   - ✅ Verify graph updates
   - ✅ Verify Floor dropdown becomes enabled
   - ✅ Verify statistics recalculate

3. **Test Floor Filter:**
   - Select a building first
   - Select a specific floor
   - ✅ Verify graph updates to show only that floor
   - ✅ Verify statistics recalculate

4. **Test Time Period:**
   - Change to 6 months
   - ✅ Verify graph shows only 6 months
   - Change to 24 months
   - ✅ Verify graph shows 24 months

5. **Test Interactivity:**
   - Hover over different months
   - ✅ Verify tooltip appears
   - ✅ Verify tooltip shows correct data
   - ✅ Verify tooltip formatting

6. **Test Empty State:**
   - Select a building with no rent records
   - ✅ Verify "No data available" message shows

7. **Test Summary Statistics:**
   - Note the totals below graph
   - Manually verify one month's calculations
   - ✅ Verify totals are accurate

---

## 📝 Future Enhancements

### Suggested Improvements:

1. **Export Functionality**
   - Download graph as PNG
   - Export data as CSV/Excel

2. **Comparison View**
   - Compare multiple buildings side-by-side
   - Year-over-year comparison

3. **Alerts & Notifications**
   - Set collection rate threshold
   - Email alerts when rate drops below threshold

4. **Forecast Line**
   - Predict next month's collection based on trends

5. **Additional Metrics**
   - Average days to collection
   - Tenant payment reliability score

6. **Custom Date Ranges**
   - Select specific start and end dates
   - Compare custom periods

7. **Drill-Down Details**
   - Click month to see individual rent records
   - Click house to see payment history

---

## 🎊 Conclusion

The Monthly Rent Graph feature provides landlords with powerful visual analytics for:

✅ Monitoring rent collection performance  
✅ Identifying trends and patterns  
✅ Comparing building/floor performance  
✅ Making data-driven decisions  
✅ Improving collection rates  

**Status: ✅ Complete and Integrated!**

The graph is now live on the Dashboard and ready to help landlords track their rental income effectively! 🚀

---

## 📚 Related Documentation

- **Backend API**: `/api/rents/statistics/monthly`
- **Component**: `components/MonthlyRentGraph.jsx`
- **Integration**: `pages/landlord/Dashboard.jsx`
- **Library**: Recharts (https://recharts.org/)

**Ready to visualize your rent collection data!** 📈💰

