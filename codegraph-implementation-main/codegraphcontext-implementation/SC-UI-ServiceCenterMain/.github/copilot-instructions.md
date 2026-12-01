# GitHub Copilot Instructions - SC-UI-ServiceCenterMain

## Project Overview
This is a production-grade Next.js 14+ application for NevioServiceCenter's flight booking system. Follow these coding standards and architectural patterns for consistent, maintainable code.

## 📋 Code Generation Process

### ✅ REQUIRED: Plan-First Approach
- **ALWAYS outline a brief plan** or step-by-step approach before generating any code
- **Present the plan to the user** and explicitly ask for their approval or modifications
- **Generate code ONLY after** the user has reviewed and approved the plan
- Include implementation steps, file structure, and architectural decisions in the plan

### ✅ REQUIRED: Context-First Development
Before ANY code generation, check the context files:

```
.github/context/
├── codebase-overview.context.md      # Architecture overview - START HERE
├── components/
│   ├── prime-booking.context.md      # Booking module patterns + ALL component details
│   ├── admin-console.context.md      # Admin module patterns + ALL component details
│   └── common-components.context.md  # Shared components + ALL details
├── services/
│   └── services.context.md           # API services with implementation details
└── stores/
    └── global-store.context.md       # Zustand store keys/actions
```

**❌ DO NOT create CONTEXT.md files in src/ folders**
**✅ Context is centralized in `.github/context/` only**

**Context Check Workflow:**
1. Read `codebase-overview.context.md` for architecture
2. Read relevant module context for existing patterns
3. Identify reusable components, hooks, services
4. Plan implementation using existing patterns
5. After implementation, **handoff to Context Manager** for documentation
6. Context Manager updates `.github/context/components/[module].context.md`
7. Developer approves context update before it's finalized

**If context is missing**: Search the codebase, gather information, then update centralized context files.

## 🎨 Styling Standards

### ✅ REQUIRED: Vanilla Extract CSS-in-JS
- **ALWAYS use vanilla-extract** for all styling needs
- **NO inline styles** - use design tokens and CSS classes
- **NO CSS modules or regular CSS files** for component styling
- Create `.css.ts` files alongside components

```typescript
// ✅ CORRECT: component.css.ts
import { style } from '@vanilla-extract/css'
import { theme } from '@nevioservicecenter/design-system'

export const container = style({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing.md,
  backgroundColor: theme.colors.background.primary
})

// ✅ CORRECT: component.tsx
import * as styles from './component.css'

export function Component() {
  return <div className={styles.container}>...</div>
}
```

```typescript
// ❌ WRONG: No inline styles
<div style={{ display: 'flex', gap: '16px' }}>...</div>

// ❌ WRONG: No className strings
<div className="flex gap-4">...</div>
```

### 🎨 Design Token Usage
- **ALWAYS use design tokens** from `@nevioservicecenter/design-system`
- **NO hardcoded values** (colors, spacing, typography, etc.)
- Import and use the theme object consistently

```typescript
// ✅ CORRECT: Using design tokens
import { theme } from '@nevioservicecenter/design-system'

export const button = style({
  padding: `${theme.spacing.sm} ${theme.spacing.md}`,
  backgroundColor: theme.colors.primary.main,
  color: theme.colors.primary.contrast,
  borderRadius: theme.borderRadius.md,
  fontSize: theme.typography.body.fontSize,
  fontWeight: theme.typography.body.fontWeight
})

// ❌ WRONG: Hardcoded values
export const button = style({
  padding: '8px 16px',
  backgroundColor: '#0066CC',
  borderRadius: '4px'
})
```

### 🎯 Conditional Styling
Use vanilla-extract's recipe API for variants and conditions:

```typescript
// ✅ CORRECT: Using recipes for variants
import { recipe } from '@vanilla-extract/recipes'

export const button = recipe({
  base: {
    padding: theme.spacing.sm,
    borderRadius: theme.borderRadius.md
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
  }
})

// Usage
<button className={button({ variant: 'primary', size: 'large' })}>
```

## 🏗️ Architecture Standards

### 📁 Domain-Based File Structure
```
src/
├── domains/
│   └── domain-name/                    # kebab-case domain folders
│       ├── components/ComponentName/   # PascalCase components
│       │   ├── ComponentName.tsx
│       │   ├── ComponentName.css.ts
│       │   └── index.ts
│       ├── hooks/useDomainName.ts      # camelCase with 'use' prefix
│       ├── services/domainService.ts   # camelCase with 'Service' suffix
│       ├── stores/domainStore.ts       # camelCase with 'Store' suffix
│       ├── utils/domainUtils.ts        # camelCase with 'Utils' suffix
│       ├── types/index.ts              # Domain-specific types
│       └── index.ts                    # Public API exports
├── components/                         # Shared components
├── hooks/                             # Shared hooks
├── contexts/
├── services/                          # Global services
└── types/                             # Global types
```

