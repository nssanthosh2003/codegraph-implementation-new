/**
 * Unit tests for usePassengerConfigurationTableData hook
 * Comprehensive test coverage for passenger configuration table data processing
 */

import { renderHook } from '@testing-library/react'
import { usePassengerConfigurationTableData } from '@/modules/admin-console/hooks/passengerconfiguration/usePassengerConfigurationTableData'

describe('usePassengerConfigurationTableData', () => {
  const mockPassengerTypes = [
    {
      code: 'ADT',
      name: 'Adult',
      age_lower_bound: 18,
      age_upper_bound: 99,
      count: 9
    },
    {
      code: 'CHD',
      name: 'Child',
      age_lower_bound: 2,
      age_upper_bound: 11,
      count: 8
    },
    {
      code: 'INF',
      name: 'Infant',
      age_lower_bound: 0,
      age_upper_bound: 1,
      count: 1
    }
  ]

  describe('basic functionality', () => {
    it('should return tableData and passengerTypesMap', () => {
      const { result } = renderHook(() =>
        usePassengerConfigurationTableData(mockPassengerTypes, '')
      )

      expect(result.current).toHaveProperty('tableData')
      expect(result.current).toHaveProperty('passengerTypesMap')
    })

    it('should transform all passenger types', () => {
      const { result } = renderHook(() =>
        usePassengerConfigurationTableData(mockPassengerTypes, '')
      )

      expect(result.current.tableData).toHaveLength(3)
    })

    it('should use code as id', () => {
      const { result } = renderHook(() =>
        usePassengerConfigurationTableData(mockPassengerTypes, '')
      )

      result.current.tableData.forEach((item) => {
        expect(item.id).toBe(item.id.toUpperCase())
      })
    })

    it('should include all required fields', () => {
      const { result } = renderHook(() =>
        usePassengerConfigurationTableData(mockPassengerTypes, '')
      )

      result.current.tableData.forEach((item) => {
        expect(item).toHaveProperty('id')
        expect(item).toHaveProperty('type')
        expect(item).toHaveProperty('minAge')
        expect(item).toHaveProperty('maxAge')
        expect(item).toHaveProperty('count')
      })
    })

    it('should transform age bounds correctly', () => {
      const { result } = renderHook(() =>
        usePassengerConfigurationTableData(mockPassengerTypes, '')
      )

      const adult = result.current.tableData.find(p => p.id === 'ADT')
      expect(adult?.minAge).toBe(18)
      expect(adult?.maxAge).toBe(99)
    })

    it('should transform count correctly', () => {
      const { result } = renderHook(() =>
        usePassengerConfigurationTableData(mockPassengerTypes, '')
      )

      const child = result.current.tableData.find(p => p.id === 'CHD')
      expect(child?.count).toBe(8)
    })
  })

  describe('passenger types map', () => {
    it('should create map with all passenger types', () => {
      const { result } = renderHook(() =>
        usePassengerConfigurationTableData(mockPassengerTypes, '')
      )

      expect(result.current.passengerTypesMap).toHaveProperty('ADT')
      expect(result.current.passengerTypesMap).toHaveProperty('CHD')
      expect(result.current.passengerTypesMap).toHaveProperty('INF')
    })

    it('should map codes to complete passenger objects', () => {
      const { result } = renderHook(() =>
        usePassengerConfigurationTableData(mockPassengerTypes, '')
      )

      expect(result.current.passengerTypesMap['ADT']).toEqual(mockPassengerTypes[0])
    })

    it('should handle empty passenger types', () => {
      const { result } = renderHook(() =>
        usePassengerConfigurationTableData([], '')
      )

      expect(result.current.passengerTypesMap).toEqual({})
    })
  })

  describe('search filtering', () => {
    it('should filter by type name', () => {
      const { result } = renderHook(() =>
        usePassengerConfigurationTableData(mockPassengerTypes, 'Adult')
      )

      expect(result.current.tableData).toHaveLength(1)
      expect(result.current.tableData[0].type).toBe('Adult')
    })

    it('should filter by code', () => {
      const { result } = renderHook(() =>
        usePassengerConfigurationTableData(mockPassengerTypes, 'CHD')
      )

      expect(result.current.tableData).toHaveLength(1)
      expect(result.current.tableData[0].id).toBe('CHD')
    })

    it('should be case-insensitive', () => {
      const { result } = renderHook(() =>
        usePassengerConfigurationTableData(mockPassengerTypes, 'infant')
      )

      expect(result.current.tableData).toHaveLength(1)
    })

    it('should filter with partial matches', () => {
      const { result } = renderHook(() =>
        usePassengerConfigurationTableData(mockPassengerTypes, 'dul')
      )

      expect(result.current.tableData).toHaveLength(1)
      expect(result.current.tableData[0].type).toBe('Adult')
    })

    it('should return empty array when no matches', () => {
      const { result } = renderHook(() =>
        usePassengerConfigurationTableData(mockPassengerTypes, 'NONEXISTENT')
      )

      expect(result.current.tableData).toHaveLength(0)
    })

    it('should return all items when search is empty', () => {
      const { result } = renderHook(() =>
        usePassengerConfigurationTableData(mockPassengerTypes, '')
      )

      expect(result.current.tableData).toHaveLength(3)
    })
  })

  describe('edge cases', () => {
    it('should handle undefined passenger types', () => {
      const { result } = renderHook(() =>
        usePassengerConfigurationTableData(undefined, '')
      )

      expect(result.current.tableData).toHaveLength(0)
      expect(result.current.passengerTypesMap).toEqual({})
    })

    it('should handle null passenger types', () => {
      const { result } = renderHook(() =>
        usePassengerConfigurationTableData(null as any, '')
      )

      expect(result.current.tableData).toHaveLength(0)
      expect(result.current.passengerTypesMap).toEqual({})
    })

    it('should handle empty passenger types array', () => {
      const { result } = renderHook(() =>
        usePassengerConfigurationTableData([], '')
      )

      expect(result.current.tableData).toHaveLength(0)
      expect(result.current.passengerTypesMap).toEqual({})
    })

    it('should handle missing name field', () => {
      const typesWithoutName = [
        { code: 'TST', name: null, age_lower_bound: 10, age_upper_bound: 20, count: 5 }
      ]

      const { result } = renderHook(() =>
        usePassengerConfigurationTableData(typesWithoutName as any, '')
      )

      expect(result.current.tableData[0].type).toBe('TST')
    })

    it('should handle missing code field', () => {
      const typesWithoutCode = [
        { code: null, name: 'Test', age_lower_bound: 10, age_upper_bound: 20, count: 5 }
      ]

      const { result } = renderHook(() =>
        usePassengerConfigurationTableData(typesWithoutCode as any, '')
      )

      expect(result.current.tableData[0].type).toBe('Test')
    })

    it('should default missing age bounds to 0', () => {
      const typesWithoutBounds = [
        { code: 'TST', name: 'Test', age_lower_bound: null, age_upper_bound: null, count: 5 }
      ]

      const { result } = renderHook(() =>
        usePassengerConfigurationTableData(typesWithoutBounds as any, '')
      )

      expect(result.current.tableData[0].minAge).toBe(0)
      expect(result.current.tableData[0].maxAge).toBe(0)
    })

    it('should default missing count to 0', () => {
      const typesWithoutCount = [
        { code: 'TST', name: 'Test', age_lower_bound: 10, age_upper_bound: 20, count: null }
      ]

      const { result } = renderHook(() =>
        usePassengerConfigurationTableData(typesWithoutCount as any, '')
      )

      expect(result.current.tableData[0].count).toBe(0)
    })

    it('should handle special characters in search', () => {
      const { result } = renderHook(() =>
        usePassengerConfigurationTableData(mockPassengerTypes, '@#$')
      )

      expect(result.current.tableData).toHaveLength(0)
    })
  })

  describe('memoization', () => {
    it('should memoize result when inputs unchanged', () => {
      const { result, rerender } = renderHook(() =>
        usePassengerConfigurationTableData(mockPassengerTypes, '')
      )

      const firstResult = result.current
      rerender()

      expect(result.current).toBe(firstResult)
    })

    it('should recalculate when passenger types change', () => {
      const { result, rerender } = renderHook(
        ({ types }) => usePassengerConfigurationTableData(types, ''),
        { initialProps: { types: mockPassengerTypes } }
      )

      const firstResult = result.current.tableData

      const newTypes = [...mockPassengerTypes, {
        code: 'SEN',
        name: 'Senior',
        age_lower_bound: 60,
        age_upper_bound: 99,
        count: 9
      }]

      rerender({ types: newTypes })

      expect(result.current.tableData).not.toBe(firstResult)
      expect(result.current.tableData).toHaveLength(4)
    })

    it('should recalculate when search term changes', () => {
      const { result, rerender } = renderHook(
        ({ searchTerm }) => usePassengerConfigurationTableData(mockPassengerTypes, searchTerm),
        { initialProps: { searchTerm: '' } }
      )

      expect(result.current.tableData).toHaveLength(3)

      rerender({ searchTerm: 'Child' })

      expect(result.current.tableData).toHaveLength(1)
    })
  })

  describe('data integrity', () => {
    it('should maintain order from input', () => {
      const { result } = renderHook(() =>
        usePassengerConfigurationTableData(mockPassengerTypes, '')
      )

      expect(result.current.tableData[0].id).toBe('ADT')
      expect(result.current.tableData[1].id).toBe('CHD')
      expect(result.current.tableData[2].id).toBe('INF')
    })

    it('should handle passenger types with Unknown fallback', () => {
      const typesWithoutNameOrCode = [
        { code: '', name: '', age_lower_bound: 10, age_upper_bound: 20, count: 5 }
      ]

      const { result } = renderHook(() =>
        usePassengerConfigurationTableData(typesWithoutNameOrCode as any, '')
      )

      expect(result.current.tableData[0].type).toBe('Unknown')
    })
  })
})
