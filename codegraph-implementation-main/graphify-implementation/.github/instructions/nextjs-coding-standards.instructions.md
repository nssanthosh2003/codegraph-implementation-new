---
applyTo: "**/*.tsx,**/*.ts"
description: "Next.js TypeScript coding standards for components, hooks, services"
---

# TypeScript Coding Standards

## Component Structure

```typescript
// ✅ CORRECT: Function component with interface
interface ButtonProps {
  variant?: 'primary' | 'secondary'
  size?: 'small' | 'medium' | 'large'
  disabled?: boolean
  onClick?: () => void
  children: React.ReactNode
}

export function Button({ variant = 'primary', size = 'medium', ...props }: ButtonProps) {
  return <button className={buttonStyles({ variant, size })} {...props} />
}
```

## File Organization

- **Components**: `.tsx` files — React components only
- **Utilities/Functions**: `.ts` files — NO JSX
- **Types**: `.ts` files or inline in component
- **Maximum**: 300 lines per file, 50 lines per function

```
ComponentName/
├── ComponentName.tsx    # Component (JSX)
├── ComponentName.css.ts # Styles
├── utilities.ts         # Helper functions
├── types.ts            # TypeScript interfaces
└── index.ts            # Exports
```

## State Management (Zustand)

```typescript
// ✅ Direct store access
import { useGlobalStore } from '@/common/store/globalStore'

export function Component() {
  const { data, setData } = useGlobalStore()
  return <div>{data}</div>
}

// ❌ Avoid prop drilling
```

## Import Order

```typescript
// 1. React/Next
import React from 'react'
import Image from 'next/image'

// 2. Third-party
import { motion } from 'framer-motion'

// 3. Absolute imports (@/)
import { useGlobalStore } from '@/common/store/globalStore'
import { Button } from '@/common/components/ui'

// 4. Relative imports
import * as styles from './Component.css'
import { ComponentProps } from './types'
```

## Naming Conventions

| Type | Convention | Example |
|------|------------|---------|
| Component | PascalCase | `FlightCard.tsx` |
| Hook | use + PascalCase | `useFlightSearch.ts` |
| Service | camelCase + Service | `flightService.ts` |
| Store | camelCase + Store | `flightStore.ts` |
| Utility | camelCase + Utils | `flightUtils.ts` |
| Constant | SCREAMING_SNAKE | `API_ENDPOINTS` |

## Error Handling

```typescript
try {
  const data = await apiCall()
  return data
} catch (error) {
  console.error('API call failed:', error)
  throw new Error('Failed to fetch data')
}
```

## Accessibility

```typescript
// ✅ Include proper ARIA
<button
  className={styles.button}
  aria-label={typeof children === 'string' ? children : 'Button'}
  {...props}
>
  {children}
</button>
```

## Prohibited

- ❌ `any` type without justification
- ❌ Console.log in production code
- ❌ Unused imports/variables
- ❌ Functions in `.tsx` files (move to `.ts`)
- ❌ Files > 300 lines