### 📁 Enhanced File Organization Standards

#### File Type Restrictions
- **Functions/Utilities**: MUST be in `.ts` files (not `.tsx`)
- **Components**: MUST be in `.tsx` files
- **Types/Interfaces**: Prefer `.ts` files unless component-specific
- **Constants**: MUST be in `.ts` files

```typescript
// ✅ CORRECT: utilities.ts
export function calculatePrice(basePrice: number, tax: number): number {
  return basePrice + (basePrice * tax)
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(amount)
}

// ✅ CORRECT: UserCard.tsx
import { calculatePrice, formatCurrency } from './utilities'

export function UserCard({ user }: UserCardProps) {
  return <div>Component JSX</div>
}

// ❌ WRONG: Functions in .tsx files
export function UserCard({ user }: UserCardProps) {
  // ❌ This function should be in a .ts file
  const calculatePrice = (basePrice: number) => { ... }
  
  return <div>Component JSX</div>
}
```

#### File Size Limits
- **Maximum 300 lines** per file (any file type)
- **Maximum 200 lines** for components (recommended for maintainability)
- **Maximum 50 lines** per function

#### Directory Structure for Utilities
```
src/
├── components/
│   └── ComponentName/
│       ├── ComponentName.tsx        # Component only
│       ├── ComponentName.css.ts     # Styles only  
│       ├── utilities.ts             # Helper functions
│       ├── constants.ts             # Constants
│       └── types.ts                 # Type definitions
├── utils/
│   ├── api.ts                       # API utilities
│   ├── validation.ts                # Validation functions
│   ├── formatting.ts                # Formatting functions
│   └── calculations.ts              # Business logic functions
```

### 🏛️ Domain Architecture Standards

#### Domain Organization
Each domain represents a distinct business area and follows this structure:

```typescript
// ✅ CORRECT: Domain structure example
// src/domains/flight-search/

// Components (PascalCase)
export { FlightSearchForm } from './components/FlightSearchForm'
export { FlightResults } from './components/FlightResults'

// Hooks (camelCase with 'use' prefix)
export { useFlightSearch } from './hooks/useFlightSearch.ts'
export { useFlightFilters } from './hooks/useFlightFilters.ts'

// Services (camelCase with 'Service' suffix)
export { flightService } from './services/flightService.ts'

// Stores (camelCase with 'Store' suffix)
export { useFlightStore } from './stores/flightStore.ts'

// Utils (camelCase with 'Utils' suffix)
export { flightUtils } from './utils/flightUtils.ts'

// Types
export type { FlightSearchParams, FlightResult } from './types'
```

#### Domain Boundaries
```typescript
// ✅ CORRECT: Import from domain public API
import { FlightSearchForm, useFlightSearch } from '@/domains/flight-search'

// ❌ WRONG: Direct internal imports
import { FlightSearchForm } from '@/domains/flight-search/components/FlightSearchForm'
```

#### File Naming Examples
```typescript
// ✅ CORRECT: Domain file naming
domains/
├── flight-search/                   # kebab-case
│   ├── hooks/useFlightSearch.ts     # use + PascalCase + .ts
│   ├── services/flightService.ts    # camelCase + Service + .ts
│   ├── stores/flightStore.ts        # camelCase + Store + .ts
│   └── utils/flightUtils.ts         # camelCase + Utils + .ts
├── user-profile/                    # kebab-case
│   ├── hooks/useUserProfile.ts      # use + PascalCase + .ts
│   ├── services/userService.ts      # camelCase + Service + .ts
│   └── utils/userUtils.ts           # camelCase + Utils + .ts
```

### 🔧 Component Standards

#### TypeScript Interface Definitions
```typescript
// ✅ CORRECT: Explicit interface definitions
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

#### State Management
- **Use Zustand** for global state (already configured)
- **Prefer direct global store access** over prop drilling
- Use React hooks for local component state

```typescript
// ✅ CORRECT: Direct global store access
import { useGlobalStore } from '../../../globalStore'

export function Component() {
  const { data, setData } = useGlobalStore()
  // Component logic
}

// ❌ AVOID: Excessive prop drilling
export function Parent() {
  const { data } = useGlobalStore()
  return <Child data={data} />
}
```

## 🚀 Next.js 14+ Standards

### App Router Usage
- Use App Router (not Pages Router)
- Implement proper route structure with `page.tsx`, `layout.tsx`
- Use Server Components by default, Client Components when needed

```typescript
// ✅ CORRECT: Server Component (default)
export default function Page() {
  return <div>Server rendered content</div>
}

// ✅ CORRECT: Client Component when needed
'use client'
import { useState } from 'react'

