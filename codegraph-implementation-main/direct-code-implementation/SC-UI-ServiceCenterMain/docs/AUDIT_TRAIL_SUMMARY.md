/**
 * Audit Trail Implementation Summary
 * Billing-Ready Application Tracking System
 */

# 📊 Audit Trail Implementation - Complete Summary

## What Was Created

You now have a **complete audit trail system** for tracking user access and actions in SC-UI-ServiceCenterMain. This system is designed for **billing purposes** and uses **Azure App Insights** as the storage backend.

### Components Created

```
✅ src/common/constants/auditEvents.ts
   └─ Event types, enums, and Kusto query templates

✅ src/common/services/auditService.ts
   └─ Client-side service for tracking events

✅ src/common/hooks/useAuditTrail.ts
   └─ React hooks for easy integration into components
   └─ Specialized hooks for: Flight Search, Booking, Payment, Admin

✅ src/app/api/audit/track/route.ts
   └─ Backend API endpoint that receives events and logs to App Insights

✅ docs/AUDIT_TRAIL_SETUP.md
   └─ Complete setup and integration guide

✅ docs/AUDIT_EXAMPLE_FLIGHT_SEARCH.md
   └─ Example showing real component integration
```

## 🏗️ How It Works

### 1. **User Performs Action** (Frontend)
User searches for flights, selects seat, makes payment, etc.

### 2. **Component Tracks Event** (Frontend)
```typescript
const { trackSearch } = useAuditTrailFlightSearch()
await trackSearch({ origin: 'HEL', destination: 'LHR' })
```

### 3. **Event Sent to Backend** (Network)
```
POST /api/audit/track
Body: {
  eventType: "FLIGHT_SEARCH",
  userId: "user123",
  sessionId: "session_abc",
  metadata: { origin: "HEL", destination: "LHR" }
}
```

### 4. **Backend Logs to App Insights** (Backend)
```typescript
telemetry.trackEvent({
  name: eventType,
  properties: { userId, ...metadata },
  measurements: { duration, timestamp }
})
```

### 5. **Queried for Billing** (Analytics)
```kusto
// Query in Azure Portal to get billing data
customEvents
| where name == "FLIGHT_SEARCH"
| summarize SearchCount = count() by userId
```

## 🎯 Key Features

| Feature | Description |
|---------|-------------|
| **No Database Needed** | All data goes to Azure App Insights |
| **Real-Time Tracking** | Events logged immediately |
| **Session Correlation** | All events linked via sessionId |
| **Performance Metrics** | Automatic duration tracking |
| **Error Tracking** | Failed operations logged automatically |
| **User Privacy** | No PII stored (only userId, sessionId) |
| **Scalable** | App Insights handles millions of events |
| **Retention** | Configurable data retention (90 days default) |

## 📊 What Gets Tracked (For Billing)

### User Access
- ✅ **Login/Logout** - When users access the system
- ✅ **Session Duration** - How long they stay in the app
- ✅ **Daily Active Users** - Unique users per day

### Booking Operations
- ✅ **Flight Searches** - Number of searches per user
- ✅ **Flight Selections** - Flights selected for booking
- ✅ **Passenger Additions** - How many passengers added
- ✅ **Seat Selections** - Seat booking operations
- ✅ **Service Additions** - Ancillary services selected
- ✅ **Bookings Completed** - Successful bookings

### Payment Operations
- ✅ **Payment Attempts** - When payment is initiated
- ✅ **Payment Success** - Successful transactions
- ✅ **Payment Failures** - Failed transactions with error codes
- ✅ **Transaction Amounts** - Payment amounts for revenue tracking

### System Operations
- ✅ **API Calls** - Which endpoints are used
- ✅ **Error Events** - System errors and failures
- ✅ **Admin Actions** - Admin panel activities

## 🚀 Quick Start (3 Steps)

### Step 1: Set Environment Variable
```env
APPINSIGHTS_INSTRUMENTATION_KEY=your-key-from-azure-portal
```

