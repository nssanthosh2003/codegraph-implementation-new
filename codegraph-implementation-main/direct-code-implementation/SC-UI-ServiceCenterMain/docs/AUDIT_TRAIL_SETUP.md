/**
 * Audit Trail Integration Guide
 * 
 * This document explains how to implement audit trail tracking
 * for billing purposes using Azure App Insights
 */

# Audit Trail Setup & Integration Guide

## 🎯 Overview

This application uses **Azure App Insights** (via `@nevioservicecenter/logger` package) to track user actions for billing and usage analytics. **No separate database is required** — all data flows to App Insights.

## 📊 Architecture

```
User Action (Frontend)
    ↓
/api/audit/track (Next.js API Route)
    ↓
@nevioservicecenter/logger (Application Insights SDK)
    ↓
Azure App Insights Portal
    ↓
Kusto Query Language (KQL) for Billing Reports
```

## 🚀 Setup Steps

### Step 1: Environment Configuration

Add these variables to your `.env.local` or Azure App Configuration:

```env
# Azure App Insights
APPINSIGHTS_INSTRUMENTATION_KEY=your-app-insights-key-here
APPINSIGHTS_CONNECTION_STRING=your-connection-string-here

# Logger Configuration
LOG_ENABLED=true
LOG_LEVEL=info
LOG_FORMAT=json
APPINSIGHTS_TRACK_REQUESTS=true
APPINSIGHTS_TRACK_DEPENDENCIES=true
APPINSIGHTS_TRACK_EXCEPTIONS=true
```

**Get these values from Azure Portal:**
1. Navigate to Application Insights resource
2. Copy "Instrumentation Key" from Properties
3. Copy "Connection String" from Properties

### Step 2: Initialize Audit Trail in Root Layout

File: `src/app/[locale]/layout.tsx`

```typescript
'use client'

import { useAuditTrailInit } from '@/common/hooks/useAuditTrail'

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // Initialize audit trail on app load
  useAuditTrailInit()

  return (
    <html>
      <body>{children}</body>
    </html>
  )
}
```

### Step 3: Track Events in Components

#### Flight Search Example

File: `src/modules/prime-booking/components/flight-search/FlightSearchForm.tsx`

```typescript
'use client'

import { useAuditTrailFlightSearch } from '@/common/hooks/useAuditTrail'

export function FlightSearchForm() {
  const { trackSearch } = useAuditTrailFlightSearch()

  const handleSearch = async (params) => {
    // Track the search event
    await trackSearch({
      origin: params.origin,
      destination: params.destination,
      tripType: params.tripType,
      passengers: params.passengers.length,
    })

    // Then perform actual search
    // ... your search logic
  }

  return (
    // ... your component JSX
  )
}
```

#### Booking Flow Example

File: `src/modules/prime-booking/components/booking-steps/BookingSteps.tsx`

```typescript
'use client'

import { useAuditTrailBooking, useAuditTrailPayment } from '@/common/hooks/useAuditTrail'

export function BookingSteps() {
  const { trackFlightSelected, trackSeatSelected, trackBookingCompleted } = useAuditTrailBooking()
  const { trackPaymentProcessed } = useAuditTrailPayment()

  const handleFlightSelect = (flight) => {
    trackFlightSelected(flight.id, {
      fare: flight.price,
      route: `${flight.origin}-${flight.destination}`,
    })
    // ... handle flight selection
  }

  const handleSeatSelect = (seatNumber, flightId) => {
    trackSeatSelected(seatNumber, flightId)
    // ... handle seat selection
  }

  const handleBookingComplete = (orderId, amount) => {
    trackBookingCompleted(orderId, amount)
    // ... complete booking
  }

  return (
    // ... your component JSX
  )
}
```

#### Payment Processing Example

