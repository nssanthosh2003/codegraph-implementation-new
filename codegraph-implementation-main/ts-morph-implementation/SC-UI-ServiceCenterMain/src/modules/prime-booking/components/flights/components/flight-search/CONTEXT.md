# Flight Search Component Context

> **Context Tier**: DETAILED - Component (Tier 2)
> **Parent Context**: [../../CONTEXT.md](../../CONTEXT.md)
> **Last Updated**: 2026-05-06

## 🎯 Component Purpose

The Flight Search component handles the **search form and criteria input** for finding available flights. This is Step 1 of the booking flow.

## 📁 Folder Structure

```
src/modules/prime-booking/components/flight-search/
├── CONTEXT.md              # ← You are here
├── index.ts                # Barrel exports
├── components/             # Sub-components
│   └── [search form parts]
├── models/                 # Type definitions
│   └── [search models]
├── stores/                 # Local state (if any)
│   └── [search stores]
└── utils/                  # Helper functions
    └── [search utilities]
```

## 🔗 Component Relationships

```
                    ┌─────────────────────┐
                    │    PrimeBooking     │
                    │  (Parent Module)    │
                    └──────────┬──────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────┐
│                    FlightSearch                          │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────┐ │
│  │OriginDest   │  │ DatePicker  │  │ PassengerSelect │ │
│  │  Selector   │  │             │  │                 │ │
│  └─────────────┘  └─────────────┘  └─────────────────┘ │
└─────────────────────────────────────────────────────────┘
                               │
                               ▼
                    ┌─────────────────────┐
                    │   flightSearchService│
                    │   (API Call)         │
                    └──────────┬──────────┘
                               │
                               ▼
                    ┌─────────────────────┐
                    │    FlightResult     │
                    │   (Next Component)  │
                    └─────────────────────┘
```

## 📊 State Management

### Global Store Keys Used

| Key | Read/Write | Purpose |
|-----|------------|---------|
| `flightSearchParams` | R/W | Search criteria |
| `isSearching` | R/W | Loading state |
| `lastSearchPassengers` | R/W | Cached passengers |
| `flightResults` | W | Store search results |
| `searchError` | W | Store errors |
| `isRoundTripSearch` | R/W | Trip type |
| `clearFlightSearchFormTrigger` | R | Reset trigger |

### Key Actions

```typescript
// Update search params
updateFlightSearchParams(field, value)

// Set searching state
setSearching(true)

// Store results
setFlightResultsWithPassengers(results, passengers)
```

### Local State (if applicable)

```typescript
// Form validation state
const [validationErrors, setValidationErrors] = useState({})

// UI state
const [isExpanded, setIsExpanded] = useState(true)
```

## 🔌 Services Used

### flightSearchService

```typescript
import { flightSearchService } from '@/shared/services/flightSearch'

// Search for flights
const results = await flightSearchService.search({
  origin: 'JFK',
  destination: 'LAX',
  departureDateTime: '2026-06-01',
  returnDateTime: '2026-06-08', // optional for round trip
  passengers: [
    { passengerTypeCode: 'ADT', frequentFlyer: null, discountCode: '' }
  ],
  fareTypes: ['economy'],
  promoCode: ''
})
```

### searchPanelService

```typescript
import { searchPanelService } from '@/shared/services/searchPanel'

// Get airport autocomplete data
const airports = await searchPanelService.getAirports(searchTerm)
```

## 🎨 Styling

- **CSS File**: Uses Vanilla Extract (check parent for `.css.ts` files)
- **Design Tokens**: Import from `@nevioservicecenter/design-system/theme`

## 📥 Props Interface

```typescript
interface FlightSearchProps {
  // If any props are passed from parent
  onSearchComplete?: (results: FlightSearchResults) => void
  defaultValues?: Partial<FlightSearchParams>
  isCollapsed?: boolean
}
```

## 🔍 Data Flow

```
User Input
    │
    ▼
┌─────────────────┐
│ Form Validation │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│updateFlightSearch│
│    Params()     │ ──────────▶ globalStore.flightSearchParams
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ setSearching()  │ ──────────▶ globalStore.isSearching = true
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│flightSearchService│
│    .search()    │ ──────────▶ API: /api/flight-search
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│setFlightResults │
│WithPassengers() │ ──────────▶ globalStore.flightResults
└─────────────────┘
```

## 🐛 Debugging Guide

### Common Issues

| Issue | Debug Steps |
|-------|-------------|
| Search not triggering | 1. Check validation errors<br>2. Verify `isSearching` state<br>3. Check network tab for API call |
| Results not displaying | 1. Check `flightResults` in store<br>2. Verify result mapping<br>3. Check for `searchError` |
| Form not resetting | 1. Check `clearFlightSearchFormTrigger`<br>2. Verify reset handler |

### Debug Logging

```typescript
// Add to component for debugging
useEffect(() => {
  console.log('[FlightSearch] Params:', flightSearchParams)
  console.log('[FlightSearch] isSearching:', isSearching)
}, [flightSearchParams, isSearching])
```

## ✅ Testing Checklist

- [ ] Search with valid inputs
- [ ] Search with missing required fields (validation)
- [ ] Round trip vs one-way toggle
- [ ] Passenger count changes
- [ ] Origin/destination swap
- [ ] Date picker interaction
- [ ] Loading state display
- [ ] Error state handling
- [ ] Form reset functionality

## 📝 Enhancement Notes

When enhancing this component:

1. **Check searchPanelService** for available airport data
2. **Validate against global store** for existing search state
3. **Update models/** if adding new search criteria
4. **Test with edge cases** - same origin/dest, past dates, etc.

## Changelog

| Date | Change | Author |
|------|--------|--------|
| 2026-05-06 | Initial component context | Context Manager |