### Step 2: Initialize in Root Layout
```typescript
// src/app/[locale]/layout.tsx
'use client'
import { useAuditTrailInit } from '@/common/hooks/useAuditTrail'

export default function RootLayout({ children }) {
  useAuditTrailInit()  // ← Add this one line
  return <html><body>{children}</body></html>
}
```

### Step 3: Track Events in Components
```typescript
// In any component
const { trackSearch } = useAuditTrailFlightSearch()
await trackSearch({ origin: 'HEL', destination: 'LHR' })
```

**Done! Events now flow to App Insights for billing.**

## 📈 Billing Calculations (Examples)

### Scenario 1: Charge Per Search
"$0.50 per flight search"

```kusto
// Get searches per user
customEvents
| where name == "FLIGHT_SEARCH"
| extend Date = format_datetime(timestamp, 'yyyy-MM-dd')
| summarize Searches = count() by UserId = tostring(customDimensions.userId), Date
| extend Charge = Searches * 0.50
```

**Result**: Each user's daily charges based on searches

### Scenario 2: Charge Per Booking
"$2.00 per completed booking"

```kusto
// Get successful bookings
customEvents
| where name == "BOOKING_COMPLETED"
| extend Date = format_datetime(timestamp, 'yyyy-MM-dd')
| summarize Bookings = count() by UserId = tostring(customDimensions.userId), Date
| extend Charge = Bookings * 2.00
```

**Result**: Revenue per user based on completed bookings

### Scenario 3: Seat-Based Pricing
"$0.25 per seat selection"

```kusto
// Get seat selections
customEvents
| where name == "SEAT_SELECTED"
| extend Date = format_datetime(timestamp, 'yyyy-MM-dd')
| summarize Seats = count() by UserId = tostring(customDimensions.userId), Date
| extend Charge = Seats * 0.25
```

### Scenario 4: Monthly User Subscription
"$99/month per active user"

```kusto
// Get unique users per month
customEvents
| where name in ("USER_LOGIN", "BOOKING_INITIATED", "PAYMENT_PROCESSED")
| extend Month = format_datetime(timestamp, 'yyyy-MM')
| summarize UniqueUsers = dcount(tostring(customDimensions.userId)) by Month
| extend MonthlyCharge = UniqueUsers * 99.00
```

## 🔍 What to Track Based on Business Model

### **SaaS Model** (Monthly Subscription)
Track: User logins, session duration, active days
Query: Unique users per month

### **Usage-Based Billing** (Per Operation)
Track: Searches, bookings, payments
Query: Operations per user per day/month

### **Revenue Share** (Commission)
Track: Payment amounts, transaction count
Query: Total revenue and commission calculation

### **Hybrid Model** (Base Fee + Usage)
Track: All of the above
Query: Combine base monthly fee + usage charges

## 🛠️ Advanced: Extending Audit Trail

### Add Custom Event Type
```typescript
// In auditEvents.ts, add to enum:
export enum AuditEventType {
  // ... existing events
  CUSTOM_FEATURE_USED = 'CUSTOM_FEATURE_USED',
}

// Then track it:
trackEvent(AuditEventType.CUSTOM_FEATURE_USED, { feature: 'xyz' })
```

### Track Performance Metric
```typescript
const { trackOperation } = useAuditTrail()

// Automatically tracks operation duration
await trackOperation(
  AuditEventType.FLIGHT_SEARCH,
  async () => performSearch(),
  { origin: 'HEL' }
)
```

### Create Custom Report
1. Azure Portal → Application Insights → Workbooks
2. Click "New" → Paste Kusto query
3. Visualize as chart/table
4. Pin to dashboard

## 🔒 Security Considerations

✅ **Good Practices Implemented**
- No sensitive data tracked (no passwords, card numbers)
- HTTPS encryption for all audit data
- User IDs only (anonymized when possible)
- Application Insights encryption at rest
- Configurable retention policy