export default function InteractiveComponent() {
  const [state, setState] = useState()
  return <div>Interactive content</div>
}
```

### Performance Optimization
- Use `next/image` for all images
- Implement proper code splitting
- Use React.memo() for expensive components
- Implement proper loading states

```typescript
// ✅ CORRECT: Optimized image usage
import Image from 'next/image'

export function ImageComponent() {
  return (
    <Image
      src="/image.jpg"
      alt="Description"
      width={300}
      height={200}
      placeholder="blur"
    />
  )
}
```

## 🔒 Code Quality Standards

### Error Handling
```typescript
// ✅ CORRECT: Proper error handling
try {
  const data = await apiCall()
  return data
} catch (error) {
  console.error('API call failed:', error)
  throw new Error('Failed to fetch data')
}
```

### Accessibility (a11y)
- Always include proper ARIA labels
- Ensure keyboard navigation
- Use semantic HTML elements
- Test with screen readers

```typescript
// ✅ CORRECT: Accessible component
export function Button({ children, ...props }: ButtonProps) {
  return (
    <button
      className={styles.button}
      aria-label={typeof children === 'string' ? children : 'Button'}
      {...props}
    >
      {children}
    </button>
  )
}
```

### Unit Testing Standards
Write comprehensive unit tests with proper coverage:

#### Individual Components (React components, Vue components, etc.)
- **Render Testing**: Verify component renders without errors
- **Props Testing**: Test all prop variations and edge cases
- **Event Handling**: Test all user interactions (clicks, form submissions, etc.)
- **Conditional Rendering**: Test all conditional display logic
- **State Changes**: Test internal state updates and effects
- **Error Boundaries**: Test error states and fallback rendering
- **Accessibility**: Test ARIA attributes, keyboard navigation, screen reader support

```typescript
// ✅ CORRECT: Component unit test example
describe('Button Component', () => {
  it('should render with correct text', () => {
    render(<Button>Click me</Button>)
    expect(screen.getByRole('button', { name: 'Click me' })).toBeInTheDocument()
  })

  it('should handle click events', () => {
    const handleClick = jest.fn()
    render(<Button onClick={handleClick}>Click</Button>)
    fireEvent.click(screen.getByRole('button'))
    expect(handleClick).toHaveBeenCalledTimes(1)
  })

  it('should be disabled when prop is set', () => {
    render(<Button disabled>Disabled</Button>)
    expect(screen.getByRole('button')).toBeDisabled()
  })

  it('should support keyboard navigation', () => {
    render(<Button>Keyboard</Button>)
    const button = screen.getByRole('button')
    button.focus()
    expect(button).toHaveFocus()
  })
})
```

#### Utility Functions and Helper Methods
- **Input Validation**: Test with valid, invalid, and edge case inputs
- **Return Values**: Verify correct output for all scenarios
- **Error Handling**: Test error conditions and exception throwing
- **Pure Functions**: Test immutability and side-effect-free behavior
- **Edge Cases**: Test null, undefined, empty values, boundary conditions

```typescript
// ✅ CORRECT: Utility function unit test example
describe('formatCurrency', () => {
  it('should format positive numbers correctly', () => {
    expect(formatCurrency(123.45, 'USD')).toBe('$123.45')
  })

  it('should handle zero values', () => {
    expect(formatCurrency(0, 'USD')).toBe('$0.00')
  })

  it('should throw error for invalid currency', () => {
    expect(() => formatCurrency(100, 'INVALID')).toThrow('Invalid currency')
  })

  it('should handle large numbers', () => {
    expect(formatCurrency(1000000, 'USD')).toBe('$1,000,000.00')
  })
})
```

#### Custom Hooks (in React)
- **Hook Behavior**: Test hook return values and state changes
- **Dependencies**: Test hook updates when dependencies change
- **Effects**: Test useEffect cleanup and execution
- **Performance**: Test memoization and optimization
- **Error States**: Test error handling within hooks
- **Integration**: Test hook interaction with components

```typescript
// ✅ CORRECT: Custom hook unit test example
describe('useCounter', () => {
  it('should initialize with default value', () => {
    const { result } = renderHook(() => useCounter())
    expect(result.current.count).toBe(0)
  })

  it('should increment count', () => {
    const { result } = renderHook(() => useCounter())
    act(() => {
      result.current.increment()
    })
    expect(result.current.count).toBe(1)
  })

  it('should reset to initial value', () => {
    const { result } = renderHook(() => useCounter(5))
    act(() => {
      result.current.increment()
      result.current.reset()
    })
    expect(result.current.count).toBe(5)
  })
})
```

#### Services and API Interaction Functions
- **HTTP Methods**: Test GET, POST, PUT, DELETE operations
- **Request/Response**: Test request formatting and response parsing
- **Error Handling**: Test network errors, HTTP errors, timeout scenarios
- **Authentication**: Test auth headers and token handling
- **Retry Logic**: Test retry mechanisms and backoff strategies
- **Caching**: Test cache hit/miss scenarios
- **Mocking**: Mock external API calls for isolated testing

```typescript
// ✅ CORRECT: Service unit test example
describe('UserService', () => {
  it('should fetch user data successfully', async () => {
    const mockUser = { id: 1, name: 'John Doe' }
    mockApiClient.get.mockResolvedValue({ data: mockUser })
    
    const user = await UserService.getUser(1)
    expect(user).toEqual(mockUser)
    expect(mockApiClient.get).toHaveBeenCalledWith('/users/1')
  })

  it('should handle API errors gracefully', async () => {
    mockApiClient.get.mockRejectedValue(new Error('Network error'))
    
    await expect(UserService.getUser(1)).rejects.toThrow('Failed to fetch user')
  })

  it('should retry failed requests', async () => {
    mockApiClient.get
      .mockRejectedValueOnce(new Error('Timeout'))
      .mockResolvedValue({ data: { id: 1 } })
    
    const user = await UserService.getUser(1)
    expect(mockApiClient.get).toHaveBeenCalledTimes(2)
  })
})
```

#### Store Actions/Reducers (State Management)
- **State Mutations**: Test state updates for all actions
- **Action Creators**: Test action creation with various payloads
- **Async Actions**: Test thunks, sagas, and async state changes
- **Selectors**: Test state selection and computed values
- **Side Effects**: Test middleware and effect handlers
- **Performance**: Test state normalization and optimization
- **Integration**: Test store integration with components

```typescript
// ✅ CORRECT: Store unit test example
describe('UserStore', () => {
  it('should add user to state', () => {
    const user = { id: 1, name: 'John' }
    const action = addUser(user)
    const newState = userReducer(initialState, action)
    
    expect(newState.users).toContainEqual(user)
    expect(newState.users).toHaveLength(1)
  })

  it('should handle async user fetching', async () => {
    const store = createTestStore()
    mockApi.get.mockResolvedValue({ data: { id: 1, name: 'John' } })
    
    await store.dispatch(fetchUser(1))
    
    expect(store.getState().user.loading).toBe(false)
    expect(store.getState().user.data).toEqual({ id: 1, name: 'John' })
  })

  it('should select users by filter', () => {
    const state = {
      users: [
        { id: 1, name: 'John', active: true },
        { id: 2, name: 'Jane', active: false }
      ]
    }
    
    const activeUsers = selectActiveUsers(state)
    expect(activeUsers).toHaveLength(1)
    expect(activeUsers[0].name).toBe('John')
  })
})
```

### General Testing Requirements
- **Coverage**: Maintain >80% code coverage across all test categories
- **Isolation**: Each test should be independent and not rely on other tests
- **Mocking**: Properly mock external dependencies and side effects
- **Performance**: Test performance-critical code paths and optimizations
- **Documentation**: Include clear test descriptions and context
- **CI/CD**: Ensure all tests pass in continuous integration pipeline

```typescript
// ✅ CORRECT: Test setup and teardown
describe('Feature Tests', () => {
  beforeEach(() => {
    // Setup fresh state for each test
    jest.clearAllMocks()
    resetTestDatabase()
  })

  afterEach(() => {
    // Cleanup after each test
    cleanup()
    jest.resetAllMocks()
  })

  // Individual test cases...
})
```

## 📝 Code Style Guidelines

### Naming Conventions
- **Domains**: kebab-case (`flight-search`, `user-profile`)
- **Components**: PascalCase (`UserProfile`, `FlightCard`)
- **Component Files**: PascalCase (`UserProfile.tsx`, `FlightCard.tsx`)
- **Hooks**: camelCase with 'use' prefix (`useFlightSearch.ts`, `useUserProfile.ts`)
- **Services**: camelCase with 'Service' suffix (`flightService.ts`, `userService.ts`)
- **Stores**: camelCase with 'Store' suffix (`flightStore.ts`, `userStore.ts`)
- **Utils**: camelCase with 'Utils' suffix (`flightUtils.ts`, `validationUtils.ts`)
- **Variables/Functions**: camelCase (`getUserData`, `calculatePrice`)
- **Constants**: SCREAMING_SNAKE_CASE (`API_ENDPOINTS`, `DEFAULT_CONFIG`)
- **CSS classes**: camelCase (`primaryButton`, `flightCard`)

### Import Organization
```typescript
// ✅ CORRECT: Import order
// 1. React and Next.js
import React from 'react'
import Image from 'next/image'