```typescript
'use client'

import { useAuditTrailPayment } from '@/common/hooks/useAuditTrail'

export function PaymentForm() {
  const { trackPaymentInitiated, trackPaymentProcessed, trackPaymentFailed } = useAuditTrailPayment()

  const handlePayment = async (amount, paymentMethod) => {
    // Track payment start
    trackPaymentInitiated(amount, 'USD')

    try {
      const result = await processPayment(amount, paymentMethod)
      
      // Track successful payment
      trackPaymentProcessed(amount, 'USD', paymentMethod, result.transactionId)
    } catch (error) {
      // Track failed payment
      trackPaymentFailed(amount, error.code, error.message)
    }
  }

  return (
    // ... your component JSX
  )
}
```

### Step 4: Track API Operations

For backend operations that are triggered via API routes, initialize App Insights:

File: `src/app/api/flight-search/route.ts`

```typescript
import { initAppInsights, log, telemetry } from '@nevioservicecenter/logger'

export async function POST(request: NextRequest) {
  // Initialize App Insights (safe to call multiple times)
  initAppInsights()

  const body = await request.json()
  const { userId, origin, destination } = body

  // Log the operation
  log.info('Flight search API called', {
    userId,
    origin,
    destination,
  })

  // Track custom event
  telemetry.trackEvent({
    name: 'FLIGHT_SEARCH_API',
    properties: {
      userId: String(userId),
      origin,
      destination,
    },
  })

  // ... your API logic
}
```

## 📈 Billing Queries (Azure Portal)

### Query 1: Daily Active Users

Open Azure Portal → Application Insights → Logs, then paste:

```kusto
customEvents
| where name == "USER_LOGIN"
| extend Date = format_datetime(timestamp, 'yyyy-MM-dd')
| summarize UniqueUsers = dcount(tostring(customDimensions.userId)) by Date
| order by Date desc
```

**Result**: Shows how many unique users accessed the system each day

### Query 2: User Action Summary (For Billing)

```kusto
customEvents
| where name in ("FLIGHT_SEARCH", "BOOKING_INITIATED", "BOOKING_COMPLETED", "PAYMENT_PROCESSED")
| extend Date = format_datetime(timestamp, 'yyyy-MM-dd')
| summarize
    Searches = countif(name == "FLIGHT_SEARCH"),
    BookingsInitiated = countif(name == "BOOKING_INITIATED"),
    BookingsCompleted = countif(name == "BOOKING_COMPLETED"),
    PaymentsProcessed = countif(name == "PAYMENT_PROCESSED")
    by Date
| order by Date desc
```

**Result**: Daily summary of all booking operations for billing calculations

### Query 3: Per-User Activity (For Individual Billing)

```kusto
customEvents
| where name in ("BOOKING_INITIATED", "BOOKING_COMPLETED", "PAYMENT_PROCESSED")
| summarize
    BookingsInitiated = countif(name == "BOOKING_INITIATED"),
    BookingsCompleted = countif(name == "BOOKING_COMPLETED"),
    PaymentsProcessed = countif(name == "PAYMENT_PROCESSED")
    by UserId = tostring(customDimensions.userId)
| order by BookingsCompleted desc
```

**Result**: Each user's activity count (useful for per-seat or per-user billing)

### Query 4: Session Duration Analysis

```kusto
customEvents
| where name in ("USER_LOGIN", "USER_LOGOUT")
| extend UserId = tostring(customDimensions.userId)
| project UserId, EventType = name, timestamp
| order by UserId, timestamp
| summarize
    LoginTime = min(timestamp),
    LogoutTime = max(timestamp),
    SessionDuration = (max(timestamp) - min(timestamp)) / 60 / 1000
    by UserId
| where isnotempty(LogoutTime)
```

**Result**: How long users spend in the application (engagement metric)

### Query 5: Error Tracking

```kusto
customEvents
| where name == "ERROR_OCCURRED"
| summarize ErrorCount = count() by ErrorType = tostring(customDimensions.errorCode)
| order by ErrorCount desc
```

**Result**: Error frequency for support and system health monitoring

## 🎫 Event Types Tracked

