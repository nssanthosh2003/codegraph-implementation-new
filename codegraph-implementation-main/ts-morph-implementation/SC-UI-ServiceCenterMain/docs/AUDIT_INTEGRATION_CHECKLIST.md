/**
 * Audit Trail Implementation Checklist
 * Step-by-step guide to integrate audit trail into the application
 */

# 🚀 Audit Trail Implementation Checklist

## Phase 1: Environment Setup (5 minutes)

- [ ] **1.1 Create Azure Application Insights Resource**
  - Go to https://portal.azure.com
  - Search for "Application Insights"
  - Click "Create"
  - Fill form: Name, Resource Group, Region
  - Click "Review + create"
  - Copy "Instrumentation Key" from Properties

- [ ] **1.2 Add Instrumentation Key to Environment**
  - Open `.env.local` in project root
  - Add: `APPINSIGHTS_INSTRUMENTATION_KEY=your-key-here`
  - Add: `APPINSIGHTS_CONNECTION_STRING=your-connection-string-here`
  - Reference: `.env.audit.example` for other variables

- [ ] **1.3 Verify Logger Package is Installed**
  - Run: `npm list @nevioservicecenter/logger`
  - Should show: `@nevioservicecenter/logger@1.0.0`
  - If not installed: `npm install`

- [ ] **1.4 Test Environment Variables**
  - Run: `npm run dev`
  - Check terminal: Should not show config errors
  - Open: http://localhost:3000/api/audit/track
  - Should show error (expected - POST only), not "key not found"

## Phase 2: Code Integration (30 minutes)

### Step 2.1: Update Root Layout

- [ ] **Open**: `src/app/[locale]/layout.tsx`
- [ ] **Add import**:
  ```typescript
  'use client'
  import { useAuditTrailInit } from '@/common/hooks/useAuditTrail'
  ```
- [ ] **Add hook call in component**:
  ```typescript
  export default function RootLayout({ children }) {
    useAuditTrailInit()  // ← Add this line
    return <html><body>{children}</body></html>
  }
  ```
- [ ] **Save file**
- [ ] **Run**: `npm run dev` and check for errors

### Step 2.2: Integrate Flight Search Component

- [ ] **Open**: `src/modules/prime-booking/components/flights/components/flight-search/FlightSearchForm.tsx`
  (or similar flight search component)

- [ ] **Add import**:
  ```typescript
  'use client'
  import { useAuditTrailFlightSearch } from '@/common/hooks/useAuditTrail'
  ```

- [ ] **Add hook in component**:
  ```typescript
  export function FlightSearchForm(props) {
    const { trackSearch } = useAuditTrailFlightSearch()
    
    const handleSearch = async (e) => {
      // Track before search
      await trackSearch({
        origin: searchParams.origin,
        destination: searchParams.destination,
        tripType: searchParams.tripType
      })
      
      // Then do your actual search
      // ... existing code ...
    }
  }
  ```

- [ ] **Save and test**: Search for flights, verify no errors in console

### Step 2.3: Integrate Booking Component

- [ ] **Open**: Booking steps/flow component
  
- [ ] **Add imports**:
  ```typescript
  import { useAuditTrailBooking } from '@/common/hooks/useAuditTrail'
  ```

- [ ] **Add hook**:
  ```typescript
  const { trackFlightSelected, trackSeatSelected, trackBookingCompleted } = useAuditTrailBooking()
  ```

- [ ] **Track flight selection**:
  ```typescript
  const handleFlightSelect = (flight) => {
    trackFlightSelected(flight.id, { fare: flight.price })
    // ... existing logic
  }
  ```

- [ ] **Track seat selection**:
  ```typescript
  const handleSeatSelect = (seat, flightId) => {
    trackSeatSelected(seat.number, flightId)
    // ... existing logic
  }
  ```

- [ ] **Track booking completion**:
  ```typescript
  const handleComplete = (orderId, amount) => {
    trackBookingCompleted(orderId, amount)
    // ... existing logic
  }
  ```

- [ ] **Save and test**: Go through booking flow, verify no errors

