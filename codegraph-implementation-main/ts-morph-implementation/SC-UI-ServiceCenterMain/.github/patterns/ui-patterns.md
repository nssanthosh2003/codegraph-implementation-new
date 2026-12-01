# UI Development Patterns

This document provides quick reference patterns for common UI development scenarios in SC-UI-ServiceCenterMain.

## Component Patterns

### Standard Component Structure

```
ComponentName/
├── ComponentName.tsx        # Main component (JSX)
├── ComponentName.css.ts     # Vanilla Extract styles
├── types.ts                 # TypeScript interfaces
├── utilities.ts             # Helper functions
├── constants.ts             # Constants
└── index.ts                 # Exports
```

**Note**: Component documentation is centralized in `.github/context/components/[module].context.md` - NOT in component folders.

### File Type Enforcement

| Content Type | File Extension | Example |
|--------------|----------------|---------|
| React Components | `.tsx` | `Button.tsx` |
| TypeScript Logic | `.ts` | `utilities.ts` |
| Styles | `.css.ts` | `Button.css.ts` |
| Types | `.ts` | `types.ts` |
| Constants | `.ts` | `constants.ts` |

---

## Styling Patterns

### Design Token Usage

```typescript
import { theme } from '@nevioservicecenter/design-system'

// ALWAYS use theme tokens
export const container = style({
  padding: theme.spacing.md,           // ✅ Correct
  backgroundColor: theme.colors.background.primary,
  borderRadius: theme.borderRadius.md
})

// NEVER hardcode values
export const badContainer = style({
  padding: '16px',                     // ❌ Wrong
  backgroundColor: '#ffffff',
  borderRadius: '8px'
})
```

### Recipe Pattern for Variants

```typescript
export const button = recipe({
  base: {
    padding: `${theme.spacing.sm} ${theme.spacing.md}`,
    borderRadius: theme.borderRadius.sm
  },
  variants: {
    variant: {
      primary: { backgroundColor: theme.colors.primary.main },
      secondary: { backgroundColor: theme.colors.secondary.main }
    },
    size: {
      small: { fontSize: theme.typography.small.fontSize },
      large: { fontSize: theme.typography.large.fontSize }
    }
  },
  defaultVariants: {
    variant: 'primary',
    size: 'medium'
  }
})
```

---

## State Management Patterns

### Local vs Global State

| Use Case | State Type | Implementation |
|----------|------------|----------------|
| Form inputs | Local | `useState` |
| UI toggles | Local | `useState` |
| Search params | Global | Zustand |
| Cart data | Global | Zustand |
| User session | Global | Zustand |

### Zustand Store Access

```typescript
// ✅ Direct access - no prop drilling
import { useGlobalStore } from '@/common/store/globalStore'

function Component() {
  const { data, setData } = useGlobalStore()
  return <div>{data}</div>
}
```

---

## Testing Patterns

### Component Test Structure

```typescript
describe('ComponentName', () => {
  describe('Rendering', () => {
    it('renders with default props', () => {})
    it('renders loading state', () => {})
    it('renders error state', () => {})
  })

  describe('User Interactions', () => {
    it('handles click events', () => {})
    it('handles form submission', () => {})
  })

  describe('Accessibility', () => {
    it('has correct ARIA attributes', () => {})
  })

  describe('Edge Cases', () => {
    it('handles undefined props', () => {})
  })
})
```

---

## Error Handling Patterns

### API Error Handling

```typescript
try {
  const data = await apiCall()
  return data
} catch (error) {
  console.error('API call failed:', error)
  throw new Error('Failed to fetch data')
}
```

### Component Error States

```typescript
if (error) {
  return (
    <div role="alert" className={styles.error}>
      <p>Something went wrong: {error.message}</p>
      <button onClick={retry}>Retry</button>
    </div>
  )
}
```

---

## Accessibility Patterns

### Form Inputs

```tsx
<label htmlFor="email">Email</label>
<input 
  id="email" 
  type="email" 
  aria-required="true"
  aria-describedby="email-error"
/>
{error && <span id="email-error" role="alert">{error}</span>}
```

### Interactive Elements

```tsx
<button 
  aria-label="Close dialog"
  aria-pressed={isPressed}
>
  <CloseIcon aria-hidden="true" />
</button>
```

---

## Import Order Pattern

```typescript
// 1. React/Next.js
import React from 'react'
import Image from 'next/image'

// 2. Third-party
import { motion } from 'framer-motion'

// 3. Absolute imports (domains, shared)
import { Component } from '@/domains/feature'
import { useGlobalStore } from '@/common/store/globalStore'

// 4. Relative imports
import * as styles from './Component.css'
import { ComponentProps } from './types'
```

---

## File Size Limits

| File Type | Max Lines | Action if Exceeded |
|-----------|-----------|-------------------|
| Component | 200 | Split into sub-components |
| Utility | 300 | Extract to separate files |
| Function | 50 | Decompose into smaller functions |
| Test file | 500 | Split by test category |

---

## Quick Reference: Naming Conventions

| Type | Convention | Example |
|------|------------|---------|
| Components | PascalCase | `FlightSearchForm` |
| Functions | camelCase | `handleSubmit` |
| Constants | SCREAMING_SNAKE | `MAX_PASSENGERS` |
| CSS Classes | camelCase | `submitButton` |
| Hooks | useCamelCase | `useFlightSearch` |
| Types | PascalCase | `FlightSearchProps` |
