# Audit Trail

## Purpose

The Audit Trail system captures all user interactions and API activity across the Nevio ServiceCenter booking platform. It uses a **hybrid architecture** combining server-side API tracking and client-side DOM observation to provide:

* Complete visibility into agent booking workflows
* Usage metrics for billing and invoicing
* Funnel analytics (search → booking → payment redirect)
* API health monitoring (success rates, latency)
* Zero impact on user experience (fire-and-forget pattern)

All telemetry is stored in **Azure Application Insights** (North Europe region). No separate database is required.

---

## Architecture

```mermaid
flowchart LR
    subgraph Client["Client-Side Browser"]
        A[AuditTrailProvider] --> B[IntersectionObserver]
        A --> C[MutationObserver]
        A --> D[Click Delegation]
        B --> E["api/audit/track"]
        C --> E
        D --> E
    end

    subgraph Server["Server-Side Next.js API Routes"]
        F["api/flight-search"] --> G[trackApiEvent]
        H["api/one-shot-cart"] --> G
        I["api/passengers"] --> G
        J["api/seat-map"] --> G
        K["api/services"] --> G
        L["28 total routes"] --> G
    end

    E --> M[("Azure App Insights")]
    G --> M
```

---

## What Is Tracked

### Server-Side Events (28 API Routes)

These are tracked automatically inside each Next.js API route handler after the external API call completes. Each event includes: `userId`, `traceId`, `success` (boolean), `durationMs`.

| # | Event Name | API Route | Description |
|---|-----------|-----------|-------------|
| 1 | `API_FLIGHT_SEARCH` | `/api/flight-search` | Agent searches for flights |
| 2 | `API_GRAPHQL_QUERY` | `/api/graphql` | Generic GraphQL proxy call |
| 3 | `API_CREATE_CART` | `/api/one-shot-cart` | Flight bounds added to cart |
| 4 | `API_PASSENGERS_SAVED` | `/api/passengers` | Passenger details submitted |
| 5 | `API_SERVICES_CATALOG` | `/api/services` | Services catalogue retrieved |
| 6 | `API_SEATMAP_RETRIEVED` | `/api/seat-map` | Seat map layout loaded |
| 7 | `API_SEAT_ADDED` | `/api/add-seat` | Seat assigned to passenger |
| 8 | `API_SERVICE_ADDED` | `/api/add-services` | Ancillary service added |
| 9 | `API_SEAT_AND_SERVICES_ADDED` | `/api/add-seat-and-services` | Combined seat + service operation |
| 10 | `API_SERVICE_DELETED` | `/api/delete-services` | Service removed from booking |
| 11 | `API_SEAT_DELETED` | `/api/deleteseat` | Seat unassigned |
| 12 | `API_SEAT_UPDATED` | `/api/updateseat` | Seat changed |
| 13 | `API_CHECKOUT_INITIATED` | `/api/checkout-initiate` | Checkout process started |
| 14 | `API_ORDER_CONFIRMED` | `/api/order-confirmation` | Booking order confirmed |
| 15 | `API_ORDER_RETRIEVED` | `/api/order-retrieve` | Existing order retrieved |
| 16 | `API_CART_RETRIEVED` | `/api/retrieve-cart` | Cart data retrieved |
| 17 | `API_PAYMENT_PROCESSED` | `/api/payment-and-confirm` | Payment & confirm API called |
| 18 | `API_APPCONFIG_FETCHED` | `/api/appconfig` | App configuration loaded |
| 19 | `API_APPEARANCE_FETCHED` | `/api/appearance` | Theme/appearance loaded |
| 20 | `API_SEARCHPANEL_FETCHED` | `/api/searchpanel` | Search panel data loaded |
| 21 | `API_RBAC_FETCHED` | `/api/rbac` | Roles & permissions loaded |
| 22 | `API_TOKEN_GENERATED` | `/api/token` | Auth token generated |
| 23 | `API_LOGO_UPLOADED` | `/api/upload-logo` | Brand logo uploaded |
| 24 | `API_CRM_CUSTOMER_INFO` | `/api/crm/salesforce/customerInfo` | CRM customer lookup |
| 25 | `API_CRM_BOOKING_RECORDS` | `/api/crm/salesforce/bookingRecords` | CRM booking records |
| 26 | `API_CRM_INGEST` | `/api/crm/salesforce/ingest` | CRM data ingestion |
| 27 | `API_CRM_RETRIEVE` | `/api/crm/salesforce/retrieve` | CRM record retrieval |
| 28 | `API_CRM_RETRIEVE_LOGIN` | `/api/crm/salesforce/retrieve-login` | CRM login retrieval |