### Step 2.4: Integrate Payment Component

- [ ] **Open**: Payment processing component

- [ ] **Add imports**:
  ```typescript
  import { useAuditTrailPayment } from '@/common/hooks/useAuditTrail'
  ```

- [ ] **Add hook**:
  ```typescript
  const { trackPaymentInitiated, trackPaymentProcessed, trackPaymentFailed } = useAuditTrailPayment()
  ```

- [ ] **Track payment lifecycle**:
  ```typescript
  const handlePayment = async (amount, method) => {
    // Track initiation
    trackPaymentInitiated(amount, 'USD')
    
    try {
      const result = await processPayment(amount, method)
      
      // Track success
      trackPaymentProcessed(amount, 'USD', method, result.transactionId)
    } catch (error) {
      // Track failure
      trackPaymentFailed(amount, error.code, error.message)
      throw error
    }
  }
  ```

- [ ] **Save and test**: Test payment flow, verify no errors

## Phase 3: Verification (15 minutes)

- [ ] **3.1 Test Event Tracking Locally**
  - Start app: `npm run dev`
  - Open browser DevTools → Network tab
  - Perform action (search, booking, payment)
  - Verify: Request to `/api/audit/track` appears
  - Verify: Request has 200 status
  - Verify: Response: `{ "success": true }`

- [ ] **3.2 Check Server Logs**
  - In terminal running `npm run dev`
  - Look for: `[Audit] Event tracked: FLIGHT_SEARCH`
  - Verify: Event name appears with metadata
  - If missing: Check browser DevTools for errors

- [ ] **3.3 Verify App Insights Connection**
  - Go to Azure Portal
  - Open Application Insights resource
  - Click "Live Metrics"
  - Perform action in app
  - Verify: Events appear in "Sample Telemetry"

- [ ] **3.4 Test Kusto Query**
  - In Azure Portal → Application Insights
  - Click "Logs" (Analytics)
  - Paste query:
    ```kusto
    customEvents
    | where name in ("FLIGHT_SEARCH", "BOOKING_COMPLETED")
    | take 10
    ```
  - Click "Run"
  - Verify: Recent events appear in results

## Phase 4: Configuration (10 minutes)

- [ ] **4.1 Set Up Sampling (Optional - For Cost Savings)**
  - In `.env.local`, add:
    ```
    APPINSIGHTS_SAMPLING_PERCENTAGE=50
    ```
  - This tracks 50% of events (reduces costs by ~50%)
  - Leave at 100 for development, reduce for production

- [ ] **4.2 Configure Retention Policy**
  - Azure Portal → Application Insights → General
  - Click "Usage and estimated costs"
  - Set "Data retention": 30 days (instead of 90)
  - Reduces storage costs

- [ ] **4.3 Set Up Daily Export (Optional)**
  - Azure Portal → Application Insights → Continuous export
  - Click "Add"
  - Select: Event Types and metrics to export
  - Choose: Azure Blob Storage destination
  - Click "Create"

## Phase 5: Create Billing Reports (20 minutes)

- [ ] **5.1 Create Daily Active Users Report**
  - Azure Portal → Application Insights → Workbooks
  - Click "New"
  - Paste this Kusto query in first cell:
    ```kusto
    customEvents
    | where name == "USER_LOGIN"
    | extend Date = format_datetime(timestamp, 'yyyy-MM-dd')
    | summarize UniqueUsers = dcount(tostring(customDimensions.userId)) by Date
    | order by Date desc
    | render timechart
    ```
  - Click "Run"
  - Verify: Chart shows users over time

- [ ] **5.2 Create Booking Activity Report**
  - Add new cell in same workbook
  - Paste:
    ```kusto
    customEvents
    | where name in ("BOOKING_INITIATED", "BOOKING_COMPLETED", "PAYMENT_PROCESSED")
    | extend Date = format_datetime(timestamp, 'yyyy-MM-dd')
    | summarize
        Started = countif(name == "BOOKING_INITIATED"),
        Completed = countif(name == "BOOKING_COMPLETED"),
        Paid = countif(name == "PAYMENT_PROCESSED")
        by Date
    | order by Date desc
    | render table
    ```
  - Click "Run"
  - Verify: Table shows booking metrics

