/**
 * Unit tests for useFareFamilyTableData hook
 * Comprehensive test coverage for fare family table data processing
 */

import { renderHook } from '@testing-library/react'
import { useFareFamilyTableData } from '@/modules/admin-console/hooks/farefamily/useFareFamilyTableData'

describe('useFareFamilyTableData', () => {
  const airlinecode = 'AA'

  const mockFareFamilies = [
    {
      code: 'ECO',
      name: 'Economy',
      cabintypes: { code: 'Y', name: 'Economy Class' },
      airline: { airlinecode: 'AA' }
    },
    {
      code: 'BUS',
      name: 'Business',
      cabintypes: { code: 'J', name: 'Business Class' },
      airline: { airlinecode: 'AA' }
    },
    {
      code: 'FIRST',
      name: 'First Class',
      cabintypes: { code: 'F', name: 'First Class' },
      airline: { airlinecode: 'AA' }
    }
  ]

  describe('basic functionality', () => {
    it('should return processed fare families', () => {
      const { result } = renderHook(() =>
        useFareFamilyTableData(mockFareFamilies, '', airlinecode)
      )

      expect(result.current).toHaveLength(3)
    })

    it('should sort fare families alphabetically by code', () => {
      const { result } = renderHook(() =>
        useFareFamilyTableData(mockFareFamilies, '', airlinecode)
      )

      expect(result.current[0].code).toBe('BUS')
      expect(result.current[1].code).toBe('ECO')
      expect(result.current[2].code).toBe('FIRST')
    })

    it('should use code as id', () => {
      const { result } = renderHook(() =>
        useFareFamilyTableData(mockFareFamilies, '', airlinecode)
      )

      result.current.forEach((item) => {
        expect(item.id).toBe(item.code)
      })
    })

    it('should include all required fields', () => {
      const { result } = renderHook(() =>
        useFareFamilyTableData(mockFareFamilies, '', airlinecode)
      )

      result.current.forEach((item) => {
        expect(item).toHaveProperty('id')
        expect(item).toHaveProperty('code')
        expect(item).toHaveProperty('name')
        expect(item).toHaveProperty('cabintypecode')
        expect(item).toHaveProperty('cabintypename')
        expect(item).toHaveProperty('airline')
        expect(item).toHaveProperty('_dbData')
      })
    })

    it('should preserve original data in _dbData', () => {
      const { result } = renderHook(() =>
        useFareFamilyTableData(mockFareFamilies, '', airlinecode)
      )

      expect(result.current[1]._dbData).toEqual(mockFareFamilies[0])
    })
  })

  describe('search filtering', () => {
    it('should filter by code', () => {
      const { result } = renderHook(() =>
        useFareFamilyTableData(mockFareFamilies, 'ECO', airlinecode)
      )

      expect(result.current).toHaveLength(1)
      expect(result.current[0].code).toBe('ECO')
    })

    it('should filter by name', () => {
      const { result } = renderHook(() =>
        useFareFamilyTableData(mockFareFamilies, 'Business', airlinecode)
      )

      expect(result.current).toHaveLength(1)
      expect(result.current[0].name).toBe('Business')
    })

    it('should be case-insensitive', () => {
      const { result } = renderHook(() =>
        useFareFamilyTableData(mockFareFamilies, 'business', airlinecode)
      )

      expect(result.current).toHaveLength(1)
      expect(result.current[0].name).toBe('Business')
    })

    it('should filter with partial matches', () => {
      const { result } = renderHook(() =>
        useFareFamilyTableData(mockFareFamilies, 'irst', airlinecode)
      )

      expect(result.current).toHaveLength(1)
      expect(result.current[0].code).toBe('FIRST')
    })

    it('should return empty array when no matches', () => {
      const { result } = renderHook(() =>
        useFareFamilyTableData(mockFareFamilies, 'NONEXISTENT', airlinecode)
      )

      expect(result.current).toHaveLength(0)
    })

    it('should return all items when search is empty string', () => {
      const { result } = renderHook(() =>
        useFareFamilyTableData(mockFareFamilies, '', airlinecode)
      )

      expect(result.current).toHaveLength(3)
    })
  })

  describe('data transformation', () => {
    it('should trim string codes', () => {
      const fareFamiliesWithSpaces = [
        { ...mockFareFamilies[0], code: '  ECO  ' }
      ]

      const { result } = renderHook(() =>
        useFareFamilyTableData(fareFamiliesWithSpaces, '', airlinecode)
      )

      expect(result.current[0].code).toBe('ECO')
    })

    it('should trim string names', () => {
      const fareFamiliesWithSpaces = [
        { ...mockFareFamilies[0], name: '  Economy  ' }
      ]

      const { result } = renderHook(() =>
        useFareFamilyTableData(fareFamiliesWithSpaces, '', airlinecode)
      )

      expect(result.current[0].name).toBe('Economy')
    })

    it('should handle non-string codes', () => {
      const fareFamiliesWithNumber = [
        { ...mockFareFamilies[0], code: 123 as any }
      ]

      const { result } = renderHook(() =>
        useFareFamilyTableData(fareFamiliesWithNumber, '', airlinecode)
      )

      expect(result.current[0].code).toBe(123)
    })

    it('should handle missing cabintypes', () => {
      const fareFamiliesWithoutCabin = [
        { code: 'ECO', name: 'Economy', cabintypes: null, airline: { airlinecode: 'AA' } }
      ]

      const { result } = renderHook(() =>
        useFareFamilyTableData(fareFamiliesWithoutCabin, '', airlinecode)
      )

      expect(result.current[0].cabintypecode).toBe('')
      expect(result.current[0].cabintypename).toBe('')
    })

    it('should handle missing airline code', () => {
      const fareFamiliesWithoutAirline = [
        { code: 'ECO', name: 'Economy', cabintypes: { code: 'Y', name: 'Economy Class' }, airline: {} }
      ]

      const { result } = renderHook(() =>
        useFareFamilyTableData(fareFamiliesWithoutAirline, '', airlinecode)
      )

      expect(result.current[0].airline).toBe(airlinecode)
    })

    it('should use parameter airlinecode when airline is missing', () => {
      const fareFamiliesWithoutAirline = [
        { code: 'ECO', name: 'Economy', cabintypes: { code: 'Y', name: 'Economy Class' }, airline: null }
      ]

      const { result } = renderHook(() =>
        useFareFamilyTableData(fareFamiliesWithoutAirline, '', 'BA')
      )

      expect(result.current[0].airline).toBe('BA')
    })
  })

  describe('edge cases', () => {
    it('should handle empty fare families array', () => {
      const { result } = renderHook(() =>
        useFareFamilyTableData([], '', airlinecode)
      )

      expect(result.current).toHaveLength(0)
    })

    it('should handle single fare family', () => {
      const { result } = renderHook(() =>
        useFareFamilyTableData([mockFareFamilies[0]], '', airlinecode)
      )

      expect(result.current).toHaveLength(1)
    })

    it('should handle fare families with same code (already sorted)', () => {
      const duplicates = [
        { ...mockFareFamilies[0] },
        { ...mockFareFamilies[0] }
      ]

      const { result } = renderHook(() =>
        useFareFamilyTableData(duplicates, '', airlinecode)
      )

      expect(result.current).toHaveLength(2)
    })

    it('should handle special characters in search', () => {
      const { result } = renderHook(() =>
        useFareFamilyTableData(mockFareFamilies, '@#$', airlinecode)
      )

      expect(result.current).toHaveLength(0)
    })

    it('should handle unicode in search', () => {
      const fareFamiliesWithUnicode = [
        { code: 'ECO', name: 'Эконом', cabintypes: { code: 'Y', name: 'Economy' }, airline: { airlinecode: 'AA' } }
      ]

      const { result } = renderHook(() =>
        useFareFamilyTableData(fareFamiliesWithUnicode, 'Эконом', airlinecode)
      )

      expect(result.current).toHaveLength(1)
    })
  })

  describe('memoization', () => {
    it('should memoize result when inputs unchanged', () => {
      const { result, rerender } = renderHook(() =>
        useFareFamilyTableData(mockFareFamilies, '', airlinecode)
      )

      const firstResult = result.current

      rerender()

      expect(result.current).toBe(firstResult)
    })

    it('should recalculate when fare families change', () => {
      const { result, rerender } = renderHook(
        ({ fareFamilies }) => useFareFamilyTableData(fareFamilies, '', airlinecode),
        { initialProps: { fareFamilies: mockFareFamilies } }
      )

      const firstResult = result.current

      const newFareFamilies = [...mockFareFamilies, {
        code: 'PREM',
        name: 'Premium',
        cabintypes: { code: 'W', name: 'Premium Economy' },
        airline: { airlinecode: 'AA' }
      }]

      rerender({ fareFamilies: newFareFamilies })

      expect(result.current).not.toBe(firstResult)
      expect(result.current).toHaveLength(4)
    })

    it('should recalculate when search term changes', () => {
      const { result, rerender } = renderHook(
        ({ searchTerm }) => useFareFamilyTableData(mockFareFamilies, searchTerm, airlinecode),
        { initialProps: { searchTerm: '' } }
      )

      expect(result.current).toHaveLength(3)

      rerender({ searchTerm: 'ECO' })

      expect(result.current).toHaveLength(1)
    })

    it('should recalculate when airlinecode changes', () => {
      const fareFamiliesWithoutAirline = [
        { code: 'ECO', name: 'Economy', cabintypes: { code: 'Y', name: 'Economy' }, airline: {} }
      ]

      const { result, rerender } = renderHook(
        ({ code }) => useFareFamilyTableData(fareFamiliesWithoutAirline, '', code),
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
        useFareFamilyTableData(mockFareFamilies, '', airlinecode)
      )

      const firstOrder = result.current.map(item => item.code)

      rerender()
      rerender()
      rerender()

      const lastOrder = result.current.map(item => item.code)

      expect(lastOrder).toEqual(firstOrder)
    })

    it('should sort correctly with mixed case codes', () => {
      const mixedCaseFareFamilies = [
        { code: 'eco', name: 'Economy', cabintypes: { code: 'Y', name: 'Economy' }, airline: { airlinecode: 'AA' } },
        { code: 'BUS', name: 'Business', cabintypes: { code: 'J', name: 'Business' }, airline: { airlinecode: 'AA' } },
        { code: 'First', name: 'First', cabintypes: { code: 'F', name: 'First' }, airline: { airlinecode: 'AA' } }
      ]

      const { result } = renderHook(() =>
        useFareFamilyTableData(mixedCaseFareFamilies, '', airlinecode)
      )

      // localeCompare should handle this correctly
      expect(result.current).toHaveLength(3)
      expect(result.current[0].code).toBe('BUS')
    })
  })
})