---

### Client-Side Events (Observer-Based)

These are tracked automatically by the `AuditTrailProvider` component using DOM observation. **No code changes needed in components** — just HTML attributes.

#### Section Visibility Events

Fired when a booking section becomes visible (≥30% in viewport). Re-tracked on each new booking flow.

| # | Event Name | Trigger |
|---|-----------|---------|
| 1 | `UI_VIEW_FLIGHT_SEARCH` | Agent opens flight search form |
| 2 | `UI_VIEW_FLIGHT_RESULTS` | Flight results displayed |
| 3 | `UI_VIEW_GUEST_DETAILS` | Passenger details form opened |
| 4 | `UI_VIEW_SEAT_AND_SERVICES` | Seats & services section opened |
| 5 | `UI_VIEW_PAYMENT_NOTIFICATION` | Payment notification form opened |
| 6 | `UI_VIEW_ORDER_CONFIRMATION` | Order confirmation displayed |
| 7 | `UI_VIEW_ADMIN_PANEL` | Admin console accessed |

#### Click Events

Fired when agent clicks elements with `data-track-click` attribute.

| # | Event Name | Trigger |
|---|-----------|---------|
| 1 | `UI_CLICK_TOPAY_REDIRECT` | Agent clicks "To Pay" link (redirects to Amadeus ARDWeb) |

#### Session Events

| # | Event Name | Trigger |
|---|-----------|---------|
| 1 | `USER_LOGIN` | NextAuth session established |

---

## What Is NOT Tracked

| # | Category | Details |
|---|----------|---------|
| 1 | **PII (Personally Identifiable Information)** | No passenger names, emails, phone numbers, addresses, or dates of birth are logged |
| 2 | **Payment processing** | Actual payment is handled externally by Amadeus ARDWeb — we only track the redirect click |
| 3 | **Form field inputs** | Individual keystrokes, field values, or form state changes are not captured |
| 4 | **JWT tokens / credentials** | No auth tokens, secrets, or session data stored in telemetry |
| 5 | **File contents** | Logo file data or uploaded content is not tracked |
| 6 | **GraphQL request/response bodies** | Only success/failure and duration — no payload data |
| 7 | **Internal CMS label fetches** | `/api/cms/**` routes (locale labels, brand logos) are not tracked as they are internal infrastructure calls |
| 8 | **Auth flow details** | `/api/auth/**` routes are not tracked |

---

## Data Retention & Storage

| Property | Value |
|----------|-------|
| Storage | Azure Application Insights |
| Region | North Europe |
| Instrumentation Key | `b1f083cb-0dd7-45c1-a053-3352313cd5cf` |
| Default Retention | 90 days |
| Extended Retention | Configurable up to 730 days |
| Access Control | Azure RBAC |

---

## How to Add Tracking to New Components

### For UI Visibility (no code imports needed)

```html
<!-- Section appears → event fires automatically -->
<div data-track-view="my_new_section">
  <MyComponent />
</div>
```

### For Button/Link Clicks

```html
<button data-track-click="action_name" data-track-orderid="ABC123">
  Click Me
</button>
```

### For New API Routes

```typescript
import { trackApiEvent } from '../audit/serverAudit'

// After external fetch:
trackApiEvent({
  eventName: 'API_MY_NEW_ROUTE',
  userId: session?.user?.name || '',
  traceId: request.headers.get('x-trace-id') || '',
  success: response.ok,
  durationMs: Date.now() - startTime,
})
```

