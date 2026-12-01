/**
 * Unit tests for usePromotionsTableData hook
 * Comprehensive test coverage for promotions table data processing
 */

import { renderHook } from '@testing-library/react'
import { usePromotionsTableData } from '@/modules/admin-console/hooks/promotions/usePromotionsTableData'

// Mock the utility functions
jest.mock('@/modules/admin-console/utils/promotions', () => ({
  buildExistingPromocodeInput: jest.fn((promocode) => ({
    code: promocode.code,
    name: promocode.name,
    description: promocode.description,
    passengertypecode: promocode.passengertypes?.code
  })),
  generatePromocodeId: jest.fn((promocode) => 
    `${promocode.code}_${promocode.passengertypes?.code || 'null'}`
  )
}))

describe('usePromotionsTableData', () => {
  const mockPromocodes = [
    {
      code: 'SUMMER2024',
      name: 'Summer Sale',
      description: 'Summer discount',
      passengertypes: { code: 'ADT', name: 'Adult' }
    },
    {
      code: 'WINTER2024',
      name: 'Winter Sale',
      description: 'Winter discount',
      passengertypes: { code: 'CHD', name: 'Child' }
    },
    {
      code: 'SPRING2024',
      name: 'Spring Sale',
      description: 'Spring discount',
      passengertypes: { code: 'SEN', name: 'Senior' }
    }
  ]

  describe('basic functionality', () => {
    it('should return tableData and passengerTypeMapping', () => {
      const { result } = renderHook(() =>
        usePromotionsTableData(mockPromocodes, '')
      )

      expect(result.current).toHaveProperty('tableData')
      expect(result.current).toHaveProperty('passengerTypeMapping')
    })

    it('should transform all promocodes', () => {
      const { result } = renderHook(() =>
        usePromotionsTableData(mockPromocodes, '')
      )

      expect(result.current.tableData).toHaveLength(3)
    })

    it('should generate unique ids for each promocode', () => {
      const { result } = renderHook(() =>
        usePromotionsTableData(mockPromocodes, '')
      )

      const ids = result.current.tableData.map(item => item.id)
      const uniqueIds = new Set(ids)

      expect(uniqueIds.size).toBe(ids.length)
    })

    it('should include transformed data from buildExistingPromocodeInput', () => {
      const { result } = renderHook(() =>
        usePromotionsTableData(mockPromocodes, '')
      )

      result.current.tableData.forEach(item => {
        expect(item).toHaveProperty('code')
        expect(item).toHaveProperty('name')
        expect(item).toHaveProperty('description')
      })
    })
  })

  describe('search filtering', () => {
    it('should filter by code', () => {
      const { result } = renderHook(() =>
        usePromotionsTableData(mockPromocodes, 'SUMMER')
      )

      expect(result.current.tableData).toHaveLength(1)
      expect(result.current.tableData[0].code).toBe('SUMMER2024')
    })

    it('should filter by name', () => {
      const { result } = renderHook(() =>
        usePromotionsTableData(mockPromocodes, 'Winter')
      )

      expect(result.current.tableData).toHaveLength(1)
      expect(result.current.tableData[0].name).toBe('Winter Sale')
    })

    it('should filter by description', () => {
      const { result } = renderHook(() =>
        usePromotionsTableData(mockPromocodes, 'Spring discount')
      )

      expect(result.current.tableData).toHaveLength(1)
      expect(result.current.tableData[0].description).toBe('Spring discount')
    })

    it('should be case-insensitive', () => {
      const { result } = renderHook(() =>
        usePromotionsTableData(mockPromocodes, 'summer')
      )

      expect(result.current.tableData).toHaveLength(1)
    })

    it('should return empty array when no matches', () => {
      const { result } = renderHook(() =>
        usePromotionsTableData(mockPromocodes, 'NONEXISTENT')
      )

      expect(result.current.tableData).toHaveLength(0)
    })

    it('should return all items when search is empty', () => {
      const { result } = renderHook(() =>
        usePromotionsTableData(mockPromocodes, '')
      )

      expect(result.current.tableData).toHaveLength(3)
    })

    it('should handle null description in search', () => {
      const promocodesWithoutDesc = [
        { code: 'TEST', name: 'Test', description: null, passengertypes: { code: 'ADT', name: 'Adult' } }
      ]

      const { result } = renderHook(() =>
        usePromotionsTableData(promocodesWithoutDesc, 'Test')
      )

      expect(result.current.tableData).toHaveLength(1)
    })
  })

  describe('passenger type mapping', () => {
    it('should create mapping of passenger type codes to names', () => {
      const { result } = renderHook(() =>
        usePromotionsTableData(mockPromocodes, '')
      )

      expect(result.current.passengerTypeMapping).toEqual({
        'ADT': 'Adult',
        'CHD': 'Child',
        'SEN': 'Senior'
      })
    })

    it('should handle promocodes without passenger types', () => {
      const promocodesWithoutPT = [
        { code: 'TEST', name: 'Test', description: 'Test', passengertypes: null }
      ]

      const { result } = renderHook(() =>
        usePromotionsTableData(promocodesWithoutPT, '')
      )

      expect(result.current.passengerTypeMapping).toEqual({})
    })

    it('should handle missing passenger type code', () => {
      const promocodesWithPartialPT = [
        { code: 'TEST', name: 'Test', description: 'Test', passengertypes: { code: null, name: 'Adult' } }
      ]

      const { result } = renderHook(() =>
        usePromotionsTableData(promocodesWithPartialPT, '')
      )

      expect(result.current.passengerTypeMapping).toEqual({})
    })

    it('should handle missing passenger type name', () => {
      const promocodesWithPartialPT = [
        { code: 'TEST', name: 'Test', description: 'Test', passengertypes: { code: 'ADT', name: null } }
      ]

      const { result } = renderHook(() =>
        usePromotionsTableData(promocodesWithPartialPT, '')
      )

      expect(result.current.passengerTypeMapping).toEqual({})
    })

    it('should handle duplicate passenger types', () => {
      const promocodesWithDuplicates = [
        { code: 'TEST1', name: 'Test 1', description: 'Test', passengertypes: { code: 'ADT', name: 'Adult' } },
        { code: 'TEST2', name: 'Test 2', description: 'Test', passengertypes: { code: 'ADT', name: 'Adult' } }
      ]

      const { result } = renderHook(() =>
        usePromotionsTableData(promocodesWithDuplicates, '')
      )

      expect(result.current.passengerTypeMapping).toEqual({ 'ADT': 'Adult' })
    })
  })

  describe('edge cases', () => {
    it('should handle empty promocodes array', () => {
      const { result } = renderHook(() =>
        usePromotionsTableData([], '')
      )

      expect(result.current.tableData).toHaveLength(0)
      expect(result.current.passengerTypeMapping).toEqual({})
    })

    it('should handle single promocode', () => {
      const { result } = renderHook(() =>
        usePromotionsTableData([mockPromocodes[0]], '')
      )

      expect(result.current.tableData).toHaveLength(1)
    })

    it('should handle special characters in search', () => {
      const { result } = renderHook(() =>
        usePromotionsTableData(mockPromocodes, '@#$')
      )

      expect(result.current.tableData).toHaveLength(0)
    })

    it('should handle partial matches', () => {
      const { result } = renderHook(() =>
        usePromotionsTableData(mockPromocodes, '2024')
      )

      expect(result.current.tableData).toHaveLength(3)
    })
  })

  describe('memoization', () => {
    it('should memoize tableData when inputs unchanged', () => {
      const { result, rerender } = renderHook(() =>
        usePromotionsTableData(mockPromocodes, '')
      )

      const firstResult = result.current.tableData
      rerender()

      expect(result.current.tableData).toBe(firstResult)
    })

    it('should memoize passengerTypeMapping when inputs unchanged', () => {
      const { result, rerender } = renderHook(() =>
        usePromotionsTableData(mockPromocodes, '')
      )

      const firstMapping = result.current.passengerTypeMapping
      rerender()

      expect(result.current.passengerTypeMapping).toBe(firstMapping)
    })

    it('should recalculate when promocodes change', () => {
      const { result, rerender } = renderHook(
        ({ promocodes }) => usePromotionsTableData(promocodes, ''),
        { initialProps: { promocodes: mockPromocodes } }
      )

      const firstResult = result.current.tableData

      const newPromocodes = [...mockPromocodes, {
        code: 'FALL2024',
        name: 'Fall Sale',
        description: 'Fall discount',
        passengertypes: { code: 'INF', name: 'Infant' }
      }]

      rerender({ promocodes: newPromocodes })

      expect(result.current.tableData).not.toBe(firstResult)
      expect(result.current.tableData).toHaveLength(4)
    })

    it('should recalculate when search term changes', () => {
      const { result, rerender } = renderHook(
        ({ searchTerm }) => usePromotionsTableData(mockPromocodes, searchTerm),
        { initialProps: { searchTerm: '' } }
      )

      expect(result.current.tableData).toHaveLength(3)

      rerender({ searchTerm: 'SUMMER' })

      expect(result.current.tableData).toHaveLength(1)
    })
  })
})
