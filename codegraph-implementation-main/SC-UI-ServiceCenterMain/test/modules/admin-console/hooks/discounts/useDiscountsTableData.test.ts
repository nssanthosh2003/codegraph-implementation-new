/**
 * Unit tests for useDiscountsTableData hook
 * Comprehensive test coverage for discounts table data processing
 */

import { renderHook } from '@testing-library/react'
import { useDiscountsTableData } from '@/modules/admin-console/hooks/discounts/useDiscountsTableData'

// Mock the dateUtils
jest.mock('@/modules/admin-console/utils/discounts/dateUtils', () => ({
  convertTimestampToDate: jest.fn((timestamp) => {
    if (!timestamp) return ''
    const date = new Date(timestamp * 1000)
    return date.toISOString().split('T')[0]
  })
}))

describe('useDiscountsTableData', () => {
  const mockDiscountCodes = [
    {
      discountcode: 'SUMMER10',
      name: 'Summer Discount',
      description: '10% off summer bookings',
      passengertypes: { code: 'ADT', name: 'Adult' },
      startdate: 1672531200,
      enddate: 1704067200,
      isactive: true
    },
    {
      discountcode: 'WINTER20',
      name: 'Winter Discount',
      description: '20% off winter bookings',
      passengertypes: { code: 'CHD', name: 'Child' },
      startdate: 1672531200,
      enddate: 1704067200,
      isactive: false
    },
    {
      discountcode: 'SPRING15',
      name: 'Spring Discount',
      description: '15% off spring bookings',
      passengertypes: { code: 'SEN', name: 'Senior' },
      startdate: 1672531200,
      enddate: 1704067200,
      isactive: true
    }
  ]

  describe('basic functionality', () => {
    it('should return tableData property', () => {
      const { result } = renderHook(() =>
        useDiscountsTableData(mockDiscountCodes, '')
      )

      expect(result.current).toHaveProperty('tableData')
      expect(Array.isArray(result.current.tableData)).toBe(true)
    })

    it('should transform all discount codes', () => {
      const { result } = renderHook(() =>
        useDiscountsTableData(mockDiscountCodes, '')
      )

      expect(result.current.tableData).toHaveLength(3)
    })

    it('should generate unique ids', () => {
      const { result } = renderHook(() =>
        useDiscountsTableData(mockDiscountCodes, '')
      )

      const ids = result.current.tableData.map(item => item.id)
      const uniqueIds = new Set(ids)

      expect(uniqueIds.size).toBe(ids.length)
    })

    it('should include all required fields', () => {
      const { result } = renderHook(() =>
        useDiscountsTableData(mockDiscountCodes, '')
      )

      result.current.tableData.forEach(item => {
        expect(item).toHaveProperty('id')
        expect(item).toHaveProperty('discountcode')
        expect(item).toHaveProperty('name')
        expect(item).toHaveProperty('description')
        expect(item).toHaveProperty('passengertype')
        expect(item).toHaveProperty('startdate')
        expect(item).toHaveProperty('enddate')
        expect(item).toHaveProperty('isactive')
        expect(item).toHaveProperty('_dbData')
      })
    })

    it('should preserve original data in _dbData', () => {
      const { result } = renderHook(() =>
        useDiscountsTableData(mockDiscountCodes, '')
      )

      expect(result.current.tableData[0]._dbData).toEqual(mockDiscountCodes[0])
    })

    it('should convert timestamps to dates', () => {
      const { result } = renderHook(() =>
        useDiscountsTableData(mockDiscountCodes, '')
      )

      result.current.tableData.forEach(item => {
        expect(typeof item.startdate).toBe('string')
        expect(typeof item.enddate).toBe('string')
      })
    })
  })

  describe('search filtering', () => {
    it('should filter by discountcode', () => {
      const { result } = renderHook(() =>
        useDiscountsTableData(mockDiscountCodes, 'SUMMER')
      )

      expect(result.current.tableData).toHaveLength(1)
      expect(result.current.tableData[0].discountcode).toBe('SUMMER10')
    })

    it('should filter by name', () => {
      const { result } = renderHook(() =>
        useDiscountsTableData(mockDiscountCodes, 'Winter')
      )

      expect(result.current.tableData).toHaveLength(1)
      expect(result.current.tableData[0].name).toBe('Winter Discount')
    })

    it('should filter by description', () => {
      const { result } = renderHook(() =>
        useDiscountsTableData(mockDiscountCodes, 'spring bookings')
      )

      expect(result.current.tableData).toHaveLength(1)
      expect(result.current.tableData[0].discountcode).toBe('SPRING15')
    })

    it('should be case-insensitive', () => {
      const { result } = renderHook(() =>
        useDiscountsTableData(mockDiscountCodes, 'summer')
      )

      expect(result.current.tableData).toHaveLength(1)
    })

    it('should return empty array when no matches', () => {
      const { result } = renderHook(() =>
        useDiscountsTableData(mockDiscountCodes, 'NONEXISTENT')
      )

      expect(result.current.tableData).toHaveLength(0)
    })

    it('should return all items when search is empty', () => {
      const { result } = renderHook(() =>
        useDiscountsTableData(mockDiscountCodes, '')
      )

      expect(result.current.tableData).toHaveLength(3)
    })
  })

  describe('data transformation', () => {
    it('should handle missing description', () => {
      const discountsWithoutDesc = [
        { ...mockDiscountCodes[0], description: null }
      ]

      const { result } = renderHook(() =>
        useDiscountsTableData(discountsWithoutDesc, '')
      )

      expect(result.current.tableData[0].description).toBe('')
    })

    it('should handle undefined description', () => {
      const discountsWithoutDesc = [
        { ...mockDiscountCodes[0], description: undefined }
      ]

      const { result } = renderHook(() =>
        useDiscountsTableData(discountsWithoutDesc, '')
      )

      expect(result.current.tableData[0].description).toBe('')
    })

    it('should handle missing passenger type', () => {
      const discountsWithoutPT = [
        { ...mockDiscountCodes[0], passengertypes: null }
      ]

      const { result } = renderHook(() =>
        useDiscountsTableData(discountsWithoutPT, '')
      )

      expect(result.current.tableData[0].passengertype).toBe('')
      expect(result.current.tableData[0].id).toContain('_null')
    })

    it('should handle missing passenger type code', () => {
      const discountsWithoutPTCode = [
        { ...mockDiscountCodes[0], passengertypes: { code: null } }
      ]

      const { result } = renderHook(() =>
        useDiscountsTableData(discountsWithoutPTCode, '')
      )

      expect(result.current.tableData[0].passengertype).toBe('')
    })

    it('should default isactive to true when undefined', () => {
      const discountsWithoutActive = [
        { ...mockDiscountCodes[0], isactive: undefined }
      ]

      const { result } = renderHook(() =>
        useDiscountsTableData(discountsWithoutActive, '')
      )

      expect(result.current.tableData[0].isactive).toBe(true)
    })

    it('should preserve isactive when false', () => {
      const { result } = renderHook(() =>
        useDiscountsTableData(mockDiscountCodes, '')
      )

      const winterDiscount = result.current.tableData.find(d => d.discountcode === 'WINTER20')
      expect(winterDiscount?.isactive).toBe(false)
    })

    it('should handle null timestamps', () => {
      const discountsWithNullDates = [
        { ...mockDiscountCodes[0], startdate: null, enddate: null }
      ]

      const { result } = renderHook(() =>
        useDiscountsTableData(discountsWithNullDates, '')
      )

      expect(result.current.tableData[0].startdate).toBe('')
      expect(result.current.tableData[0].enddate).toBe('')
    })
  })

  describe('edge cases', () => {
    it('should handle empty discount codes array', () => {
      const { result } = renderHook(() =>
        useDiscountsTableData([], '')
      )

      expect(result.current.tableData).toHaveLength(0)
    })

    it('should handle single discount code', () => {
      const { result } = renderHook(() =>
        useDiscountsTableData([mockDiscountCodes[0]], '')
      )

      expect(result.current.tableData).toHaveLength(1)
    })

    it('should handle special characters in search', () => {
      const { result } = renderHook(() =>
        useDiscountsTableData(mockDiscountCodes, '@#$')
      )

      expect(result.current.tableData).toHaveLength(0)
    })

    it('should handle partial matches', () => {
      const { result } = renderHook(() =>
        useDiscountsTableData(mockDiscountCodes, 'Discount')
      )

      expect(result.current.tableData).toHaveLength(3)
    })

    it('should handle null description in filtering', () => {
      const discountsWithNullDesc = [
        { ...mockDiscountCodes[0], description: null }
      ]

      const { result } = renderHook(() =>
        useDiscountsTableData(discountsWithNullDesc, 'test')
      )

      expect(result.current.tableData).toHaveLength(0)
    })
  })

  describe('memoization', () => {
    it('should memoize result when inputs unchanged', () => {
      const { result, rerender } = renderHook(() =>
        useDiscountsTableData(mockDiscountCodes, '')
      )

      const firstResult = result.current
      rerender()

      expect(result.current).toBe(firstResult)
    })

    it('should recalculate when discount codes change', () => {
      const { result, rerender } = renderHook(
        ({ discountCodes }) => useDiscountsTableData(discountCodes, ''),
        { initialProps: { discountCodes: mockDiscountCodes } }
      )

      const firstResult = result.current.tableData

      const newDiscountCodes = [...mockDiscountCodes, {
        discountcode: 'FALL25',
        name: 'Fall Discount',
        description: '25% off',
        passengertypes: { code: 'INF', name: 'Infant' },
        startdate: 1672531200,
        enddate: 1704067200,
        isactive: true
      }]

      rerender({ discountCodes: newDiscountCodes })

      expect(result.current.tableData).not.toBe(firstResult)
      expect(result.current.tableData).toHaveLength(4)
    })

    it('should recalculate when search term changes', () => {
      const { result, rerender } = renderHook(
        ({ searchTerm }) => useDiscountsTableData(mockDiscountCodes, searchTerm),
        { initialProps: { searchTerm: '' } }
      )

      expect(result.current.tableData).toHaveLength(3)

      rerender({ searchTerm: 'SUMMER' })

      expect(result.current.tableData).toHaveLength(1)
    })
  })

  describe('unique id generation', () => {
    it('should combine discountcode and passenger type code for id', () => {
      const { result } = renderHook(() =>
        useDiscountsTableData(mockDiscountCodes, '')
      )

      expect(result.current.tableData[0].id).toBe('SUMMER10_ADT')
      expect(result.current.tableData[1].id).toBe('WINTER20_CHD')
      expect(result.current.tableData[2].id).toBe('SPRING15_SEN')
    })

    it('should handle duplicate codes with different passenger types', () => {
      const discountsWithDuplicates = [
        { ...mockDiscountCodes[0], passengertypes: { code: 'ADT' } },
        { ...mockDiscountCodes[0], passengertypes: { code: 'CHD' } }
      ]

      const { result } = renderHook(() =>
        useDiscountsTableData(discountsWithDuplicates, '')
      )

      expect(result.current.tableData[0].id).toBe('SUMMER10_ADT')
      expect(result.current.tableData[1].id).toBe('SUMMER10_CHD')
    })
  })
})
