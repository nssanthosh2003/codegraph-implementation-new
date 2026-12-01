# CustomerInfo Component Context

> **Context Tier**: DETAILED - Component (Tier 2)
> **Parent Context**: [../../.github/context/components/common-components.context.md](../../../../.github/context/components/common-components.context.md)
> **Last Updated**: 2026-05-06

## 🎯 Component Purpose

The CustomerInfo component displays **customer information header** with contact details and actions. It's a shared component used across booking flows.

## 📁 Folder Structure

```
src/common/components/CustomerInfo/
├── CONTEXT.md              # ← You are here
├── CustomerInfo.tsx        # Main component
├── CustomerInfo.css.ts     # Vanilla Extract styles
└── index.ts                # Barrel exports
```

## 🔗 Component Relationships

```
┌─────────────────────────────────────────────────────────────┐
│                    Layout / Page                             │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │                  CustomerInfo                         │  │
│  │  ┌────────────┐  ┌────────────┐  ┌────────────────┐  │  │
│  │  │ Customer   │  │  Contact   │  │   Actions      │  │  │
│  │  │  Name      │  │   Info     │  │   (Edit/etc)   │  │  │
│  │  └────────────┘  └────────────┘  └────────────────┘  │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              Main Content Area                        │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

## 📊 State Management

### Data Source

CustomerInfo typically reads from:
- Global store: `checkoutData`, `passengers`, cart state
- Props: Optional overrides from parent

### Global Store Keys Used

| Key | Read/Write | Purpose |
|-----|------------|---------|
| `checkoutData` | R | Customer info from checkout |
| `passengers` | R | Passenger list (primary contact) |
| `cartItems` | R | Cart for customer extraction |

## 🎨 Styling

- **CSS File**: `CustomerInfo.css.ts`
- **Design Tokens**: Import from `@nevioservicecenter/design-system/theme`

## 📥 Props Interface

```typescript
interface CustomerInfoProps {
  // Typically no props - reads from global store
  // Optional overrides:
  customerName?: string
  email?: string
  phone?: string
}
```

## 🧩 Used By

| Component | Module | Purpose |
|-----------|--------|---------|
| PrimeBooking | prime-booking | Main layout header |
| OrderConfirmation | prime-booking | Confirmation page |
| PaymentPage | prime-booking | Payment page header |

## 📝 Import Pattern

```typescript
// Import
import CustomerInfo from '@/common/components/CustomerInfo/CustomerInfo'

// Usage
<CustomerInfo />
```

## Changelog

| Date | Change | Author |
|------|--------|--------|
| 2026-05-06 | Initial component context | Context Manager |
