# Flight Search Service Context

> **Context Tier**: DETAILED - Service (Tier 2)
> **Parent Context**: [../../../../.github/context/services/services.context.md](../../../../.github/context/services/services.context.md)
> **Last Updated**: 2026-05-06

## 🎯 Service Purpose

The Flight Search Service handles **searching for available flights** via GraphQL API. It's the primary service for the search step of the booking flow.

## 📁 Folder Structure

```
src/shared/services/flightSearch/
├── CONTEXT.md              # ← You are here
├── index.ts                # Barrel exports
├── flightSearchService.ts  # Main service class
├── api.models.ts           # Request/response models
├── graphql.types.ts        # GraphQL type definitions
├── queries.ts              # GraphQL queries
└── types.ts                # TypeScript types
```

## 🏗️ Service Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                 FlightSearchService                          │
│              (extends BaseGraphQLService)                    │
│                                                              │
│  ┌──────────────────┐    ┌────────────────────────────────┐ │
│  │ searchFlights()  │───▶│ executeSearch()                │ │
│  │   (static)       │    │ - buildOfferRequest()         │ │
│  └──────────────────┘    │ - query(FLIGHT_SEARCH_QUERY)  │ │
│                          │ - mapResponse()               │ │
│                          └────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                    API Route: /api/graphql                   │
│                    (BFF GraphQL endpoint)                    │
└─────────────────────────────────────────────────────────────┘
```

## 📜 API Reference

### searchFlights (Static Method)

```typescript
import { FlightSearchService } from '@/shared/services/flightSearch'

// Usage
const result = await FlightSearchService.searchFlights({
  origin: 'JFK',
  destination: 'LAX',
  departureDateTime: '2026-06-01T00:00:00',
  returnDateTime: '2026-06-08T00:00:00', // optional
  passengers: [
    { 
      passengerTypeCode: 'ADT', 
      frequentFlyer: null, 
      discountCode: '' 
    }
  ],
  fareTypes: ['economy', 'business'],
  promoCode: '',
  selectedFlightProductId: undefined // for rebooking scenarios
})

// Returns
{
  connections: [/* mapped flight connections */],
  dataLists: {/* reference data lists */}
}
```

### Input Types

```typescript
interface FlightSearchParams {
  origin: string              // IATA airport code
  destination: string         // IATA airport code
  departureDateTime: string   // ISO datetime
  returnDateTime?: string     // ISO datetime (for round trip)
  passengers: PassengerCriteria[]
  fareTypes: string[]         // cabin classes
  promoCode: string
  selectedFlightProductId?: string
}

interface PassengerCriteria {
  passengerTypeCode: 'ADT' | 'CHD' | 'INF'
  frequentFlyer: string | FrequentFlyer | null
  discountCode: string
}
```

### Output Types

```typescript
interface FlightSearchResult {
  connections: Connection[]
  dataLists: DataLists
}

interface Connection {
  origin: string
  destination: string
  response: FlightOption[]
}
```

## 🔗 Dependencies

### Base Class
- `BaseGraphQLService` from `servicesUtils/base/`
- Provides: `query()`, error handling, authentication

### Utilities
- `mapFlightSearchResponseToConnections` - Response mapper
  - Location: `modules/prime-booking/components/flights/utils/`

### GraphQL
- Query: `FLIGHT_SEARCH_QUERY` from `./queries.ts`
- Endpoint: `ServiceEndpoint.GRAPHQL`

## 🔍 Data Flow

```
FlightSearchService.searchFlights(params)
           │
           ▼
┌──────────────────────────┐
│   buildOfferRequest()    │ ─── Transform params to GraphQL format
└────────────┬─────────────┘
             │
             ▼
┌──────────────────────────┐
│  this.query(             │
│    FLIGHT_SEARCH_QUERY,  │
│    variables,            │ ─── Execute GraphQL query
│    { fetchPolicy:        │
│      'network-only' }    │
│  )                       │
└────────────┬─────────────┘
             │
             ▼
┌──────────────────────────┐
│ mapFlightSearchResponse  │
│   ToConnections()        │ ─── Map API response to domain models
└────────────┬─────────────┘
             │
             ▼
┌──────────────────────────┐
│ Return:                  │
│ { connections, dataLists}│
└──────────────────────────┘
```

## 🐛 Debugging Guide

### Common Issues

| Issue | Check | Solution |
|-------|-------|----------|
| No results | Network tab for GraphQL response | Verify params, check API errors |
| Mapping fails | Console for mapping logs | Check `mapFlightSearchResponseToConnections` |
| Auth errors | Check token validity | Verify `BaseGraphQLService` auth |
| Timeout | Network latency | Increase timeout or check API health |

### Debug Logging

The service includes built-in logging:

```typescript
// Log search params
console.log('🔍 buildOfferRequest called with:', {
  origin, destination, departureDateTime, returnDateTime
})

// Log response mapping
console.log('✅ FlightSearchService - Response mapped:', {
  connectionsCount: connections.length,
  // ...
})
```

### Testing Service Directly

```typescript
// In browser console or test file
import { FlightSearchService } from '@/shared/services/flightSearch'

const testSearch = async () => {
  try {
    const result = await FlightSearchService.searchFlights({
      origin: 'JFK',
      destination: 'LAX',
      departureDateTime: '2026-06-01T00:00:00',
      passengers: [{ passengerTypeCode: 'ADT', frequentFlyer: null, discountCode: '' }],
      fareTypes: ['economy'],
      promoCode: ''
    })
    console.log('Search result:', result)
  } catch (error) {
    console.error('Search failed:', error)
  }
}
```

## 🔗 Related Files

| File | Purpose |
|------|---------|
| `queries.ts` | GraphQL query definitions |
| `types.ts` | TypeScript type definitions |
| `api.models.ts` | API request/response models |
| `graphql.types.ts` | GraphQL type definitions |

## 🧩 Used By

| Consumer | How |
|----------|-----|
| `FlightSearch` component | Direct import and call |
| Search form submission | Triggers service call |
| Global store | Results stored via actions |

## 📝 Enhancement Notes

When enhancing this service:

1. **Modify queries.ts** for new GraphQL query fields
2. **Update types.ts** for new parameters/responses
3. **Update mapper** if response structure changes
4. **Test with real API** before committing
5. **Update CONTEXT.md** with changes

## Changelog

| Date | Change | Author |
|------|--------|--------|
| 2026-05-06 | Initial service context | Context Manager |
