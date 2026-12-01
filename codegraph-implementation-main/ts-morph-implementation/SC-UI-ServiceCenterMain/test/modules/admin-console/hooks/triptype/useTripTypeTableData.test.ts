/**
 * Unit tests for useTripTypeTableData hook
 * Comprehensive test coverage for trip type table data processing
 */

import { renderHook } from '@testing-library/react'
import { useTripTypeTableData } from '@/modules/admin-console/hooks/triptype/useTripTypeTableData'

describe('useTripTypeTableData', () => {
  const airlinecode = 'AA'

  const mockTripTypes = [
    {
      code: 'RT',
      name: 'Round Trip',
      is_active: true,
      airline: { airlinecode: 'AA' }
    },
    {
      code: 'OW',
      name: 'One Way',
      is_active: true,
      airline: { airlinecode: 'AA' }
    },
    {
      code: 'MC',
      name: 'Multi City',
      is_active: false,
      airline: { airlinecode: 'AA' }
    }
  ]

  describe('basic functionality', () => {
    it('should return transformed trip types', () => {
      const { result } = renderHook(() =>
        useTripTypeTableData(mockTripTypes, '', airlinecode)
      )

      expect(result.current).toHaveLength(3)
    })

    it('should sort trip types alphabetically by code', () => {
      const { result } = renderHook(() =>
        useTripTypeTableData(mockTripTypes, '', airlinecode)
      )

      expect(result.current[0].code).toBe('MC')
      expect(result.current[1].code).toBe('OW')
      expect(result.current[2].code).toBe('RT')
    })

    it('should use code as id', () => {
      const { result } = renderHook(() =>
        useTripTypeTableData(mockTripTypes, '', airlinecode)
      )

      result.current.forEach((item) => {
        expect(item.id).toBe(item.code)
      })
    })

    it('should include all required fields', () => {
      const { result } = renderHook(() =>
        useTripTypeTableData(mockTripTypes, '', airlinecode)
      )

      result.current.forEach((item) => {
        expect(item).toHaveProperty('id')
        expect(item).toHaveProperty('code')
        expect(item).toHaveProperty('name')
        expect(item).toHaveProperty('isactive')
        expect(item).toHaveProperty('airline')
        expect(item).toHaveProperty('_dbData')
      })
    })

    it('should preserve original data in _dbData', () => {
      const { result } = renderHook(() =>
        useTripTypeTableData(mockTripTypes, '', airlinecode)
      )

      expect(result.current[2]._dbData).toEqual(mockTripTypes[0])
    })

    it('should map is_active to isactive', () => {
      const { result } = renderHook(() =>
        useTripTypeTableData(mockTripTypes, '', airlinecode)
      )

      expect(result.current[2].isactive).toBe(true)
      expect(result.current[0].isactive).toBe(false)
    })
  })

  describe('search filtering', () => {
    it('should filter by code', () => {
      const { result } = renderHook(() =>
        useTripTypeTableData(mockTripTypes, 'RT', airlinecode)
      )

      expect(result.current).toHaveLength(1)
      expect(result.current[0].code).toBe('RT')
    })

    it('should filter by name', () => {
      const { result } = renderHook(() =>
        useTripTypeTableData(mockTripTypes, 'One Way', airlinecode)
      )

      expect(result.current).toHaveLength(1)
      expect(result.current[0].name).toBe('One Way')
    })

    it('should be case-insensitive', () => {
      const { result } = renderHook(() =>
        useTripTypeTableData(mockTripTypes, 'multi', airlinecode)
      )

      expect(result.current).toHaveLength(1)
      expect(result.current[0].code).toBe('MC')
    })

    it('should filter with partial matches', () => {
      const { result } = renderHook(() =>
        useTripTypeTableData(mockTripTypes, 'Way', airlinecode)
      )

      expect(result.current).toHaveLength(1)
      expect(result.current[0].code).toBe('OW')
    })

    it('should return empty array when no matches', () => {
      const { result } = renderHook(() =>
        useTripTypeTableData(mockTripTypes, 'NONEXISTENT', airlinecode)
      )

      expect(result.current).toHaveLength(0)
    })

    it('should return all items when search is empty', () => {
      const { result } = renderHook(() =>
        useTripTypeTableData(mockTripTypes, '', airlinecode)
      )

      expect(result.current).toHaveLength(3)
    })
  })

  describe('data transformation', () => {
    it('should trim string codes', () => {
      const tripTypesWithSpaces = [
        { ...mockTripTypes[0], code: '  RT  ' }
      ]

      const { result } = renderHook(() =>
        useTripTypeTableData(tripTypesWithSpaces, '', airlinecode)
      )

      expect(result.current[0].code).toBe('RT')
    })

    it('should trim string names', () => {
      const tripTypesWithSpaces = [
        { ...mockTripTypes[0], name: '  Round Trip  ' }
      ]

      const { result } = renderHook(() =>
        useTripTypeTableData(tripTypesWithSpaces, '', airlinecode)
      )

      expect(result.current[0].name).toBe('Round Trip')
    })

    it('should handle non-string codes', () => {
      const tripTypesWithNumber = [
        { ...mockTripTypes[0], code: 123 as any }
      ]

      const { result } = renderHook(() =>
        useTripTypeTableData(tripTypesWithNumber, '', airlinecode)
      )

      expect(result.current[0].code).toBe(123)
    })

    it('should handle non-string names', () => {
      const tripTypesWithNumber = [
        { ...mockTripTypes[0], name: 456 as any }
      ]

      const { result } = renderHook(() =>
        useTripTypeTableData(tripTypesWithNumber, '', airlinecode)
      )

      expect(result.current[0].name).toBe(456)
    })

    it('should handle missing airline code', () => {
      const tripTypesWithoutAirline = [
        { code: 'RT', name: 'Round Trip', is_active: true, airline: {} }
      ]

      const { result } = renderHook(() =>
        useTripTypeTableData(tripTypesWithoutAirline, '', airlinecode)
      )

      expect(result.current[0].airline).toBe(airlinecode)
    })

    it('should use parameter airlinecode when airline is null', () => {
      const tripTypesWithoutAirline = [
        { code: 'RT', name: 'Round Trip', is_active: true, airline: null }
      ]

      const { result } = renderHook(() =>
        useTripTypeTableData(tripTypesWithoutAirline, '', 'BA')
      )

      expect(result.current[0].airline).toBe('BA')
    })
  })

  describe('edge cases', () => {
    it('should handle empty trip types array', () => {
      const { result } = renderHook(() =>
        useTripTypeTableData([], '', airlinecode)
      )

      expect(result.current).toHaveLength(0)
    })

    it('should handle single trip type', () => {
      const { result } = renderHook(() =>
        useTripTypeTableData([mockTripTypes[0]], '', airlinecode)
      )

      expect(result.current).toHaveLength(1)
    })

    it('should handle special characters in search', () => {
      const { result } = renderHook(() =>
        useTripTypeTableData(mockTripTypes, '@#$', airlinecode)
      )

      expect(result.current).toHaveLength(0)
    })

    it('should handle unicode in search', () => {
      const tripTypesWithUnicode = [
        { code: 'RT', name: 'Круглый рейс', is_active: true, airline: { airlinecode: 'AA' } }
      ]

      const { result } = renderHook(() =>
        useTripTypeTableData(tripTypesWithUnicode, 'Круглый', airlinecode)
      )

      expect(result.current).toHaveLength(1)
    })
  })

  describe('memoization', () => {
    it('should memoize result when inputs unchanged', () => {
      const { result, rerender } = renderHook(() =>
        useTripTypeTableData(mockTripTypes, '', airlinecode)
      )

      const firstResult = result.current
      rerender()

      expect(result.current).toBe(firstResult)
    })

    it('should recalculate when trip types change', () => {
      const { result, rerender } = renderHook(
        ({ tripTypes }) => useTripTypeTableData(tripTypes, '', airlinecode),
        { initialProps: { tripTypes: mockTripTypes } }
      )

      const firstResult = result.current

      const newTripTypes = [...mockTripTypes, {
        code: 'OP',
        name: 'Open Jaw',
        is_active: true,
        airline: { airlinecode: 'AA' }
      }]

      rerender({ tripTypes: newTripTypes })

      expect(result.current).not.toBe(firstResult)
      expect(result.current).toHaveLength(4)
    })

    it('should recalculate when search term changes', () => {
      const { result, rerender } = renderHook(
        ({ searchTerm }) => useTripTypeTableData(mockTripTypes, searchTerm, airlinecode),
        { initialProps: { searchTerm: '' } }
      )

      expect(result.current).toHaveLength(3)

      rerender({ searchTerm: 'RT' })

      expect(result.current).toHaveLength(1)
    })

    it('should recalculate when airlinecode changes', () => {
      const tripTypesWithoutAirline = [
        { code: 'RT', name: 'Round Trip', is_active: true, airline: {} }
      ]

      const { result, rerender } = renderHook(
        ({ code }) => useTripTypeTableData(tripTypesWithoutAirline, '', code),
        { initialProps: { code: 'AA' } }
      )

      expect(result.current[0].airline).toBe('AA')

      rerender({ code: 'BA' })

      expect(result.current[0].airline).toBe('BA')
    })
  })

  describe('sorting stability', () => {
    it('should maintain sort order with multiple rerenders', () => {
      const { result, rerender } = renderHook(() =>
        useTripTypeTableData(mockTripTypes, '', airlinecode)
      )

      const firstOrder = result.current.map(item => item.code)

      rerender()
      rerender()

      const lastOrder = result.current.map(item => item.code)

      expect(lastOrder).toEqual(firstOrder)
    })
  })
})