- [ ] **5.3 Create User Billing Report**
  - Add new cell
  - Paste:
    ```kusto
    customEvents
    | where name in ("BOOKING_INITIATED", "BOOKING_COMPLETED")
    | summarize
        Bookings = countif(name == "BOOKING_INITIATED"),
        Completed = countif(name == "BOOKING_COMPLETED")
        by UserId = tostring(customDimensions.userId)
    | extend CompletionRate = (Completed * 100.0 / Bookings)
    | order by Completed desc
    | render table
    ```
  - Verify: Shows per-user statistics

- [ ] **5.4 Save Workbook**
  - Click "Save" at top
  - Name: "Billing Dashboard"
  - Save to: Shared Reports
  - Share with: Billing team

## Phase 6: Team Training (15 minutes)

- [ ] **6.1 Create Implementation Guide**
  - Share link: `docs/AUDIT_TRAIL_SETUP.md`
  - Share link: `docs/AUDIT_TRAIL_SUMMARY.md`
  - Share example: `docs/AUDIT_EXAMPLE_FLIGHT_SEARCH.md`

- [ ] **6.2 Train Frontend Developers**
  - Show: How to import `useAuditTrail` hooks
  - Show: Where to call tracking functions
  - Show: How to test locally
  - Q&A session

- [ ] **6.3 Train Backend Developers**
  - Show: How `/api/audit/track` works
  - Show: Logger package usage
  - Show: App Insights queries
  - Q&A session

- [ ] **6.4 Train Finance/Billing Team**
  - Show: Kusto queries
  - Show: How to run reports
  - Show: How to calculate billing
  - Export: Sample report data

## Phase 7: Monitoring & Maintenance (Ongoing)

- [ ] **7.1 Set Up Alerts**
  - Azure Portal → Application Insights → Alerts
  - Alert 1: Error rate > 5% per hour
  - Alert 2: Response time > 3 seconds
  - Alert 3: Zero logins for 24 hours (unusual activity)

- [ ] **7.2 Weekly Review**
  - Check event volumes
  - Review error logs
  - Verify data quality
  - Note: Unusual patterns

- [ ] **7.3 Monthly Optimization**
  - Analyze costs
  - Adjust sampling if needed
  - Review retention policies
  - Archive old data if needed

- [ ] **7.4 Quarterly Audit**
  - Review what's being tracked
  - Identify unused events
  - Optimize for cost
  - Update documentation

## 📊 Success Criteria

After completing all phases, verify:

- ✅ Events appear in App Insights within 1-5 minutes
- ✅ Kusto queries return data
- ✅ No errors in browser console
- ✅ No errors in server logs
- ✅ Billing reports generate correctly
- ✅ All team members can access dashboard
- ✅ Costs are within budget

## 🆘 Troubleshooting Quick Links

| Issue | Solution |
|-------|----------|
| No events appear | See: Section 3.4 (Verification) |
| API returns error | See: Section 3.2 (Server Logs) |
| High costs | See: Section 4.2 (Sampling Configuration) |
| Kusto query fails | See: docs/AUDIT_TRAIL_SETUP.md - Troubleshooting |
| Need more queries | See: docs/AUDIT_TRAIL_SUMMARY.md - Billing Examples |

## 📈 Next Steps After Completion

1. **Billing System Integration**
   - Connect audit data to billing system
   - Automate invoice generation
   - Set up payment processing

2. **Analytics Dashboard**
   - Integrate with Power BI
   - Create executive dashboard
   - Schedule automated reports

3. **Advanced Monitoring**
   - Set up anomaly detection
   - Create custom alerts
   - Implement cost optimization rules

4. **Compliance & Security**
   - Regular audit reviews
   - Data access logs
   - Compliance reporting (GDPR, etc.)

---

**Total Implementation Time: ~1-2 hours**

**Difficulty Level: ⭐⭐ (Easy to Moderate)**

Start with Phase 1 and work through sequentially. Each phase builds on the previous one.
