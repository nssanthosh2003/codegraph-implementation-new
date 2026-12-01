---
applyTo: "**/*.test.tsx,**/*.test.ts"
description: "Jest + React Testing Library testing standards"
---

# Testing Standards

## Test File Location

Mirror source structure in `test/` directory:
```
src/modules/prime-booking/components/FlightCard/
test/modules/prime-booking/components/FlightCard.test.tsx
```

## Component Test Template

```typescript
import { render, screen, fireEvent } from '@testing-library/react'
import { ComponentName } from '@/path/to/ComponentName'

// Mock dependencies
jest.mock('@/common/store/globalStore', () => ({
  useGlobalStore: () => ({ data: mockData, setData: jest.fn() })
}))

describe('ComponentName', () => {
  const defaultProps = {
    title: 'Test Title',
    onClick: jest.fn()
  }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('renders correctly with default props', () => {
    render(<ComponentName {...defaultProps} />)
    expect(screen.getByText('Test Title')).toBeInTheDocument()
  })

  it('handles user interactions', () => {
    render(<ComponentName {...defaultProps} />)
    fireEvent.click(screen.getByRole('button'))
    expect(defaultProps.onClick).toHaveBeenCalledTimes(1)
  })

  it('displays loading state', () => {
    render(<ComponentName {...defaultProps} isLoading />)
    expect(screen.getByRole('progressbar')).toBeInTheDocument()
  })

  it('handles error state', () => {
    render(<ComponentName {...defaultProps} error="Error message" />)
    expect(screen.getByText('Error message')).toBeInTheDocument()
  })
})
```

## Hook Test Template

```typescript
import { renderHook, act } from '@testing-library/react'
import { useCustomHook } from '@/path/to/useCustomHook'

describe('useCustomHook', () => {
  it('initializes with default state', () => {
    const { result } = renderHook(() => useCustomHook())
    expect(result.current.value).toBe(0)
  })

  it('updates state on action', () => {
    const { result } = renderHook(() => useCustomHook())
    act(() => {
      result.current.increment()
    })
    expect(result.current.value).toBe(1)
  })
})
```

## Service Test Template

```typescript
import { serviceName } from '@/shared/services/serviceName'

global.fetch = jest.fn()

describe('serviceName', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('fetches data successfully', async () => {
    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ data: 'test' })
    })

    const result = await serviceName.getData()
    expect(result).toEqual({ data: 'test' })
  })

  it('handles errors gracefully', async () => {
    (fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'))
    await expect(serviceName.getData()).rejects.toThrow()
  })
})
```

## Common Mocks

```typescript
// Mock Next.js navigation
jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn(), back: jest.fn() }),
  usePathname: () => '/test-path'
}))

// Mock design system
jest.mock('@nevioservicecenter/design-system/theme', () => ({
  themeVars: {
    color: { primary1: '#000' },
    spacing: { md: '16px' }
  }
}))

// Mock Zustand store
jest.mock('@/common/store/globalStore', () => ({
  useGlobalStore: () => ({
    data: mockData,
    setData: jest.fn()
  })
}))
```

## Coverage Requirements

- **Components**: 80%+
- **Hooks**: 90%+
- **Services**: 85%+
- **Utilities**: 95%+

## What to Test

✅ Render with props variations
✅ User interactions (click, type, submit)
✅ Loading/error/empty states
✅ Conditional rendering
✅ Accessibility (ARIA, keyboard)
✅ Edge cases

## What NOT to Test

❌ Implementation details (internal state)
❌ Third-party library functionality
❌ CSS styles directly
❌ Snapshot tests for dynamic content
