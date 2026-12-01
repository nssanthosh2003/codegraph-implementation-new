---
name: component-dev
description: 'React component development workflow for Next.js 14. Use when: creating new components, building features, structuring component folders, defining TypeScript interfaces, implementing component logic, or following project standards for UI development.'
argument-hint: 'Component name or feature to build'
---

# Component Development Methodology

## Purpose

Provides comprehensive patterns for building React components in Next.js 14 following project standards, TypeScript best practices, and coding conventions.

## Reference Documentation

- **Project Instructions**: See `.github/instructions/nextjs-coding-standards.instructions.md`
- **Codebase Patterns**: See `.github/instructions/codebase-patterns.instructions.md`
- **Context Files**: See `.github/context/` for component inventories

---

## File Organization

### Component Folder Structure

```
src/modules/[module]/components/[ComponentName]/
├── ComponentName.tsx        # Main component (JSX only)
├── ComponentName.css.ts     # Vanilla Extract styles
├── index.ts                 # Public exports
├── types.ts                 # TypeScript interfaces (if complex)
├── utilities.ts             # Helper functions (.ts NOT .tsx)
└── constants.ts             # Constants
```

**Note**: Component documentation goes in centralized context files at `.github/context/components/[module].context.md` - NOT in component folders.

### File Type Rules (STRICT)

| File Type | Extension | Content |
|-----------|-----------|---------|
| Components | `.tsx` | JSX/React components ONLY |
| Utilities | `.ts` | Functions, helpers, logic |
| Types | `.ts` | Interfaces, types |
| Styles | `.css.ts` | Vanilla Extract styles |
| Constants | `.ts` | Constants, enums |

**❌ NEVER put functions in .tsx files**  
**❌ NEVER exceed 300 lines per file**  
**❌ NEVER exceed 50 lines per function**

---

## Component Template

### Basic Component Structure

```typescript
// ComponentName.tsx
'use client' // Only if client-side interactivity needed

import { useState, useCallback } from 'react'
import * as styles from './ComponentName.css'
import { ComponentNameProps } from './types'

export function ComponentName({ 
  title,
  value,
  onChange,
  disabled = false 
}: ComponentNameProps) {
  // Local state
  const [isOpen, setIsOpen] = useState(false)

  // Event handlers
  const handleClick = useCallback(() => {
    if (!disabled) {
      setIsOpen(prev => !prev)
    }
  }, [disabled])

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>{title}</h2>
      
      <button 
        className={styles.button}
        onClick={handleClick}
        disabled={disabled}
        aria-expanded={isOpen}
      >
        Toggle
      </button>
      
      {isOpen && (
        <div className={styles.content}>
          {/* Content */}
        </div>
      )}
    </div>
  )
}
```

### Types File

```typescript
// types.ts
export interface ComponentNameProps {
  /** Display title */
  title: string
  /** Current value */
  value?: string
  /** Change handler */
  onChange?: (value: string) => void
  /** Disable interactions */
  disabled?: boolean
  /** Additional CSS class */
  className?: string
}

export interface InternalState {
  isOpen: boolean
  selectedIndex: number
}
```

### Index File

```typescript
// index.ts
export { ComponentName } from './ComponentName'
export type { ComponentNameProps } from './types'
```

---

## Naming Conventions

| Type | Convention | Example |
|------|------------|---------|
| Components | PascalCase | `FlightSearchForm` |
| Component Files | PascalCase.tsx | `FlightSearchForm.tsx` |
| Props Interfaces | PascalCase + Props | `FlightSearchFormProps` |
| Functions | camelCase | `handleSubmit`, `formatPrice` |
| Constants | SCREAMING_SNAKE | `MAX_PASSENGERS`, `API_TIMEOUT` |
| CSS Classes | camelCase | `container`, `submitButton` |
| Hooks | useCamelCase | `useFlightSearch` |
| Utilities | camelCase.ts | `flightUtils.ts` |

---

## State Management Patterns

### Local State (Component-Only)

```typescript
// For UI state that doesn't need to be shared
const [isLoading, setIsLoading] = useState(false)
const [error, setError] = useState<string | null>(null)
```

### Global State (Zustand)

```typescript
// For shared state across components
import { useGlobalStore } from '../../../globalStore'

export function Component() {
  const { searchParams, setSearchParams } = useGlobalStore()
  
  // Use directly - no prop drilling
  return (
    <div>
      <span>{searchParams.origin}</span>
    </div>
  )
}
```

