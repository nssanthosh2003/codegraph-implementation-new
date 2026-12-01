# Prime Booking Module Context

> **Context Tier**: DETAILED - Module (Tier 2)
> **Parent Context**: [.github/context/components/prime-booking.context.md](../../../.github/context/components/prime-booking.context.md)
> **Last Updated**: 2026-05-06

## 🎯 Module Purpose

The Prime Booking module is the **core booking flow** for flight reservations. It orchestrates the complete customer journey from search to confirmation.

## 📁 Folder Structure

```
src/modules/prime-booking/
├── CONTEXT.md              # ← You are here
├── index.ts                # Public exports
├── PrimeBooking.tsx        # Main orchestrator (entry point)
├── PrimeBooking.css.ts     # Module-level styles
├── components/             # Feature components (see below)
│   ├── flight-search/CONTEXT.md      # Search flow context
│   ├── flight-result/                 # Results display
│   ├── flight-booking/                # Fare selection
│   ├── passengers-details/            # Traveler info
│   ├── Seat/                          # Seat selection
│   ├── services/                      # Ancillary services
│   ├── payment/CONTEXT.md            # Payment flow context
│   ├── order-confirmation/            # Confirmation display
│   └── cart/                          # Cart sidebar
└── hooks/                  # Module hooks
    ├── use-booking-steps.ts
    ├── use-primary-contact.ts
    └── use-service-tabs.ts
```

## 🔄 Booking Flow Sequence

```
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│ FlightSearch │───▶│ FlightResult │───▶│FlightBooking │
│   (Step 1)   │    │   (Step 2)   │    │   (Step 3)   │
└──────────────┘    └──────────────┘    └──────────────┘
                                               │
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│OrderConfirm  │◀───│   Payment    │◀───│  Passengers  │
│   (Step 7)   │    │   (Step 6)   │    │   (Step 4)   │
└──────────────┘    └──────────────┘    └──────────────┘
                           ▲                   │
                    ┌──────────────┐           │
                    │Seats/Services│◀──────────┘
                    │   (Step 5)   │
                    └──────────────┘
```

## 🔗 Component Deep-Dive Links

| Component | CONTEXT.md | Purpose |
|-----------|------------|---------|
| flight-search | [CONTEXT.md](./components/flight-search/CONTEXT.md) | Search form and criteria |
| payment | [CONTEXT.md](./components/payment/CONTEXT.md) | Payment processing |
| order-confirmation | TODO | Booking confirmation |
| passengers-details | TODO | Passenger forms |
| Seat | TODO | Seat map selection |
| services | TODO | Ancillary services |

## 📊 State Management

### Global Store Keys (from globalStore.ts)

| Key | Type | Purpose | Set By | Read By |
|-----|------|---------|--------|---------|
| `bookingStep` | string | Current step in flow | Navigation | All components |
| `bounds` | any[] | Selected flight bounds | FlightBooking | Cart, Payment |
| `passengers` | any[] | Passenger details | PassengersDetails | Cart, Payment |
| `boundSeats` | Record | Seat selections | Seat | Cart, Payment |
| `boundServices` | BoundServices | Service selections | Services | Cart, Payment |
| `checkoutData` | CheckoutResponse | Checkout session | Checkout init | Payment |

### State Flow Diagram

```
FlightSearch          FlightBooking         PassengersDetails
     │                     │                      │
     ▼                     ▼                      ▼
[flightSearchParams]  [bounds]              [passengers]
[flightResults]       [cartItems]           [passengerFormData]
     │                     │                      │
     └─────────────────────┴──────────────────────┘
                           │
                           ▼
                    ┌─────────────┐
                    │ globalStore │
                    └─────────────┘
                           │
        ┌──────────────────┼──────────────────┐
        ▼                  ▼                  ▼
   [Seat/Services]    [Payment]        [OrderConfirm]
   boundSeats         checkoutData      orderDetails
   boundServices      initiateResIds    isOrderCompleted
```

## 🔌 Services Used

| Service | Location | API Route | Purpose |
|---------|----------|-----------|---------|
| flightSearchService | `shared/services/flightSearch/` | `/api/flight-search` | Search flights |
| bookingService | `shared/services/booking/` | `/api/graphql` | Manage bookings |
| passengerService | `shared/services/booking/` | `/api/passengers` | Passenger CRUD |
| paymentService | `shared/services/payment/` | `/api/payment-and-confirm` | Process payment |
| seatMapService | `shared/services/seatMap/` | `/api/seat-map` | Seat availability |
| serviceCatalogueService | `shared/services/serviceCatalogue/` | `/api/services` | Ancillary catalog |

## 🎣 Module Hooks

### useBookingSteps
```typescript
// Purpose: Manage booking step navigation
const { currentStep, goToStep, canProceed, steps } = useBookingSteps()
```

### usePrimaryContact
```typescript
// Purpose: Extract primary contact from cart
const primaryContact = usePrimaryContact(cartItems)
```

### useServiceTabs
```typescript
// Purpose: Manage service category tabs
const { activeTab, setActiveTab } = useServiceTabs()
```

## 🔍 Debugging Guide

### Common Issues

| Issue | Check | Solution |
|-------|-------|----------|
| Booking step not advancing | `bookingStep` in store | Verify `setBookingStep()` called |
| Cart not updating | `bounds` array | Check `addBound()` action |
| Payment failing | `checkoutData` | Verify checkout initiated |
| Passengers not saving | `passengers` array | Check API call success |

### Debug State
```typescript
// In any component, log store state:
const state = useGlobalStore.getState()
console.log('Current booking state:', {
  step: state.bookingStep,
  bounds: state.bounds,
  passengers: state.passengers,
  checkout: state.checkoutData
})
```

## 📝 Adding New Features

When adding to this module:

1. **Check existing components** - May already exist
2. **Follow the step pattern** - Integrate into booking flow
3. **Use global store** - Don't create isolated state
4. **Update CONTEXT.md** - Document new additions
5. **Follow naming** - PascalCase components, camelCase files

## Changelog

| Date | Change | Author |
|------|--------|--------|
| 2026-05-06 | Initial module context | Context Manager |
