---
name: zustand-store
description: 'Zustand state management methodology for React/Next.js applications. Use when: working with global state, creating stores, defining actions, managing shared data across components, implementing state persistence, or optimizing state subscriptions.'
argument-hint: 'Store name or state feature to implement'
---

# Zustand Store Methodology

## Purpose

Provides comprehensive patterns for managing global state using Zustand in the SC-UI-ServiceCenterMain Next.js application. Covers store creation, actions, selectors, and best practices.

## Reference Documentation

- **Project Context**: See `.github/context/stores/global-store.context.md`
- [Zustand Documentation](https://github.com/pmndrs/zustand)

---

## Store Structure

### Project Store Location

```
src/common/store/
├── globalStore.ts           # Main combined store
├── slices/
│   ├── searchSlice.ts       # Search-related state
│   ├── cartSlice.ts         # Cart/booking state
│   ├── userSlice.ts         # User session state
│   └── uiSlice.ts           # UI state (modals, loading)
└── types/
    └── storeTypes.ts        # Store type definitions
```

---

## Store Creation Patterns

### Basic Slice Pattern

```typescript
// slices/searchSlice.ts
import { StateCreator } from 'zustand'

export interface SearchState {
  // State
  origin: string
  destination: string
  departureDate: string
  passengers: number
  isSearching: boolean
  results: Flight[]
  error: string | null
}

export interface SearchActions {
  // Actions
  setOrigin: (origin: string) => void
  setDestination: (destination: string) => void
  setDepartureDate: (date: string) => void
  setPassengers: (count: number) => void
  setSearchResults: (results: Flight[]) => void
  setSearchError: (error: string | null) => void
  resetSearch: () => void
}

export type SearchSlice = SearchState & SearchActions

const initialSearchState: SearchState = {
  origin: '',
  destination: '',
  departureDate: '',
  passengers: 1,
  isSearching: false,
  results: [],
  error: null
}

export const createSearchSlice: StateCreator<SearchSlice> = (set) => ({
  ...initialSearchState,
  
  setOrigin: (origin) => set({ origin }),
  setDestination: (destination) => set({ destination }),
  setDepartureDate: (departureDate) => set({ departureDate }),
  setPassengers: (passengers) => set({ passengers }),
  setSearchResults: (results) => set({ results, isSearching: false, error: null }),
  setSearchError: (error) => set({ error, isSearching: false }),
  resetSearch: () => set(initialSearchState)
})
```

### Combined Store

```typescript
// globalStore.ts
import { create } from 'zustand'
import { createSearchSlice, SearchSlice } from './slices/searchSlice'
import { createCartSlice, CartSlice } from './slices/cartSlice'
import { createUserSlice, UserSlice } from './slices/userSlice'
import { createUISlice, UISlice } from './slices/uiSlice'

export type GlobalStore = SearchSlice & CartSlice & UserSlice & UISlice

export const useGlobalStore = create<GlobalStore>()((...a) => ({
  ...createSearchSlice(...a),
  ...createCartSlice(...a),
  ...createUserSlice(...a),
  ...createUISlice(...a)
}))
```

---

## Using Store in Components

### Direct Access (Recommended)

```typescript
// Preferred: Direct store access - no prop drilling
import { useGlobalStore } from '@/common/store/globalStore'

export function FlightSearchForm() {
  // Access state and actions directly
  const { origin, destination, setOrigin, setDestination } = useGlobalStore()
  
  return (
    <form>
      <input 
        value={origin} 
        onChange={(e) => setOrigin(e.target.value)} 
      />
      <input 
        value={destination} 
        onChange={(e) => setDestination(e.target.value)} 
      />
    </form>
  )
}
```

### Optimized Selectors (Performance)

```typescript
// For performance-critical components, use selectors
import { useGlobalStore } from '@/common/store/globalStore'
import { shallow } from 'zustand/shallow'

export function FlightResults() {
  // Only re-render when these specific values change
  const { results, isSearching } = useGlobalStore(
    (state) => ({ 
      results: state.results, 
      isSearching: state.isSearching 
    }),
    shallow
  )
  
  if (isSearching) return <LoadingSpinner />
  
  return (
    <div>
      {results.map(flight => (
        <FlightCard key={flight.id} flight={flight} />
      ))}
    </div>
  )
}
```

### Single Value Selection

```typescript
// When you only need one value
const origin = useGlobalStore((state) => state.origin)
const setOrigin = useGlobalStore((state) => state.setOrigin)
```

---

## Action Patterns

### Simple Setters

```typescript
setOrigin: (origin) => set({ origin })
```

### Computed Updates

```typescript
incrementPassengers: () => set((state) => ({
  passengers: Math.min(state.passengers + 1, 9)
}))
```

### Async Actions

```typescript
fetchFlights: async () => {
  set({ isSearching: true, error: null })
  
  try {
    const { origin, destination, departureDate } = get()
    const results = await flightService.search({ origin, destination, departureDate })
    set({ results, isSearching: false })
  } catch (error) {
    set({ 
      error: error instanceof Error ? error.message : 'Search failed', 
      isSearching: false 
    })
  }
}
```

### Batch Updates

```typescript
setSearchParams: (params: Partial<SearchState>) => set((state) => ({
  ...state,
  ...params
}))
```

---

## State Categories

### When to Use Global State

| Data Type | Use Global Store |
|-----------|------------------|
| User session/auth | ✅ Yes |
| Search parameters | ✅ Yes |
| Cart/booking data | ✅ Yes |
| Selected flights | ✅ Yes |
| UI flags (modals) | ⚠️ Sometimes |
| Form input values | ❌ Usually local |
| Temporary UI state | ❌ Local |

### State Slice Categories

```typescript
// SEARCH SLICE - Flight search parameters and results
interface SearchSlice {
  origin: string
  destination: string
  departureDate: string
  returnDate?: string
  passengers: number
  cabinClass: CabinClass
  results: Flight[]
  isSearching: boolean
}

// CART SLICE - Booking and cart management
interface CartSlice {
  selectedFlights: Flight[]
  selectedServices: Service[]
  selectedSeats: Seat[]
  passengers: Passenger[]
  totalPrice: number
}

// USER SLICE - User session and preferences
interface UserSlice {
  user: User | null
  isAuthenticated: boolean
  preferences: UserPreferences
}

// UI SLICE - UI state management
interface UISlice {
  activeModal: string | null
  notifications: Notification[]
  isLoading: boolean
}
```

---

## Persistence (Optional)

```typescript
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useGlobalStore = create<GlobalStore>()(
  persist(
    (...a) => ({
      ...createSearchSlice(...a),
      ...createCartSlice(...a)
    }),
    {
      name: 'flight-booking-storage',
      partialize: (state) => ({
        // Only persist certain values
        userPreferences: state.userPreferences,
        recentSearches: state.recentSearches
      })
    }
  )
)
```

---

## Testing Stores

```typescript
// test/stores/searchStore.test.ts
import { renderHook, act } from '@testing-library/react'
import { useGlobalStore } from '@/common/store/globalStore'

describe('Search Store', () => {
  beforeEach(() => {
    // Reset store before each test
    useGlobalStore.getState().resetSearch()
  })

  it('should set origin correctly', () => {
    const { result } = renderHook(() => useGlobalStore())
    
    act(() => {
      result.current.setOrigin('JFK')
    })
    
    expect(result.current.origin).toBe('JFK')
  })

  it('should reset search state', () => {
    const { result } = renderHook(() => useGlobalStore())
    
    act(() => {
      result.current.setOrigin('JFK')
      result.current.setDestination('LAX')
      result.current.resetSearch()
    })
    
    expect(result.current.origin).toBe('')
    expect(result.current.destination).toBe('')
  })
})
```

---

## Best Practices

### DO:
- ✅ Use slices for logical grouping
- ✅ Use selectors for performance
- ✅ Keep actions small and focused
- ✅ Use TypeScript for type safety
- ✅ Access store directly (no prop drilling)
- ✅ Reset store on logout/clear

### DON'T:
- ❌ Store derived data (compute in component)
- ❌ Store temporary form values
- ❌ Create deeply nested state
- ❌ Mutate state directly
- ❌ Use store for single-component state
- ❌ Forget to handle loading/error states

---

## Checklist

Before completing store work:

- [ ] State interface defined
- [ ] Actions interface defined
- [ ] Initial state set
- [ ] Reset action included
- [ ] Async actions handle loading/error
- [ ] Selectors use shallow comparison
- [ ] Types exported
- [ ] Tests written
- [ ] Context docs updated