### When to Use Which

| Scenario | State Type |
|----------|-----------|
| Form input values | Local |
| UI toggle (modal open) | Local |
| Search parameters | Global |
| Cart items | Global |
| User session | Global |
| Loading indicators | Local (usually) |

---

## Component Patterns

### Container + Presentation

```typescript
// Container: Handles logic, data fetching
// FlightSearchContainer.tsx
export function FlightSearchContainer() {
  const { data, isLoading } = useFlightSearch()
  
  if (isLoading) return <LoadingSpinner />
  
  return <FlightSearchPresentation data={data} />
}

// Presentation: Pure UI, receives props
// FlightSearchPresentation.tsx
export function FlightSearchPresentation({ data }: Props) {
  return (
    <div className={styles.container}>
      {data.map(flight => (
        <FlightCard key={flight.id} flight={flight} />
      ))}
    </div>
  )
}
```

### Compound Components

```typescript
// For related components that work together
// Card/index.ts
export { Card } from './Card'
export { CardHeader } from './CardHeader'
export { CardBody } from './CardBody'
export { CardFooter } from './CardFooter'

// Usage
<Card>
  <CardHeader title="Flight Details" />
  <CardBody>{content}</CardBody>
  <CardFooter actions={actions} />
</Card>
```

### Render Props / Children as Function

```typescript
interface DataLoaderProps<T> {
  url: string
  children: (data: T, isLoading: boolean) => React.ReactNode
}

export function DataLoader<T>({ url, children }: DataLoaderProps<T>) {
  const { data, isLoading } = useFetch<T>(url)
  return <>{children(data, isLoading)}</>
}

// Usage
<DataLoader url="/api/flights">
  {(flights, isLoading) => (
    isLoading ? <Spinner /> : <FlightList flights={flights} />
  )}
</DataLoader>
```

---

## Accessibility Requirements

### Mandatory Practices

```typescript
// 1. Labels for form inputs
<label htmlFor="email">Email</label>
<input id="email" type="email" aria-required="true" />

// 2. Button accessibility
<button 
  aria-label="Close modal"
  aria-pressed={isPressed}
>
  <CloseIcon />
</button>

// 3. Interactive elements
<div 
  role="button"
  tabIndex={0}
  onKeyDown={(e) => e.key === 'Enter' && handleClick()}
  onClick={handleClick}
  aria-expanded={isOpen}
>
  Toggle
</div>

// 4. Error announcements
<div role="alert" aria-live="assertive">
  {error && <span>{error}</span>}
</div>

// 5. Focus management
const inputRef = useRef<HTMLInputElement>(null)
useEffect(() => {
  inputRef.current?.focus()
}, [])
```

---

## Error Handling

```typescript
// Component with error boundary
export function DataComponent() {
  const [error, setError] = useState<Error | null>(null)

  if (error) {
    return (
      <div className={styles.errorContainer} role="alert">
        <p>Something went wrong: {error.message}</p>
        <button onClick={() => setError(null)}>Retry</button>
      </div>
    )
  }

  return <div>Content</div>
}

// API error handling
async function fetchData() {
  try {
    const response = await api.get('/endpoint')
    return response.data
  } catch (error) {
    console.error('API call failed:', error)
    throw new Error('Failed to fetch data')
  }
}
```

---

## Component Documentation (Centralized Context)

**⚠️ DO NOT create CONTEXT.md files in component folders.**

Component documentation is maintained in centralized context files at `.github/context/`.

### After Implementation - Handoff to Context Manager

When you complete a component implementation, handoff to the Context Manager agent:

```
"Update context for [ComponentName] I just created in [module]"
```

The Context Manager will:
1. Analyze your new component files
2. Prepare a context update for `.github/context/components/[module].context.md`
3. Present the update for your approval
4. Apply the update after approval

### What Gets Documented

The Context Manager will document:
- Component purpose and location
- File structure
- Props interface
- State management (local and global)
- Services used
- Dependencies
- Integration points for future modifications
- Testing checklist

---

## Checklist

Before completing component development:

- [ ] Component in `.tsx`, utilities in `.ts`
- [ ] File under 300 lines
- [ ] Functions under 50 lines
- [ ] TypeScript interfaces defined
- [ ] Vanilla Extract styles (no inline)
- [ ] Design tokens used
- [ ] Accessibility attributes added
- [ ] Error states handled
- [ ] Loading states handled
- [ ] Exported from index.ts
- [ ] **Handoff to Context Manager for documentation**
