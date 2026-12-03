/**
 * Unit tests for useFareTypesTableData hook
 * Comprehensive test coverage for fare types table data processing
 */

import { renderHook } from '@testing-library/react'
import { useFareTypesTableData } from '@/modules/admin-console/hooks/faretypes/useFareTypesTableData'

describe('useFareTypesTableData', () => {
  const airlinecode = 'AA'

  const mockFareTypes = [
    {
      cffcode: 'ECO01',
      farename: 'Economy Basic',
      country: { countrycode: 'US' },
      ranking: 1,
      isactive: true,
      airline: { airlinecode: 'AA' }
    },
    {
      cffcode: 'BUS01',
      farename: 'Business Class',
      country: { countrycode: 'UK' },
      ranking: 2,
      isactive: true,
      airline: { airlinecode: 'AA' }
    },
    {
      cffcode: 'FIRST01',
      farename: 'First Class',
      country: { countrycode: 'FR' },
      ranking: 3,
      isactive: false,
      airline: { airlinecode: 'AA' }
    }
  ]

  describe('basic functionality', () => {
    it('should return transformed fare types', () => {
      const { result } = renderHook(() =>
        useFareTypesTableData(mockFareTypes, '', airlinecode)
      )

      expect(result.current).toHaveLength(3)
    })

    it('should sort fare types alphabetically by cffcode', () => {
      const { result } = renderHook(() =>
        useFareTypesTableData(mockFareTypes, '', airlinecode)
      )

      expect(result.current[0]['CFF Code']).toBe('BUS01')
      expect(result.current[1]['CFF Code']).toBe('ECO01')
      expect(result.current[2]['CFF Code']).toBe('FIRST01')
    })

    it('should use cffcode as id', () => {
      const { result } = renderHook(() =>
        useFareTypesTableData(mockFareTypes, '', airlinecode)
      )

      result.current.forEach((item) => {
        expect(item.id).toBe(item['CFF Code'])
      })
    })

    it('should include all required fields', () => {
      const { result } = renderHook(() =>
        useFareTypesTableData(mockFareTypes, '', airlinecode)
      )

      result.current.forEach((item) => {
        expect(item).toHaveProperty('id')
        expect(item).toHaveProperty('CFF Code')
        expect(item).toHaveProperty('Fare Name')
        expect(item).toHaveProperty('Country Code')
        expect(item).toHaveProperty('ranking')
        expect(item).toHaveProperty('isactive')
        expect(item).toHaveProperty('airline')
      })
    })

    it('should transform fare names correctly', () => {
      const { result } = renderHook(() =>
        useFareTypesTableData(mockFareTypes, '', airlinecode)
      )

      expect(result.current[1]['Fare Name']).toBe('Economy Basic')
    })
  })

  describe('search filtering', () => {
    it('should filter by cffcode', () => {
      const { result } = renderHook(() =>
        useFareTypesTableData(mockFareTypes, 'ECO01', airlinecode)
      )

      expect(result.current).toHaveLength(1)
      expect(result.current[0]['CFF Code']).toBe('ECO01')
    })

    it('should filter by farename', () => {
      const { result } = renderHook(() =>
        useFareTypesTableData(mockFareTypes, 'Business', airlinecode)
      )

      expect(result.current).toHaveLength(1)
      expect(result.current[0]['Fare Name']).toBe('Business Class')
    })

    it('should filter by country code', () => {
      const { result } = renderHook(() =>
        useFareTypesTableData(mockFareTypes, 'UK', airlinecode)
      )

      expect(result.current).toHaveLength(1)
      expect(result.current[0]['Country Code']).toBe('UK')
    })

    it('should be case-insensitive', () => {
      const { result } = renderHook(() =>
        useFareTypesTableData(mockFareTypes, 'business', airlinecode)
      )

      expect(result.current).toHaveLength(1)
    })

    it('should return empty array when no matches', () => {
      const { result } = renderHook(() =>
        useFareTypesTableData(mockFareTypes, 'NONEXISTENT', airlinecode)
      )

      expect(result.current).toHaveLength(0)
    })

    it('should return all items when search is empty', () => {
      const { result } = renderHook(() =>
        useFareTypesTableData(mockFareTypes, '', airlinecode)
      )

      expect(result.current).toHaveLength(3)
    })
  })

  describe('data transformation', () => {
    it('should handle missing country code', () => {
      const fareTypesWithoutCountry = [
        { cffcode: 'ECO01', farename: 'Economy', country: null, ranking: 1, isactive: true, airline: { airlinecode: 'AA' } }
      ]

      const { result } = renderHook(() =>
        useFareTypesTableData(fareTypesWithoutCountry, '', airlinecode)
      )

      expect(result.current[0]['Country Code']).toBe('N/A')
    })

    it('should handle missing ranking', () => {
      const fareTypesWithoutRanking = [
        { cffcode: 'ECO01', farename: 'Economy', country: { countrycode: 'US' }, ranking: null, isactive: true, airline: { airlinecode: 'AA' } }
      ]

      const { result } = renderHook(() =>
        useFareTypesTableData(fareTypesWithoutRanking, '', airlinecode)
      )

      expect(result.current[0].ranking).toBe(0)
    })

    it('should default isactive to true when undefined', () => {
      const fareTypesWithoutActive = [
        { cffcode: 'ECO01', farename: 'Economy', country: { countrycode: 'US' }, ranking: 1, isactive: undefined, airline: { airlinecode: 'AA' } }
      ]

      const { result } = renderHook(() =>
        useFareTypesTableData(fareTypesWithoutActive, '', airlinecode)
      )

      expect(result.current[0].isactive).toBe(true)
    })

    it('should handle missing airline code', () => {
      const fareTypesWithoutAirline = [
        { cffcode: 'ECO01', farename: 'Economy', country: { countrycode: 'US' }, ranking: 1, isactive: true, airline: {} }
      ]

      const { result } = renderHook(() =>
        useFareTypesTableData(fareTypesWithoutAirline, '', airlinecode)
      )

      expect(result.current[0].airline).toBe(airlinecode)
    })

    it('should use parameter airlinecode when airline is null', () => {
      const fareTypesWithoutAirline = [
        { cffcode: 'ECO01', farename: 'Economy', country: { countrycode: 'US' }, ranking: 1, isactive: true, airline: null }
      ]

      const { result } = renderHook(() =>
        useFareTypesTableData(fareTypesWithoutAirline, '', 'BA')
      )

      expect(result.current[0].airline).toBe('BA')
    })
  })

  describe('edge cases', () => {
    it('should handle empty fare types array', () => {
      const { result } = renderHook(() =>
        useFareTypesTableData([], '', airlinecode)
      )

      expect(result.current).toHaveLength(0)
    })

    it('should handle single fare type', () => {
      const { result } = renderHook(() =>
        useFareTypesTableData([mockFareTypes[0]], '', airlinecode)
      )

      expect(result.current).toHaveLength(1)
    })

    it('should handle special characters in search', () => {
      const { result } = renderHook(() =>
        useFareTypesTableData(mockFareTypes, '@#$', airlinecode)
      )

      expect(result.current).toHaveLength(0)
    })

    it('should handle partial matches', () => {
      const { result } = renderHook(() =>
        useFareTypesTableData(mockFareTypes, 'ECO', airlinecode)
      )

      expect(result.current).toHaveLength(1)
      expect(result.current[0]['CFF Code']).toBe('ECO01')
    })
  })

  describe('memoization', () => {
    it('should memoize result when inputs unchanged', () => {
      const { result, rerender } = renderHook(() =>
        useFareTypesTableData(mockFareTypes, '', airlinecode)
      )

      const firstResult = result.current
      rerender()

      expect(result.current).toBe(firstResult)
    })

    it('should recalculate when fare types change', () => {
      const { result, rerender } = renderHook(
        ({ fareTypes }) => useFareTypesTableData(fareTypes, '', airlinecode),
        { initialProps: { fareTypes: mockFareTypes } }
      )

      const firstResult = result.current

      const newFareTypes = [...mockFareTypes, {
        cffcode: 'PREM01',
        farename: 'Premium Economy',
        country: { countrycode: 'DE' },
        ranking: 4,
        isactive: true,
        airline: { airlinecode: 'AA' }
      }]

      rerender({ fareTypes: newFareTypes })

      expect(result.current).not.toBe(firstResult)
      expect(result.current).toHaveLength(4)
    })

    it('should recalculate when search term changes', () => {
      const { result, rerender } = renderHook(
        ({ searchTerm }) => useFareTypesTableData(mockFareTypes, searchTerm, airlinecode),
        { initialProps: { searchTerm: '' } }
      )

      expect(result.current).toHaveLength(3)

      rerender({ searchTerm: 'ECO' })

      expect(result.current).toHaveLength(1)
    })

    it('should recalculate when airlinecode changes', () => {
      const fareTypesWithoutAirline = [
        { cffcode: 'ECO01', farename: 'Economy', country: { countrycode: 'US' }, ranking: 1, isactive: true, airline: {} }
      ]

      const { result, rerender } = renderHook(
        ({ code }) => useFareTypesTableData(fareTypesWithoutAirline, '', code),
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
        useFareTypesTableData(mockFareTypes, '', airlinecode)
      )

      const firstOrder = result.current.map(item => item['CFF Code'])

      rerender()
      rerender()

      const lastOrder = result.current.map(item => item['CFF Code'])

      expect(lastOrder).toEqual(firstOrder)
    })
  })
})
