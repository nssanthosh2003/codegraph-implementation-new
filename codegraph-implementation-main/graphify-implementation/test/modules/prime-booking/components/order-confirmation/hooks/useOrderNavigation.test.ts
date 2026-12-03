import { act, renderHook } from '@testing-library/react'
import { OrderTab, useOrderNavigation, UseOrderNavigationReturn } from '@/modules/prime-booking/components/order-confirmation/hooks/useOrderNavigation'

const VALID_TABS: OrderTab[] = ['Overview', 'Passengers', 'SeatsServices', 'Payment', 'Refund', 'Communications']

describe('useOrderNavigation', () => {
  it('defaults to Overview when no tab is provided', () => {
    const { result } = renderHook(() => useOrderNavigation())

    expect(result.current.activeTab).toBe('Overview')
    expect(result.current.previousTab).toBeNull()
  })

  it('accepts each valid tab as the initial value', () => {
    VALID_TABS.forEach((tab) => {
      const { result } = renderHook(() => useOrderNavigation(tab))
      expect(result.current.activeTab).toBe(tab)
    })
  })

  it('falls back to Overview for null and undefined defaults', () => {
    const { result: nullResult } = renderHook(() => useOrderNavigation(null))
    const { result: undefinedResult } = renderHook(() => useOrderNavigation(undefined))

    expect(nullResult.current.activeTab).toBe('Overview')
    expect(undefinedResult.current.activeTab).toBe('Overview')
  })

  it('changes tabs through handleTabChange and tracks the previous tab', () => {
    const { result } = renderHook(() => useOrderNavigation('Overview'))

    act(() => {
      result.current.handleTabChange('SeatsServices')
    })

    expect(result.current.activeTab).toBe('SeatsServices')
    expect(result.current.previousTab).toBe('Overview')
  })

  it('changes tabs through setActiveTab and tracks the previous tab', () => {
    const { result } = renderHook(() => useOrderNavigation('Passengers'))

    act(() => {
      result.current.setActiveTab('Payment')
    })

    expect(result.current.activeTab).toBe('Payment')
    expect(result.current.previousTab).toBe('Passengers')
  })

  it('resets activeTab when the default tab prop changes', () => {
    let defaultTab: OrderTab | undefined = 'Overview'
    const { result, rerender } = renderHook(() => useOrderNavigation(defaultTab))

    act(() => {
      result.current.handleTabChange('Refund')
    })
    expect(result.current.activeTab).toBe('Refund')

    defaultTab = 'Communications'
    rerender()
    expect(result.current.activeTab).toBe('Communications')
  })

  it('keeps callback references stable across rerenders when state is unchanged', () => {
    const { result, rerender } = renderHook(() => useOrderNavigation('Overview'))
    const initialHandle = result.current.handleTabChange
    const initialSetter = result.current.setActiveTab

    rerender()

    expect(result.current.handleTabChange).toBe(initialHandle)
    expect(result.current.setActiveTab).toBe(initialSetter)
  })

  it('may replace callbacks after state changes because they capture activeTab', () => {
    const { result } = renderHook(() => useOrderNavigation('Overview'))
    const initialHandle = result.current.handleTabChange
    const initialSetter = result.current.setActiveTab

    act(() => {
      result.current.handleTabChange('Passengers')
    })

    expect(result.current.handleTabChange).not.toBe(initialHandle)
    expect(result.current.setActiveTab).not.toBe(initialSetter)
  })

  it('supports independent hook instances', () => {
    const { result: first } = renderHook(() => useOrderNavigation('Overview'))
    const { result: second } = renderHook(() => useOrderNavigation('SeatsServices'))

    act(() => {
      first.current.handleTabChange('Refund')
      second.current.handleTabChange('Communications')
    })

    expect(first.current.activeTab).toBe('Refund')
    expect(second.current.activeTab).toBe('Communications')
  })

  it('returns the documented interface shape', () => {
    const { result } = renderHook(() => useOrderNavigation('Overview'))
    const hookReturn: UseOrderNavigationReturn = result.current

    expect(typeof hookReturn.activeTab).toBe('string')
    expect(typeof hookReturn.handleTabChange).toBe('function')
    expect(typeof hookReturn.setActiveTab).toBe('function')
  })
})