// 2. Third-party libraries  
import { motion } from 'framer-motion'

// 3. Domain imports (absolute paths)
import { FlightSearchForm, useFlightSearch } from '@/domains/flight-search'
import { UserProfile, useUserProfile } from '@/domains/user-profile'

// 4. Shared/Global imports
import { useGlobalStore } from '@/stores/globalStore'
import { Button } from '@/components/common/Button'

// 5. Relative imports (same domain)
import * as styles from './Component.css'
import { ComponentProps } from './types'
```

### Function Components
- Use function declarations over arrow functions for components
- Destructure props in function signature
- Use TypeScript interfaces for prop types

```typescript
// ✅ CORRECT: Function component structure
interface UserCardProps {
  user: User
  onEdit?: (userId: string) => void
}

export function UserCard({ user, onEdit }: UserCardProps) {
  const handleEdit = () => {
    onEdit?.(user.id)
  }

  return (
    <div className={styles.card}>
      <h3 className={styles.name}>{user.name}</h3>
      {onEdit && (
        <button className={styles.editButton} onClick={handleEdit}>
          Edit
        </button>
      )}
    </div>
  )
}
```

## 🚫 Prohibited Practices

### ❌ NEVER DO:
- Inline styles (`style={{}}`)
- Hardcoded colors, spacing, or typography values
- CSS modules or regular CSS files for component styling
- Excessive prop drilling (use global store instead)
- Any CSS utility libraries (Tailwind, etc.) - use vanilla-extract
- `any` type without proper justification
- Console.log statements in production code
- Unused imports or variables
- **Functions/utilities in .tsx files**
- **Files exceeding 300 lines**
- **Business logic mixed with component rendering**

### ⚠️ AVOID:
- Deep nesting (>3 levels)
- Components with >200 lines
- Functions with >50 lines
- Complex conditional rendering in JSX
- Multiple concerns in a single component
- Putting utility functions inside component files

## 🔍 Code Review Checklist

Before submitting code, ensure:
- [ ] All styling uses vanilla-extract with design tokens
- [ ] No inline styles or hardcoded values
- [ ] TypeScript interfaces are properly defined
- [ ] Components follow single responsibility principle
- [ ] Proper error handling is implemented
- [ ] Accessibility requirements are met
- [ ] No console.logs or debugging code
- [ ] All imports are properly organized
- [ ] Code follows naming conventions
- [ ] Tests are included for new functionality
- [ ] **Functions are in .ts files, components in .tsx files**
- [ ] **No file exceeds 300 lines**
- [ ] **Business logic is separated from presentation logic**
- [ ] **Utility functions are properly organized in separate files**

## � **FILE SIZE LIMIT ENFORCEMENT**

**When a file approaches or exceeds 300 lines and user requests additional UI criteria:**

### ✅ **REQUIRED RESPONSE:**
1. **STOP and ANALYZE** - Check current file size before adding any code
2. **REFUSE to add** - Do not add code that would exceed the 300-line limit
3. **PROPOSE REFACTORING** - Suggest breaking the component into smaller pieces
4. **PROVIDE PLAN** - Outline specific refactoring approach

```typescript
// ❌ WRONG: Adding to existing large file
// Current file: ComponentName.tsx (280 lines)
// User: "Add new UI criteria for validation"
// Wrong Response: Adding 50+ more lines to the same file

