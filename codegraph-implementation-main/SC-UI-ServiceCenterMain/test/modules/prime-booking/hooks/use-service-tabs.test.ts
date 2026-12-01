/**
 * useServiceTabs Hook Tests
 * Test suite for service tabs logic
 */
import { renderHook } from '@testing-library/react'
import { useServiceTabs } from '@/modules/prime-booking/hooks/use-service-tabs'

describe('useServiceTabs', () => {
  describe('Tab Generation', () => {
    it('returns three service tabs', () => {
      const { result } = renderHook(() => useServiceTabs({ activeTab: 'flights' }))

      expect(result.current).toHaveLength(3)
      expect(result.current[0].key).toBe('flights')
      expect(result.current[1].key).toBe('hotels')
      expect(result.current[2].key).toBe('cars')
    })

    it('includes correct label keys', () => {
      const { result } = renderHook(() => useServiceTabs({ activeTab: 'flights' }))

      expect(result.current[0].labelKey).toBe('flightsLabel')
      expect(result.current[1].labelKey).toBe('hotelsLabel')
      expect(result.current[2].labelKey).toBe('carsLabel')
    })
  })

  describe('Active Tab State', () => {
    it('marks flights tab as active when flights is selected', () => {
      const { result } = renderHook(() => useServiceTabs({ activeTab: 'flights' }))

      expect(result.current[0].isActive).toBe(true)
      expect(result.current[1].isActive).toBe(false)
      expect(result.current[2].isActive).toBe(false)
    })

    it('marks hotels tab as active when hotels is selected', () => {
      const { result } = renderHook(() => useServiceTabs({ activeTab: 'hotels' }))

      expect(result.current[0].isActive).toBe(false)
      expect(result.current[1].isActive).toBe(true)
      expect(result.current[2].isActive).toBe(false)
    })

    it('marks cars tab as active when cars is selected', () => {
      const { result } = renderHook(() => useServiceTabs({ activeTab: 'cars' }))

      expect(result.current[0].isActive).toBe(false)
      expect(result.current[1].isActive).toBe(false)
      expect(result.current[2].isActive).toBe(true)
    })

    it('marks no tabs as active with unknown activeTab', () => {
      const { result } = renderHook(() => useServiceTabs({ activeTab: 'unknown' }))

      expect(result.current[0].isActive).toBe(false)
      expect(result.current[1].isActive).toBe(false)
      expect(result.current[2].isActive).toBe(false)
    })

    it('handles empty activeTab string', () => {
      const { result } = renderHook(() => useServiceTabs({ activeTab: '' }))

      expect(result.current.every((tab) => !tab.isActive)).toBe(true)
    })
  })

  describe('Tab Switching', () => {
    it('updates active state when activeTab changes', () => {
      const { result, rerender } = renderHook(
        (props) => useServiceTabs(props),
        { initialProps: { activeTab: 'flights' } }
      )

      expect(result.current[0].isActive).toBe(true)

      rerender({ activeTab: 'hotels' })

      expect(result.current[0].isActive).toBe(false)
      expect(result.current[1].isActive).toBe(true)
    })

    it('handles multiple tab switches', () => {
      const { result, rerender } = renderHook(
        (props) => useServiceTabs(props),
        { initialProps: { activeTab: 'flights' } }
      )

      expect(result.current[0].isActive).toBe(true)

      rerender({ activeTab: 'hotels' })
      expect(result.current[1].isActive).toBe(true)

      rerender({ activeTab: 'cars' })
      expect(result.current[2].isActive).toBe(true)

      rerender({ activeTab: 'flights' })
      expect(result.current[0].isActive).toBe(true)
    })
  })

  describe('Memoization', () => {
    it('returns same reference when activeTab unchanged', () => {
      const { result, rerender } = renderHook(() => useServiceTabs({ activeTab: 'flights' }))

      const firstResult = result.current
      rerender()

      expect(result.current).toBe(firstResult)
    })

    it('returns new reference when activeTab changes', () => {
      const { result, rerender } = renderHook(
        (props) => useServiceTabs(props),
        { initialProps: { activeTab: 'flights' } }
      )

      const firstResult = result.current

      rerender({ activeTab: 'hotels' })

      expect(result.current).not.toBe(firstResult)
    })

    it('returns same reference for same activeTab value', () => {
      const { result: result1 } = renderHook(() => useServiceTabs({ activeTab: 'flights' }))
      const { result: result2 } = renderHook(() => useServiceTabs({ activeTab: 'flights' }))

      // Different hook instances but same structure
      expect(result1.current).toEqual(result2.current)
    })
  })

  describe('Edge Cases', () => {
    it('handles case-sensitive activeTab values', () => {
      const { result } = renderHook(() => useServiceTabs({ activeTab: 'Flights' }))

      // Case sensitive - should not match
      expect(result.current[0].isActive).toBe(false)
    })

    it('handles whitespace in activeTab', () => {
      const { result } = renderHook(() => useServiceTabs({ activeTab: ' flights ' }))

      // Exact match required - should not match
      expect(result.current[0].isActive).toBe(false)
    })

    it('handles special characters in activeTab', () => {
      const { result } = renderHook(() => useServiceTabs({ activeTab: 'flights@#$' }))

      expect(result.current.every((tab) => !tab.isActive)).toBe(true)
    })

    it('handles numeric activeTab', () => {
      const { result } = renderHook(() => useServiceTabs({ activeTab: '123' as any }))

      expect(result.current.every((tab) => !tab.isActive)).toBe(true)
    })
  })

  describe('Tab Structure Consistency', () => {
    it('always returns tabs in same order', () => {
      const { result: result1 } = renderHook(() => useServiceTabs({ activeTab: 'flights' }))
      const { result: result2 } = renderHook(() => useServiceTabs({ activeTab: 'hotels' }))

      expect(result1.current[0].key).toBe('flights')
      expect(result1.current[1].key).toBe('hotels')
      expect(result1.current[2].key).toBe('cars')

      expect(result2.current[0].key).toBe('flights')
      expect(result2.current[1].key).toBe('hotels')
      expect(result2.current[2].key).toBe('cars')
    })

    it('maintains tab structure across re-renders', () => {
      const { result, rerender } = renderHook(
        (props) => useServiceTabs(props),
        { initialProps: { activeTab: 'flights' } }
      )

      const initialStructure = result.current.map((tab) => ({
        key: tab.key,
        labelKey: tab.labelKey
      }))

      rerender({ activeTab: 'hotels' })

      const afterStructure = result.current.map((tab) => ({
        key: tab.key,
        labelKey: tab.labelKey
      }))

      expect(initialStructure).toEqual(afterStructure)
    })
  })
})