---

## Deduplication & Multi-Booking Handling

Section visibility events are **deduplicated per appearance cycle**:

1. Section becomes visible → event fires, added to tracking Set
2. Section becomes hidden (collapsed/navigated away) → removed from Set
3. Section becomes visible again (new booking) → event fires again

This ensures each booking flow is tracked independently even without page reload.

---

## KQL Queries for Billing & Analytics

### Daily Active Users

```kql
customEvents
| where name == "USER_LOGIN"
| extend Date = format_datetime(timestamp, 'yyyy-MM-dd')
| summarize UniqueUsers = dcount(tostring(customDimensions.userId)) by Date
| order by Date desc
```

### Per-User Action Count (Monthly Invoicing)

```kql
customEvents
| where name startswith "API_"
| where timestamp between (datetime(2026-07-01) .. datetime(2026-08-01))
| summarize 
    Searches = countif(name == "API_FLIGHT_SEARCH"),
    CartsCreated = countif(name == "API_CREATE_CART"),
    OrdersConfirmed = countif(name == "API_ORDER_CONFIRMED"),
    TotalApiCalls = count()
    by tostring(customDimensions.userId)
| order by OrdersConfirmed desc
```

### API Health (Success Rates & Latency)

```kql
customEvents
| where name startswith "API_"
| extend Success = tobool(customDimensions.success)
| summarize 
    Total = count(),
    Succeeded = countif(Success == true),
    Failed = countif(Success == false),
    AvgDurationMs = avg(todouble(customMeasurements.durationMs))
    by name
| extend SuccessRate = round((Succeeded * 100.0) / Total, 1)
| order by Failed desc
```

### Booking Funnel (Conversion Analysis)

```kql
customEvents
| where name startswith "UI_VIEW_"
| summarize UserCount = dcount(tostring(customDimensions.userId)) by name
| order by UserCount desc
```

### Daily Summary

```kql
customEvents
| where timestamp > ago(7d)
| extend Date = format_datetime(timestamp, 'yyyy-MM-dd')
| summarize 
    Logins = countif(name == "USER_LOGIN"),
    Searches = countif(name == "API_FLIGHT_SEARCH"),
    CartsCreated = countif(name == "API_CREATE_CART"),
    OrdersConfirmed = countif(name == "API_ORDER_CONFIRMED"),
    SectionViews = countif(name startswith "UI_VIEW_"),
    UniqueUsers = dcount(tostring(customDimensions.userId))
    by Date
| order by Date desc
```

---

## Sample Telemetry Record

**Server-side event (App Insights customEvents):**

```
name               : API_FLIGHT_SEARCH
timestamp          : 2026-08-03T09:14:35.000Z
customDimensions:
  userId           : Azhagesan Yesudasan
  traceId          : abc-123-def-456
  success          : true
customMeasurements:
  durationMs       : 1245
```

**Client-side event:**

```
name               : UI_VIEW_FLIGHT_SEARCH
timestamp          : 2026-08-03T09:14:02.000Z
customDimensions:
  userId           : Azhagesan Yesudasan
  sessionId        : session_1722657842000
```

---

## Key Design Decisions

| Decision | Rationale |
|----------|-----------|
| Fire-and-forget pattern | Tracking failures never block user workflow |
| Server-side API tracking | Credentials stay server-side; accurate timing; no client manipulation |
| Observer-based UI tracking | Zero component code changes; works with Server Components |
| No database required | App Insights handles storage, indexing, querying, and retention |
| No PII in telemetry | Compliance with data protection requirements |
| Amadeus handles payments | Only redirect click is tracked, not payment outcome |

---

## File Locations

| File | Purpose |
|------|---------|
| `src/app/api/audit/serverAudit.ts` | Server-side tracking utility |
| `src/app/api/audit/track/route.ts` | Client → App Insights relay endpoint |
| `src/common/contexts/AuditTrailProvider.tsx` | Client-side observer provider |
| `src/common/constants/auditEvents.ts` | Event definitions & KQL templates |