// ✅ CORRECT: Refactor into multiple components
// 1. Extract validation logic to ValidationComponent.tsx (50 lines)
// 2. Extract form sections to FormSectionA.tsx, FormSectionB.tsx
// 3. Keep main component as coordinator (under 100 lines)
// 4. Move utilities to utils/componentUtils.ts
```

### 📋 **REFACTORING STRATEGY:**
1. **Component Decomposition**: Break large components into smaller, focused ones
2. **Extract Utilities**: Move helper functions to utils folders
3. **Create Sub-components**: Split UI sections into separate components
4. **Use Composition**: Combine small components in a main coordinator
5. **Move Logic**: Extract business logic to services or hooks

### 🔄 **EXAMPLE REFACTOR:**
```
// BEFORE: One large file (350+ lines)
src/components/FlightBooking/FlightBooking.tsx (350 lines) ❌

// AFTER: Multiple focused files (each <300 lines)
src/components/FlightBooking/
├── FlightBooking.tsx (80 lines) ✅ - Main coordinator
├── PassengerForm.tsx (120 lines) ✅ - Passenger input
├── FlightSelection.tsx (150 lines) ✅ - Flight options
├── PriceBreakdown.tsx (90 lines) ✅ - Price display
├── utils/
│   ├── bookingUtils.ts (50 lines) ✅
│   └── validationUtils.ts (40 lines) ✅
└── models/
    └── booking.ts (30 lines) ✅
```

## 🤝 **EXISTING CODE LIMIT VIOLATIONS - USER CONSENT WORKFLOW**

**When encountering existing files/functions that already exceed limits:**

### 📏 **DETECTION & NOTIFICATION:**
```typescript
// When working with existing code that violates limits:

