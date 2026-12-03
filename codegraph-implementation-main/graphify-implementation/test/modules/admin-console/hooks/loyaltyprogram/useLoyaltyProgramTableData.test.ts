/**
 * Unit tests for useLoyaltyProgramTableData hook
 * Comprehensive test coverage for loyalty program table data processing
 */

import { renderHook } from '@testing-library/react'
import { useLoyaltyProgramTableData } from '@/modules/admin-console/hooks/loyaltyprogram/useLoyaltyProgramTableData'

describe('useLoyaltyProgramTableData', () => {
  const mockFrequentFlyerPrograms = [
    {
      companycode: 'AA_FFP',
      name: 'American Airlines AAdvantage',
      is_active: true
    },
    {
      companycode: 'BA_FFP',
      name: 'British Airways Executive Club',
      is_active: true
    },
    {
      companycode: 'DL_FFP',
      name: 'Delta SkyMiles',
      is_active: false
    }
  ]

  describe('basic functionality', () => {
    it('should return transformed programs', () => {
      const { result } = renderHook(() =>
        useLoyaltyProgramTableData(mockFrequentFlyerPrograms, '')
      )

      expect(result.current).toHaveLength(3)
    })

    it('should use companycode as id', () => {
      const { result } = renderHook(() =>
        useLoyaltyProgramTableData(mockFrequentFlyerPrograms, '')
      )

      result.current.forEach((item) => {
        expect(item.id).toBe(item.companycode)
      })
    })

    it('should include all required fields', () => {
      const { result } = renderHook(() =>
        useLoyaltyProgramTableData(mockFrequentFlyerPrograms, '')
      )

      result.current.forEach((item) => {
        expect(item).toHaveProperty('id')
        expect(item).toHaveProperty('companycode')
        expect(item).toHaveProperty('name')
        expect(item).toHaveProperty('is_active')
        expect(item).toHaveProperty('_dbData')
      })
    })

    it('should preserve original data in _dbData', () => {
      const { result } = renderHook(() =>
        useLoyaltyProgramTableData(mockFrequentFlyerPrograms, '')
      )

      expect(result.current[0]._dbData).toEqual(mockFrequentFlyerPrograms[0])
    })

    it('should transform all fields correctly', () => {
      const { result } = renderHook(() =>
        useLoyaltyProgramTableData(mockFrequentFlyerPrograms, '')
      )

      expect(result.current[0].companycode).toBe('AA_FFP')
      expect(result.current[0].name).toBe('American Airlines AAdvantage')
      expect(result.current[0].is_active).toBe(true)
    })
  })

  describe('search filtering', () => {
    it('should filter by companycode', () => {
      const { result } = renderHook(() =>
        useLoyaltyProgramTableData(mockFrequentFlyerPrograms, 'AA_FFP')
      )

      expect(result.current).toHaveLength(1)
      expect(result.current[0].companycode).toBe('AA_FFP')
    })

    it('should filter by name', () => {
      const { result } = renderHook(() =>
        useLoyaltyProgramTableData(mockFrequentFlyerPrograms, 'British')
      )

      expect(result.current).toHaveLength(1)
      expect(result.current[0].name).toBe('British Airways Executive Club')
    })

    it('should be case-insensitive', () => {
      const { result } = renderHook(() =>
        useLoyaltyProgramTableData(mockFrequentFlyerPrograms, 'american')
      )

      expect(result.current).toHaveLength(1)
      expect(result.current[0].companycode).toBe('AA_FFP')
    })

    it('should filter with partial matches', () => {
      const { result } = renderHook(() =>
        useLoyaltyProgramTableData(mockFrequentFlyerPrograms, 'FFP')
      )

      expect(result.current).toHaveLength(3)
    })

    it('should return empty array when no matches', () => {
      const { result } = renderHook(() =>
        useLoyaltyProgramTableData(mockFrequentFlyerPrograms, 'NONEXISTENT')
      )

      expect(result.current).toHaveLength(0)
    })

    it('should return all items when search is empty', () => {
      const { result } = renderHook(() =>
        useLoyaltyProgramTableData(mockFrequentFlyerPrograms, '')
      )

      expect(result.current).toHaveLength(3)
    })
  })

  describe('edge cases', () => {
    it('should handle empty programs array', () => {
      const { result } = renderHook(() =>
        useLoyaltyProgramTableData([], '')
      )

      expect(result.current).toHaveLength(0)
    })

    it('should handle single program', () => {
      const { result } = renderHook(() =>
        useLoyaltyProgramTableData([mockFrequentFlyerPrograms[0]], '')
      )

      expect(result.current).toHaveLength(1)
    })

    it('should handle special characters in search', () => {
      const { result } = renderHook(() =>
        useLoyaltyProgramTableData(mockFrequentFlyerPrograms, '@#$')
      )

      expect(result.current).toHaveLength(0)
    })

    it('should handle missing is_active field', () => {
      const programsWithoutActive = [
        { companycode: 'AA_FFP', name: 'Test', is_active: undefined }
      ]

      const { result } = renderHook(() =>
        useLoyaltyProgramTableData(programsWithoutActive, '')
      )

      expect(result.current[0].is_active).toBeUndefined()
    })

    it('should handle programs with same name', () => {
      const duplicatePrograms = [
        { companycode: 'AA_FFP', name: 'Loyalty Program', is_active: true },
        { companycode: 'BA_FFP', name: 'Loyalty Program', is_active: true }
      ]

      const { result } = renderHook(() =>
        useLoyaltyProgramTableData(duplicatePrograms, '')
      )

      expect(result.current).toHaveLength(2)
      expect(result.current[0].id).toBe('AA_FFP')
      expect(result.current[1].id).toBe('BA_FFP')
    })
  })

  describe('memoization', () => {
    it('should memoize result when inputs unchanged', () => {
      const { result, rerender } = renderHook(() =>
        useLoyaltyProgramTableData(mockFrequentFlyerPrograms, '')
      )

      const firstResult = result.current
      rerender()

      expect(result.current).toBe(firstResult)
    })

    it('should recalculate when programs change', () => {
      const { result, rerender } = renderHook(
        ({ programs }) => useLoyaltyProgramTableData(programs, ''),
        { initialProps: { programs: mockFrequentFlyerPrograms } }
      )

      const firstResult = result.current

      const newPrograms = [...mockFrequentFlyerPrograms, {
        companycode: 'UA_FFP',
        name: 'United MileagePlus',
        is_active: true
      }]

      rerender({ programs: newPrograms })

      expect(result.current).not.toBe(firstResult)
      expect(result.current).toHaveLength(4)
    })

    it('should recalculate when search term changes', () => {
      const { result, rerender } = renderHook(
        ({ searchTerm }) => useLoyaltyProgramTableData(mockFrequentFlyerPrograms, searchTerm),
        { initialProps: { searchTerm: '' } }
      )

      expect(result.current).toHaveLength(3)

      rerender({ searchTerm: 'American' })

      expect(result.current).toHaveLength(1)
    })
  })

  describe('data integrity', () => {
    it('should maintain order from input', () => {
      const { result } = renderHook(() =>
        useLoyaltyProgramTableData(mockFrequentFlyerPrograms, '')
      )

      expect(result.current[0].companycode).toBe('AA_FFP')
      expect(result.current[1].companycode).toBe('BA_FFP')
      expect(result.current[2].companycode).toBe('DL_FFP')
    })

    it('should preserve is_active state correctly', () => {
      const { result } = renderHook(() =>
        useLoyaltyProgramTableData(mockFrequentFlyerPrograms, '')
      )

      expect(result.current[0].is_active).toBe(true)
      expect(result.current[1].is_active).toBe(true)
      expect(result.current[2].is_active).toBe(false)
    })
  })
})
