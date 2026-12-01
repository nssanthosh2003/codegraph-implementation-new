---
name: testing
description: 'Jest and React Testing Library methodology for Next.js applications. Use when: writing unit tests, integration tests, achieving code coverage, mocking dependencies, testing components, hooks, services, stores, or creating test suites with >90% coverage.'
argument-hint: 'File or component to test, or coverage target percentage'
---

# Testing Methodology

## Purpose

Provides comprehensive patterns for testing Next.js applications using Jest and React Testing Library, with focus on achieving >90% code coverage through systematic test generation.

## Reference Documentation

- **Project Instructions**: See `.github/instructions/testing-standards.instructions.md`
- [React Testing Library Docs](https://testing-library.com/docs/react-testing-library/intro/)
- [Jest Documentation](https://jestjs.io/docs/getting-started)

---

## Test Structure

```
test/
├── __mocks__/                    # Global mocks
│   ├── @nevioservicecenter/
│   │   └── design-system.js
│   ├── next/
│   │   ├── image.tsx
│   │   ├── navigation.ts
│   │   └── router.ts
│   └── zustand/
│       └── index.ts
├── __fixtures__/                 # Test data
│   ├── api-responses/
│   │   ├── flight-search.json
│   │   └── booking-response.json
│   └── mock-data/
│       ├── passengers.ts
│       ├── flights.ts
│       └── services.ts
├── __utils__/                    # Test utilities
│   ├── test-utils.tsx            # Custom render with providers
│   └── mock-helpers.ts           # Mock creation utilities
├── common/
│   └── components/               # Mirror src/common/components
├── modules/
│   ├── prime-booking/
│   │   └── components/           # Mirror src/modules structure
│   └── admin-console/
├── shared/
│   └── services/                 # Service tests
└── hooks/                        # Hook tests
```

---

## Coverage Targets

| Metric | Target | Critical Path |
|--------|--------|---------------|
| Statements | >90% | 100% |
| Branches | >90% | 100% |
| Functions | >90% | 100% |
| Lines | >90% | 100% |

**Critical Paths (Must be 100%):**
- Error handling paths
- Input validation logic
- User interaction flows
- State management actions

---

## Test File Templates

### Component Test Template

```typescript
// test/modules/[module]/components/[Name]/[Name].test.tsx
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ComponentName } from '@/modules/[module]/components/[Name]'
import { TestWrapper } from '../../../../__utils__/test-utils'

describe('ComponentName', () => {
  const defaultProps = {
    title: 'Test Title',
    onSubmit: jest.fn()
  }

  const renderComponent = (props = {}) => {
    return render(
      <TestWrapper>
        <ComponentName {...defaultProps} {...props} />
      </TestWrapper>
    )
  }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  // === RENDERING TESTS ===
  describe('Rendering', () => {
    it('renders correctly with default props', () => {
      renderComponent()
      expect(screen.getByText('Test Title')).toBeInTheDocument()
    })

    it('renders all variant states', () => {
      const { rerender } = renderComponent({ variant: 'primary' })
      expect(screen.getByRole('button')).toHaveClass('primary')
      
      rerender(
        <TestWrapper>
          <ComponentName {...defaultProps} variant="secondary" />
        </TestWrapper>
      )
      expect(screen.getByRole('button')).toHaveClass('secondary')
    })

    it('renders loading state', () => {
      renderComponent({ isLoading: true })
      expect(screen.getByRole('progressbar')).toBeInTheDocument()
    })

    it('renders error state', () => {
      renderComponent({ error: 'Error message' })
      expect(screen.getByText('Error message')).toBeInTheDocument()
    })

    it('renders empty state', () => {
      renderComponent({ items: [] })
      expect(screen.getByText('No items found')).toBeInTheDocument()
    })
  })

  // === INTERACTION TESTS ===
  describe('User Interactions', () => {
    it('handles click events', async () => {
      const user = userEvent.setup()
      const handleClick = jest.fn()
      renderComponent({ onClick: handleClick })

      await user.click(screen.getByRole('button'))
      expect(handleClick).toHaveBeenCalledTimes(1)
    })

    it('handles form submission', async () => {
      const user = userEvent.setup()
      const handleSubmit = jest.fn()
      renderComponent({ onSubmit: handleSubmit })

      await user.type(screen.getByLabelText('Email'), 'test@example.com')
      await user.click(screen.getByRole('button', { name: 'Submit' }))

      expect(handleSubmit).toHaveBeenCalledWith(
        expect.objectContaining({ email: 'test@example.com' })
      )
    })

    it('handles keyboard navigation', async () => {
      const user = userEvent.setup()
      renderComponent()

      await user.tab()
      expect(screen.getByRole('button')).toHaveFocus()
      
      await user.keyboard('{Enter}')
      expect(defaultProps.onSubmit).toHaveBeenCalled()
    })
  })

  // === ACCESSIBILITY TESTS ===
  describe('Accessibility', () => {
    it('has correct ARIA attributes', () => {
      renderComponent({ isOpen: true })
      expect(screen.getByRole('dialog')).toHaveAttribute('aria-modal', 'true')
    })

    it('has accessible labels', () => {
      renderComponent()
      expect(screen.getByLabelText('Email address')).toBeInTheDocument()
    })

    it('announces errors to screen readers', () => {
      renderComponent({ error: 'Invalid input' })
      expect(screen.getByRole('alert')).toHaveTextContent('Invalid input')
    })
  })

  // === EDGE CASES ===
  describe('Edge Cases', () => {
    it('handles undefined props gracefully', () => {
      renderComponent({ value: undefined })
      expect(screen.getByRole('textbox')).toHaveValue('')
    })

    it('handles empty string props', () => {
      renderComponent({ title: '' })
      expect(screen.queryByRole('heading')).not.toBeInTheDocument()
    })

    it('handles disabled state', () => {
      renderComponent({ disabled: true })
      expect(screen.getByRole('button')).toBeDisabled()
    })
  })
})
```

### Hook Test Template

```typescript
// test/hooks/useFlightSearch.test.ts
import { renderHook, act, waitFor } from '@testing-library/react'
import { useFlightSearch } from '@/hooks/useFlightSearch'
import { flightService } from '@/services/flightService'

jest.mock('@/services/flightService')
const mockFlightService = flightService as jest.Mocked<typeof flightService>

describe('useFlightSearch', () => {
  const mockResults = [
    { id: '1', origin: 'JFK', destination: 'LAX', price: 299 }
  ]

  beforeEach(() => {
    jest.clearAllMocks()
    mockFlightService.search.mockResolvedValue(mockResults)
  })

  it('returns initial state', () => {
    const { result } = renderHook(() => useFlightSearch())
    
    expect(result.current.results).toEqual([])
    expect(result.current.isLoading).toBe(false)
    expect(result.current.error).toBeNull()
  })

  it('fetches flights successfully', async () => {
    const { result } = renderHook(() => useFlightSearch())
    
    act(() => {
      result.current.search({ origin: 'JFK', destination: 'LAX' })
    })
    
    expect(result.current.isLoading).toBe(true)
    
    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })
    
    expect(result.current.results).toEqual(mockResults)
    expect(result.current.error).toBeNull()
  })

  it('handles search errors', async () => {
    mockFlightService.search.mockRejectedValue(new Error('Network error'))
    
    const { result } = renderHook(() => useFlightSearch())
    
    act(() => {
      result.current.search({ origin: 'JFK', destination: 'LAX' })
    })
    
    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })
    
    expect(result.current.error).toBe('Network error')
    expect(result.current.results).toEqual([])
  })

  it('clears previous results on new search', async () => {
    const { result } = renderHook(() => useFlightSearch())
    
    // First search
    act(() => {
      result.current.search({ origin: 'JFK', destination: 'LAX' })
    })
    
    await waitFor(() => {
      expect(result.current.results).toHaveLength(1)
    })
    
    // Second search
    mockFlightService.search.mockResolvedValue([])
    
    act(() => {
      result.current.search({ origin: 'SFO', destination: 'ORD' })
    })
    
    await waitFor(() => {
      expect(result.current.results).toEqual([])
    })
  })
})
```

### Store Test Template

```typescript
// test/stores/searchStore.test.ts
import { renderHook, act } from '@testing-library/react'
import { useGlobalStore } from '@/common/store/globalStore'

describe('Search Store', () => {
  beforeEach(() => {
    // Reset store to initial state
    act(() => {
      useGlobalStore.getState().resetSearch()
    })
  })

  describe('State Management', () => {
    it('has correct initial state', () => {
      const { result } = renderHook(() => useGlobalStore())
      
      expect(result.current.origin).toBe('')
      expect(result.current.destination).toBe('')
      expect(result.current.passengers).toBe(1)
    })

    it('sets origin correctly', () => {
      const { result } = renderHook(() => useGlobalStore())
      
      act(() => {
        result.current.setOrigin('JFK')
      })
      
      expect(result.current.origin).toBe('JFK')
    })

    it('sets multiple values correctly', () => {
      const { result } = renderHook(() => useGlobalStore())
      
      act(() => {
        result.current.setOrigin('JFK')
        result.current.setDestination('LAX')
        result.current.setPassengers(2)
      })
      
      expect(result.current.origin).toBe('JFK')
      expect(result.current.destination).toBe('LAX')
      expect(result.current.passengers).toBe(2)
    })
  })

  describe('Reset Functionality', () => {
    it('resets all search state', () => {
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
})
```

### Service Test Template

```typescript
// test/services/flightService.test.ts
import { flightService } from '@/services/flightService'

// Mock fetch
global.fetch = jest.fn()
const mockFetch = fetch as jest.MockedFunction<typeof fetch>

describe('FlightService', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('search', () => {
    const mockSearchParams = {
      origin: 'JFK',
      destination: 'LAX',
      departureDate: '2024-03-15'
    }

    const mockResponse = {
      flights: [{ id: '1', price: 299 }]
    }

    it('fetches flights successfully', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse
      } as Response)

      const result = await flightService.search(mockSearchParams)

      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/flight-search'),
        expect.objectContaining({
          method: 'POST',
          headers: { 'Content-Type': 'application/json' }
        })
      )
      expect(result).toEqual(mockResponse.flights)
    })

    it('throws error on API failure', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error'
      } as Response)

      await expect(flightService.search(mockSearchParams))
        .rejects.toThrow('Failed to fetch flights')
    })

    it('handles network errors', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Network error'))

      await expect(flightService.search(mockSearchParams))
        .rejects.toThrow('Network error')
    })
  })
})
```

---

## Test Utilities

### Custom Render with Providers

```typescript
// test/__utils__/test-utils.tsx
import { ReactElement, ReactNode } from 'react'
import { render, RenderOptions } from '@testing-library/react'

interface TestWrapperProps {
  children: ReactNode
}

export function TestWrapper({ children }: TestWrapperProps) {
  return (
    // Add your providers here
    <>{children}</>
  )
}

export function renderWithProviders(
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>
) {
  return render(ui, { wrapper: TestWrapper, ...options })
}

export * from '@testing-library/react'
export { renderWithProviders as render }
```

---

## Mocking Patterns

### Mock External Libraries

```typescript
// test/__mocks__/@nevioservicecenter/design-system.js
module.exports = {
  theme: {
    colors: {
      primary: { main: '#0066CC', light: '#E6F0FF', contrast: '#FFFFFF' },
      secondary: { main: '#6B7280' },
      error: { main: '#DC2626' }
    },
    spacing: { xs: '4px', sm: '8px', md: '16px', lg: '24px' },
    borderRadius: { sm: '4px', md: '8px' }
  }
}
```

### Mock Next.js

```typescript
// test/__mocks__/next/navigation.ts
export const useRouter = jest.fn(() => ({
  push: jest.fn(),
  replace: jest.fn(),
  back: jest.fn(),
  prefetch: jest.fn()
}))

export const usePathname = jest.fn(() => '/')
export const useSearchParams = jest.fn(() => new URLSearchParams())
```

---

## Commands

```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Run in watch mode
npm run test:watch

# Run specific file
npm test -- ComponentName.test.tsx

# Run tests matching pattern
npm test -- --testPathPattern=modules/prime-booking
```

---

## Checklist

Before completing tests:

- [ ] Test file mirrors source file location
- [ ] Minimum 50 test cases per file (if sufficient functions)
- [ ] Rendering tests included
- [ ] Interaction tests included
- [ ] Edge cases covered (empty, null, undefined)
- [ ] Error states tested
- [ ] Accessibility tests included
- [ ] Mocks properly cleaned up
- [ ] Coverage target >90% achieved
- [ ] All tests passing