// SCENARIO 1: File exceeds 300 lines
// Current: UserProfile.tsx (420 lines)
// REQUIRED MESSAGE: 
"⚠️ LIMIT VIOLATION DETECTED:
Current file 'UserProfile.tsx' has 420 lines (exceeds 300-line limit).

REFACTOR REQUIRED to maintain strict compliance.

OPTIONS:
✅ YES: Refactor into smaller components (recommended)
❌ NO: Proceed with current structure (not recommended)

Do you accept refactoring this file?"

// SCENARIO 2: Function exceeds 50 lines  
// Current: calculateComplexPricing() (75 lines)
// REQUIRED MESSAGE:
"⚠️ FUNCTION LIMIT VIOLATION:
Function 'calculateComplexPricing' has 75 lines (exceeds 50-line limit).

REFACTOR REQUIRED for strict compliance.

OPTIONS: 
✅ YES: Break function into smaller functions (recommended)
❌ NO: Keep existing function structure (not recommended)

Do you accept refactoring this function?"
```

### 🔄 **USER RESPONSE HANDLING:**

#### ✅ **IF USER ACCEPTS (YES):**
```typescript
// IMMEDIATE ACTION:
1. Create refactoring plan
2. Break down the file/function following strict mode rules
3. Ensure each new file <300 lines, each function <50 lines
4. Maintain all existing functionality
5. Generate tests for refactored components
6. Present the refactored structure to user

// EXAMPLE RESPONSE:
"✅ Refactoring accepted. Creating plan:

ORIGINAL: UserProfile.tsx (420 lines)
REFACTORED TO:
├── UserProfile.tsx (80 lines) - Main component
├── PersonalInfo.tsx (120 lines) - Personal details
├── ContactInfo.tsx (100 lines) - Contact details  
├── PreferencesPanel.tsx (90 lines) - User preferences
└── utils/userUtils.ts (50 lines) - Helper functions

Implementing refactor now..."
```

#### ❌ **IF USER DECLINES (NO):**
```typescript
// REQUIRED ACTION:
1. Proceed with existing structure (maintain as-is)
2. Add warning comments about limit violations
3. Do NOT enforce strict mode on this specific file/function
4. Continue with user's requested changes
5. Document the exception in code comments

// EXAMPLE RESPONSE:
"❌ Refactoring declined. Proceeding with existing structure.

⚠️ NOTE: File will remain above 300-line limit (current: 420 lines)
Adding requested changes to existing file structure.

// Adding warning comment to file:
/* 
 * WARNING: This file exceeds 300-line limit (420 lines)
 * Refactoring was declined by user on [DATE]
 * Consider future refactoring for maintainability
 */
```

### 📋 **MANDATORY WORKFLOW:**
1. **ALWAYS detect** file/function size violations before making changes
2. **ALWAYS ask user** for consent before refactoring existing code
3. **RESPECT user choice** - don't force refactoring if declined
4. **DOCUMENT exceptions** when limits are exceeded with user consent
5. **MAINTAIN functionality** regardless of refactor decision

## 🧪 Unit Testing Standards

### ✅ REQUIRED: Testing Framework Setup
- **ALWAYS use Jest + React Testing Library** for testing
- **Mirror src/ folder structure** in test/ directory
- **Minimum 80% code coverage** for all components
- **Test user interactions, not implementation details**

### 🎯 Testing Prompts - How Users Request Tests

When users want to create tests, they should use these specific prompts:

```
// ✅ COMPONENT TESTING PROMPTS
"Create unit test for FlightSearchForm component"
"Generate test case for CustomerInfo component" 
"Write tests for Header component with all props"

// ✅ STORE/STATE TESTING PROMPTS  
"Create unit test for servicesStore Zustand store"
"Generate test case for flightSearchStore actions"
"Write tests for globalStore state management"

// ✅ HOOK TESTING PROMPTS
"Create unit test for useFlightSearch hook"
"Generate test case for useGuestDetails hook"
"Write tests for useMobile hook"

// ✅ SERVICE/API TESTING PROMPTS
"Create unit test for flightSearch service"
"Generate test case for booking API service"
"Write tests for payment service methods"

// ✅ UTILITY FUNCTION TESTING PROMPTS
"Create unit test for currency formatting utils"
"Generate test case for validation utilities"
"Write tests for date helper functions"