⚠️ **Additional Steps to Consider**
- Enable Azure RBAC to restrict who can view audit logs
- Set up alerts for anomalous activity (sudden spike in errors, etc.)
- Regular audit log review for suspicious patterns
- Document data retention requirements for compliance
- Consider GDPR implications (user right to be forgotten)

## 📊 Generating Reports

### Method 1: Azure Portal (Manual)
1. Go to Application Insights
2. Click "Logs"
3. Paste Kusto query
4. Click "Run"
5. Export as CSV

### Method 2: Workbooks (Automated Dashboard)
1. Application Insights → Workbooks
2. Click "New"
3. Add multiple Kusto queries
4. Configure charts/tables
5. Share with team

### Method 3: Power BI Integration (Advanced)
1. Create Power BI workspace
2. Connect to Application Insights
3. Build interactive dashboard
4. Schedule refreshes
5. Share with stakeholders

## 🐛 Troubleshooting

### Events Not Appearing?
- ✅ Check `.env.local` has `APPINSIGHTS_INSTRUMENTATION_KEY`
- ✅ Verify `/api/audit/track` is callable: `curl http://localhost:3000/api/audit/track`
- ✅ Check browser console for errors
- ✅ Wait 1-5 minutes (App Insights has slight ingestion latency)

### Too Many Events?
- 🔥 Consider sampling: Set `APPINSIGHTS_SAMPLING_PERCENTAGE=10` (track 10% of events)
- 🔥 Filter less important events: Don't track every keystroke
- 🔥 Use App Insights sampling for cost optimization

### Costs Higher Than Expected?
- 💰 App Insights bills by data volume (~$2.50 per GB ingested)
- 💰 Track only business-critical events
- 💰 Use sampling for high-volume events
- 💰 Set retention to 30 days instead of 90 if possible

## 📝 Next Steps

1. **Set Up Azure App Insights** (if not already done)
   - Get instrumentation key from Azure Portal
   - Add to `.env.local`

2. **Initialize Audit Trail in Root Layout**
   - Add `useAuditTrailInit()` to main layout component

3. **Integrate Tracking into Key Components**
   - Flight search component → `useAuditTrailFlightSearch()`
   - Booking component → `useAuditTrailBooking()`
   - Payment component → `useAuditTrailPayment()`

4. **Test Events**
   - Perform actions in app
   - Check Azure Portal → Application Insights → Logs
   - Verify events appear

5. **Create Billing Report**
   - Write Kusto query for your billing model
   - Test query in App Insights
   - Schedule monthly report export

6. **Monitor & Optimize**
   - Review event volumes and costs
   - Adjust what you're tracking if needed
   - Set up alerts for anomalies

## 📚 Documentation References

- [Full Setup Guide](./AUDIT_TRAIL_SETUP.md)
- [Component Example](./AUDIT_EXAMPLE_FLIGHT_SEARCH.md)
- [Logger Package Documentation](../../node_modules/@nevioservicecenter/logger/README.md)
- [Azure App Insights Docs](https://learn.microsoft.com/en-us/azure/azure-monitor/app/app-insights-overview)
- [Kusto Query Language Reference](https://learn.microsoft.com/en-us/azure/data-explorer/kusto/query/)

## ✅ Implementation Checklist

- [ ] App Insights resource created in Azure Portal
- [ ] Instrumentation key obtained and added to `.env.local`
- [ ] `useAuditTrailInit()` added to root layout
- [ ] Flight search component integrated with tracking
- [ ] Booking flow tracking added
- [ ] Payment tracking added
- [ ] Admin panel tracking added
- [ ] Kusto queries tested in App Insights
- [ ] Billing report query created
- [ ] Team trained on audit system
- [ ] Monitoring/alerts configured
- [ ] Documentation shared with team

---

**Status**: ✅ Ready to Use

The audit trail system is complete and ready for integration. Start with Step 1 of the Quick Start guide above.

For questions or issues, refer to the detailed setup guide or troubleshooting section.
