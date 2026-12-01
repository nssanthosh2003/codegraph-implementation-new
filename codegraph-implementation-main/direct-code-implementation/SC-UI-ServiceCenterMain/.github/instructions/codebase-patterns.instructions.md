---
applyTo: "src/**"
description: "Codebase folder patterns and structure reference for SC-UI-ServiceCenterMain"
---

# Codebase Structure Reference

## Module Structure

```
src/modules/prime-booking/
├── index.ts                 # Public exports
├── PrimeBooking.tsx         # Main module component
├── PrimeBooking.css.ts      # Module styles
├── components/              # Feature components
│   ├── index.ts             # Barrel exports
│   ├── flight-booking/      # kebab-case feature folders
│   ├── flight-search/
│   ├── passengers-details/
│   ├── payment/
│   ├── order-confirmation/
│   ├── Seat/
│   ├── services/
│   └── cart/
└── hooks/                   # Module hooks
    ├── index.ts
    ├── use-primary-contact.ts
    ├── use-booking-steps.ts
    └── use-service-tabs.ts
```

## Common Components

```
src/common/components/
├── CustomerInfo/            # PascalCase folder
│   ├── CustomerInfo.tsx
│   ├── CustomerInfo.css.ts
│   └── index.ts
├── Header/
├── Sidebar/
├── cart-component/          # kebab-case for multi-word
├── collapsible-card/
└── ui/                      # Primitive components
    ├── button.tsx
    ├── input.tsx
    └── dialog.tsx
```

## Shared Services

```
src/shared/services/
├── flightSearch/            # camelCase service folder
│   ├── flightSearch.service.ts
│   ├── api.models.ts
│   ├── api.mapper.ts
│   └── index.ts
├── booking/
├── passengers/
├── payment/
├── retrieveCart/
└── middleware/
```

## Store (Zustand)

```
src/common/store/
├── globalStore.ts           # Main store
└── store/                   # Additional slices
```

## Import Conventions

```typescript
// Module imports (absolute)
import { useGlobalStore } from '@/common/store/globalStore'
import { FlightBooking } from '@/modules/prime-booking/components'
import { flightSearchService } from '@/shared/services/flightSearch'

// Component imports (relative)
import * as styles from './Component.css'
import { ComponentProps } from './types'

// Design system
import { themeVars } from '@nevioservicecenter/design-system/theme'
```

## Decision Table

| Need | Location |
|------|----------|
| New booking feature | `src/modules/prime-booking/components/[feature]/` |
| Admin feature | `src/modules/admin-console/components/[feature]/` |
| Shared UI component | `src/common/components/[Name]/` |
| API service | `src/shared/services/[serviceName]/` |
| Global state | `src/common/store/globalStore.ts` |
| Module hook | `src/modules/[module]/hooks/use-[name].ts` |
| Shared hook | `src/common/hooks/use-[name].ts` |