// ✅ INTEGRATION TESTING PROMPTS
"Create integration test for booking flow"
"Generate test case for service selection process"
"Write tests for payment completion flow"
```

### 📁 Test Folder Structure (Mirrors src/)

```
test/
├── __mocks__/                           # Global mocks
│   ├── @nevioservicecenter/
│   │   └── design-system.ts
│   ├── next/
│   │   ├── image.tsx
│   │   ├── navigation.ts
│   │   └── router.ts
│   └── zustand/
│       └── index.ts
├── __fixtures__/                        # Test data
│   ├── api-responses/
│   │   ├── flight-search.json
│   │   ├── booking-response.json
│   │   └── services-response.json
│   ├── mock-data/
│   │   ├── passengers.ts
│   │   ├── flights.ts
│   │   └── services.ts
│   └── sample-objects/
│       ├── user-objects.ts
│       └── booking-objects.ts
├── __utils__/                          # Test utilities
│   ├── test-utils.tsx                  # Custom render with providers
│   ├── mock-helpers.ts                 # Mock creation utilities  
│   ├── assertion-helpers.ts            # Custom Jest matchers
│   └── setup-helpers.ts                # Test setup functions
├── components/                         # Mirror src/components
│   ├── admin-panel/
│   │   ├── AdminPanel.test.tsx
│   │   ├── Breadcrumbs.test.tsx
│   │   └── Sidebar.test.tsx
│   ├── collapsible-card/
│   │   └── collapsible-card.test.tsx
│   ├── common/
│   │   ├── custom-icons.test.tsx
│   │   ├── CabinDetails/
│   │   │   └── CabinDetails.test.tsx
│   │   └── PriceBreakdown/
│   │       └── PriceBreakdown.test.tsx
│   ├── CustomerInfo/
│   │   └── CustomerInfo.test.tsx
│   ├── Header/
│   │   └── Header.test.tsx
│   ├── NotificationBanner/
│   │   └── NotificationBanner.test.tsx
│   └── ui/
│       ├── Button.test.tsx
│       └── Input.test.tsx
├── domains/                            # Mirror src/domains
│   ├── flight-search/
│   │   ├── components/
│   │   │   ├── FlightSearchForm.test.tsx
│   │   │   └── FlightResults.test.tsx
│   │   ├── stores/
│   │   │   └── flightSearchStore.test.ts
│   │   ├── services/
│   │   │   └── flightSearchService.test.ts
│   │   └── utils/
│   │       └── flightUtils.test.ts
│   ├── flight-result/
│   ├── guest-details/
│   │   ├── components/
│   │   │   └── GuestDetailsForm.test.tsx
│   │   └── hooks/
│   │       └── useGuestDetails.test.ts
│   ├── seats-and-services/
│   │   ├── components/
│   │   │   ├── SeatMap.test.tsx
│   │   │   └── ServiceSelection.test.tsx
│   │   ├── stores/
│   │   │   ├── servicesStore.test.ts
│   │   │   └── seatmapsStore.test.ts
│   │   └── services/
│   │       └── addSeatsAndServices.test.ts
│   └── payment/
│       ├── components/
│       │   └── PaymentForm.test.tsx
│       └── services/
│           └── paymentService.test.ts
├── hooks/                              # Mirror src/hooks  
│   ├── use-guest-details-props.test.tsx
│   ├── use-mobile.test.tsx
│   └── use-search-panel-data.test.tsx
├── lib/                               # Mirror src/lib
│   ├── apollo-client.test.ts
│   ├── auth.test.ts
│   └── utils.test.ts
├── services/                          # Mirror src/services
│   ├── flightSearch/
│   │   └── flightSearchService.test.ts
│   ├── booking/
│   │   └── bookingService.test.ts
│   └── payment/
│       └── paymentService.test.ts
└── integration/                       # E2E Integration tests
    ├── booking-flow.test.tsx
    ├── service-selection.test.tsx
    └── payment-process.test.tsx
```

### 🧪 Test File Templates & Standards

#### Component Test Template
```typescript
// ✅ CORRECT: Component test structure
import { render, screen, fireEvent } from '@testing-library/react'
import { ComponentName } from './ComponentName'
import { TestWrapper } from '../../__utils__/test-utils'

describe('ComponentName', () => {
  const defaultProps = {
    // Define required props
  }

  it('renders correctly with default props', () => {
    render(
      <TestWrapper>
        <ComponentName {...defaultProps} />
      </TestWrapper>
    )
    
    expect(screen.getByRole('...')).toBeInTheDocument()
  })

  it('handles user interactions correctly', () => {
    const onClickMock = jest.fn()
    
    render(
      <TestWrapper>
        <ComponentName {...defaultProps} onClick={onClickMock} />
      </TestWrapper>
    )
    
    fireEvent.click(screen.getByRole('button'))
    expect(onClickMock).toHaveBeenCalledTimes(1)
  })

  it('displays correct content based on props', () => {
    render(
      <TestWrapper>
        <ComponentName {...defaultProps} title="Test Title" />
      </TestWrapper>
    )
    
    expect(screen.getByText('Test Title')).toBeInTheDocument()
  })
})
```

#### Store Test Template
```typescript
// ✅ CORRECT: Zustand store test structure
import { renderHook, act } from '@testing-library/react'
import { useStoreName } from './storeName'