| Event | When | Properties |
|-------|------|-----------|
| `USER_LOGIN` | User logs in | userId, timestamp |
| `USER_LOGOUT` | User logs out | userId, sessionId |
| `FLIGHT_SEARCH` | Search performed | origin, destination, tripType, passengers |
| `FLIGHT_SELECTED` | Flight selected | flightId, fare, route |
| `PASSENGER_ADDED` | Passenger added | passengerType, passengerCount |
| `SEAT_SELECTED` | Seat selected | seatNumber, flightId |
| `SERVICE_ADDED` | Service added | serviceId, serviceType, price |
| `BOOKING_INITIATED` | Booking started | itemCount, bookingStep |
| `BOOKING_COMPLETED` | Booking completed | orderId, totalAmount, itemCount |
| `PAYMENT_INITIATED` | Payment started | amount, currency |
| `PAYMENT_PROCESSED` | Payment successful | amount, currency, paymentMethod, transactionId |
| `PAYMENT_FAILED` | Payment failed | amount, errorCode, errorMessage |

## 🔧 Advanced: Custom Event Tracking

To track custom events not in the predefined list:

```typescript
import { useAuditTrail } from '@/common/hooks/useAuditTrail'
import { AuditEventType } from '@/common/constants/auditEvents'

function MyComponent() {
  const { trackEvent } = useAuditTrail()

  const handleCustomAction = () => {
    // Track any custom event
    trackEvent('CUSTOM_ACTION', {
      action: 'my_action',
      details: 'some details',
      value: 123,
    })
  }

  return <button onClick={handleCustomAction}>Do Something</button>
}
```

## 📊 Creating Reports in Azure Portal

### Create Custom Report (Dashboard)

1. Go to Application Insights → Workbooks
2. Click "New" → "Create from template"
3. Use these Kusto queries to create charts:

**Chart: Daily Users Trend**
```kusto
customEvents
| where name == "USER_LOGIN"
| extend Date = format_datetime(timestamp, 'yyyy-MM-dd')
| summarize Users = dcount(tostring(customDimensions.userId)) by Date
| order by Date
| render timechart
```

**Chart: Booking Completion Funnel**
```kusto
customEvents
| where name in ("BOOKING_INITIATED", "BOOKING_COMPLETED")
| summarize
    Started = countif(name == "BOOKING_INITIATED"),
    Completed = countif(name == "BOOKING_COMPLETED")
| extend CompletionRate = (Completed * 100.0 / Started)
| project Started, Completed, ["Completion Rate %"] = CompletionRate
| render table
```

## 🚨 Monitoring & Alerts

### Set Up Alert for High Error Rate

1. Application Insights → Alerts
2. Create New → Alert rule
3. Condition: `count(ERROR_OCCURRED) > 10 per hour`
4. Action: Send email notification

### Set Up Alert for Low Usage

1. Application Insights → Alerts
2. Create New → Alert rule
3. Condition: `count(USER_LOGIN) < 5 per day`
4. Action: Send email notification

## 🔐 Security & Privacy

- **No PII stored**: Only userId and sessionId are tracked (no passwords, payment details)
- **HTTPS only**: All audit data sent over encrypted connections
- **App Insights encryption**: Data encrypted at rest in Azure
- **Role-based access**: Restrict who can view audit logs via Azure RBAC
- **Retention policy**: Configure data retention (default 90 days in App Insights)

## 🐛 Troubleshooting

### Events not appearing in App Insights

1. Check App Insights connection string in `.env.local`
2. Verify `/api/audit/track` endpoint is accessible: `curl http://localhost:3000/api/audit/track`
3. Check browser console for errors: `console.error` should show any tracking failures
4. Wait 1-5 minutes for events to appear in App Insights (slight latency normal)

### Telemetry initialization fails

```typescript
// Check logger package is installed
npm list @nevioservicecenter/logger

// Verify it's imported correctly
import { initAppInsights } from '@nevioservicecenter/logger'
```

## 📖 Related Documentation

- [Azure App Insights Documentation](https://learn.microsoft.com/en-us/azure/azure-monitor/app/app-insights-overview)
- [Kusto Query Language (KQL) Guide](https://learn.microsoft.com/en-us/azure/data-explorer/kusto/query/)
- [@nevioservicecenter/logger Package](../../../node_modules/@nevioservicecenter/logger/README.md)