describe('useStoreName', () => {
  beforeEach(() => {
    // Reset store state
    useStoreName.getState().reset?.()
  })

  it('initializes with correct default state', () => {
    const { result } = renderHook(() => useStoreName())
    
    expect(result.current.someValue).toBe(expectedDefault)
  })

  it('updates state correctly on action', () => {
    const { result } = renderHook(() => useStoreName())
    
    act(() => {
      result.current.setSomeValue('new value')
    })
    
    expect(result.current.someValue).toBe('new value')
  })
})
```

#### Service Test Template
```typescript
// ✅ CORRECT: Service/API test structure
import { serviceName } from './serviceName'
import { mockApiResponse } from '../../__fixtures__/api-responses'

// Mock fetch or axios
global.fetch = jest.fn()

describe('serviceName', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('fetches data successfully', async () => {
    const mockFetch = fetch as jest.MockedFunction<typeof fetch>
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockApiResponse
    } as Response)

    const result = await serviceName.getData()
    
    expect(result).toEqual(mockApiResponse)
    expect(fetch).toHaveBeenCalledWith(expectedUrl)
  })

  it('handles errors gracefully', async () => {
    const mockFetch = fetch as jest.MockedFunction<typeof fetch>
    mockFetch.mockRejectedValueOnce(new Error('Network error'))

    await expect(serviceName.getData()).rejects.toThrow('Network error')
  })
})
```

### 🎯 Test Execution Commands

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage

# Run specific test file
npm test ComponentName.test.tsx

# Run tests for specific domain
npm test -- --testPathPattern=domains/flight-search

# Run integration tests only  
npm test -- --testPathPattern=integration
```

### 📊 Coverage Requirements (STRICT MINIMUMS)
- **Components**: 90% coverage + MINIMUM 50 test cases (render, interactions, edge cases, accessibility)
- **Stores**: 95% coverage + MINIMUM 100 test cases (all actions and state changes)
- **Services**: 85% coverage + MINIMUM 50 test cases (success/error scenarios, retries, timeouts)
- **Hooks**: 90% coverage + MINIMUM 100 test cases (all return values and effects)
- **Utils**: 95% coverage + MINIMUM 100 test cases (all functions and edge cases)
- **Models**: Type validation and edge case tests
- **Integration**: End-to-end workflow testing with comprehensive scenarios

### 🎪 Mock Strategies

#### External Dependencies
```typescript
// ✅ CORRECT: Mock external libraries
jest.mock('@nevioservicecenter/design-system', () => ({
  theme: {
    colors: { primary: { main: '#0066CC' } },
    spacing: { md: '16px' }
  }
}))

jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
    back: jest.fn()
  })
}))
```

#### API Calls
```typescript
// ✅ CORRECT: Mock API services
jest.mock('../../services/api', () => ({
  flightSearchService: {
    searchFlights: jest.fn().mockResolvedValue(mockFlightData)
  }
}))
```

### 🚫 Testing Anti-Patterns

#### ❌ NEVER DO (STRICT MODE VIOLATIONS):
- Test implementation details (internal state, private methods)
- Mock everything (over-mocking makes tests brittle)
- Write tests that depend on other tests
- Test third-party library functionality
- Use `any` types in test files
- Skip error scenarios and edge cases
- **Create test files with fewer than 50 test cases (unless insufficient functions)**
- **Skip asking user about test generation when functions are modified**
- **Place test files in incorrect directory structure (must mirror source)**
- **Stop at minimum 50 tests if more coverage is needed**

#### ⚠️ AVOID:
- Testing CSS styles directly
- Snapshot testing for dynamic content
- Complex test setup that obscures test intent
- Testing multiple components in one test file
- Mocking React Testing Library utilities

### 🔍 Test Review Checklist (STRICT COMPLIANCE)

Before submitting tests, ensure:
- [ ] Test file mirrors source file location in test/ directory
- [ ] **MINIMUM 50 test cases per file** (unless insufficient functions)
- [ ] All user interactions are tested
- [ ] Error scenarios are covered
- [ ] Accessibility testing is included
- [ ] No implementation details are tested
- [ ] Mocks are properly configured and cleaned up
- [ ] Tests have descriptive names
- [ ] Coverage thresholds are met
- [ ] **All edge cases and boundary conditions covered**
- [ ] **User was asked about test generation when functions were modified**
- [ ] **Test structure exactly mirrors source structure**

## �📚 Additional Resources

- [Vanilla Extract Documentation](https://vanilla-extract.style/)
- [Next.js 14 Documentation](https://nextjs.org/docs)
- [Design System Documentation](./docs/design-system.md)
- [Zustand Documentation](https://github.com/pmndrs/zustand)
- [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/)
- [Jest Documentation](https://jestjs.io/docs/getting-started)

---

**Remember**: These standards ensure code consistency, maintainability, and scalability across the entire application. Always prefer explicit, readable code over clever shortcuts.