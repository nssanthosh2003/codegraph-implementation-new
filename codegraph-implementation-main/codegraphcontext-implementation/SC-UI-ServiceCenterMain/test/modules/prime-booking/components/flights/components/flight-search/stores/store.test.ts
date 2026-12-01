import { renderHook, act } from '@testing-library/react'
import { useFlightSearchStore } from '@/modules/prime-booking/components/flights/components/flight-search/stores/store'

jest.mock('@/modules/prime-booking/components/flights/components/flight-search/utils', () => ({
  getAvailablePassengerTypes: jest.fn(() => [{ name: 'Adult (ADT)' }]),
  getFilteredPassengerTypes: jest.fn(() => [{ name: 'Adult (ADT)' }]),
}))

describe('useFlightSearchStore', () => {
  beforeEach(() => {
    // Reset store state before each test
    const state = useFlightSearchStore.getState()
    state.resetForm()
  })

  describe('Initial State', () => {
    it('should have correct initial flight search data', () => {
      const { result } = renderHook(() => useFlightSearchStore())
      
      expect(result.current.flightSearch.from).toBe('')
      expect(result.current.flightSearch.to).toBe('')
      expect(result.current.flightSearch.departureDate).toBe('')
      expect(result.current.flightSearch.returnDate).toBe('')
      expect(result.current.flightSearch.classTypes).toEqual(['Economy'])
      expect(result.current.flightSearch.guestType).toBe('Adult (ADT)')
      expect(result.current.flightSearch.count).toBe(1)
      expect(result.current.flightSearch.isRoundTrip).toBe(true)
      expect(result.current.flightSearch.isMulticity).toBe(false)
    })

    it('should have empty validation errors initially', () => {
      const { result } = renderHook(() => useFlightSearchStore())
      expect(result.current.validationErrors).toEqual([])
    })

    it('should have hasTriedToSubmit as false initially', () => {
      const { result } = renderHook(() => useFlightSearchStore())
      expect(result.current.hasTriedToSubmit).toBe(false)
    })

    it('should have empty additional passengers initially', () => {
      const { result } = renderHook(() => useFlightSearchStore())
      expect(result.current.additionalPassengers).toEqual([])
    })

    it('should have isSearching as false initially', () => {
      const { result } = renderHook(() => useFlightSearchStore())
      expect(result.current.isSearching).toBe(false)
    })

    it('should have null searchError initially', () => {
      const { result } = renderHook(() => useFlightSearchStore())
      expect(result.current.searchError).toBeNull()
    })

    it('should have null searchPanelData initially', () => {
      const { result } = renderHook(() => useFlightSearchStore())
      expect(result.current.searchPanelData).toBeNull()
    })
  })

  describe('updateFlightSearch', () => {
    it('should update from field', () => {
      const { result } = renderHook(() => useFlightSearchStore())

      act(() => {
        result.current.updateFlightSearch('from', 'JFK')
      })

      expect(result.current.flightSearch.from).toBe('JFK')
    })

    it('should update to field', () => {
      const { result } = renderHook(() => useFlightSearchStore())

      act(() => {
        result.current.updateFlightSearch('to', 'LAX')
      })

      expect(result.current.flightSearch.to).toBe('LAX')
    })

    it('should update departureDate field', () => {
      const { result } = renderHook(() => useFlightSearchStore())

      act(() => {
        result.current.updateFlightSearch('departureDate', '2024-01-01')
      })

      expect(result.current.flightSearch.departureDate).toBe('2024-01-01')
    })

    it('should update returnDate field', () => {
      const { result } = renderHook(() => useFlightSearchStore())

      act(() => {
        result.current.updateFlightSearch('returnDate', '2024-01-08')
      })

      expect(result.current.flightSearch.returnDate).toBe('2024-01-08')
    })

    it('should update classTypes field', () => {
      const { result } = renderHook(() => useFlightSearchStore())

      act(() => {
        result.current.updateFlightSearch('classTypes', ['Business'])
      })

      expect(result.current.flightSearch.classTypes).toEqual(['Business'])
    })

    it('should update count field', () => {
      const { result } = renderHook(() => useFlightSearchStore())

      act(() => {
        result.current.updateFlightSearch('count', 2)
      })

      expect(result.current.flightSearch.count).toBe(2)
    })

    it('should update guestType field', () => {
      const { result } = renderHook(() => useFlightSearchStore())

      act(() => {
        result.current.updateFlightSearch('guestType', 'Child (CHD)')
      })

      expect(result.current.flightSearch.guestType).toBe('Child (CHD)')
    })

    it('should update promoCode field', () => {
      const { result } = renderHook(() => useFlightSearchStore())

      act(() => {
        result.current.updateFlightSearch('promoCode', 'PROMO123')
      })

      expect(result.current.flightSearch.promoCode).toBe('PROMO123')
    })

    it('should update discountCode field', () => {
      const { result } = renderHook(() => useFlightSearchStore())

      act(() => {
        result.current.updateFlightSearch('discountCode', 'DISC123')
      })

      expect(result.current.flightSearch.discountCode).toBe('DISC123')
    })

    it('should update loyaltyProgram field', () => {
      const { result } = renderHook(() => useFlightSearchStore())

      act(() => {
        result.current.updateFlightSearch('loyaltyProgram', 'MileagePlus')
      })

      expect(result.current.flightSearch.loyaltyProgram).toBe('MileagePlus')
    })

    it('should update memberId field', () => {
      const { result } = renderHook(() => useFlightSearchStore())

      act(() => {
        result.current.updateFlightSearch('memberId', 'MEMBER123')
      })

      expect(result.current.flightSearch.memberId).toBe('MEMBER123')
    })

    it('should update isRoundTrip field', () => {
      const { result } = renderHook(() => useFlightSearchStore())

      act(() => {
        result.current.updateFlightSearch('isRoundTrip', false)
      })

      expect(result.current.flightSearch.isRoundTrip).toBe(false)
    })

    it('should update isMulticity field', () => {
      const { result } = renderHook(() => useFlightSearchStore())

      act(() => {
        result.current.updateFlightSearch('isMulticity', true)
      })

      expect(result.current.flightSearch.isMulticity).toBe(true)
    })

    it('should adjust infant counts when adult count is increased', () => {
      const { result } = renderHook(() => useFlightSearchStore())

      act(() => {
        result.current.updateFlightSearch('guestType', 'Adult (ADT)')
        result.current.updateFlightSearch('count', 2)
        result.current.addAdditionalPassenger()
        result.current.updateAdditionalPassenger(0, 'guestType', 'Infant (INF)')
        result.current.updateAdditionalPassenger(0, 'count', 2)
      })

      expect(result.current.additionalPassengers[0].count).toBeLessThanOrEqual(2)
    })

    it('should reduce infant count when it exceeds adult count', () => {
      const { result } = renderHook(() => useFlightSearchStore())

      act(() => {
        result.current.updateFlightSearch('guestType', 'Adult (ADT)')
        result.current.updateFlightSearch('count', 1)
        result.current.addAdditionalPassenger()
        result.current.updateAdditionalPassenger(0, 'guestType', 'Infant (INF)')
        result.current.updateAdditionalPassenger(0, 'count', 5)
        // Reduce adult count
        result.current.updateFlightSearch('count', 1)
      })

      const totalInfants = result.current.flightSearch.guestType === 'Infant (INF)' 
        ? result.current.flightSearch.count 
        : 0
      const additionalInfants = result.current.additionalPassengers
        .filter(p => p.guestType === 'Infant (INF)')
        .reduce((sum, p) => sum + p.count, 0)
      
      expect(totalInfants + additionalInfants).toBeLessThanOrEqual(1)
    })

    it('should handle changing main passenger to infant type', () => {
      const { result } = renderHook(() => useFlightSearchStore())

      act(() => {
        result.current.updateFlightSearch('guestType', 'Adult (ADT)')
        result.current.updateFlightSearch('count', 1)
        result.current.addAdditionalPassenger()
        result.current.updateAdditionalPassenger(0, 'guestType', 'Adult (ADT)')
        result.current.updateAdditionalPassenger(0, 'count', 2)
      })

      act(() => {
        result.current.updateFlightSearch('guestType', 'Infant (INF)')
      })

      // Should still be valid state
      expect(result.current.flightSearch.guestType).toBe('Infant (INF)')
    })
  })

  describe('setSearchPanelData', () => {
    it('should set search panel data', () => {
      const { result } = renderHook(() => useFlightSearchStore())
      const mockData = { availablePassengerTypes: ['Adult', 'Child'] }

      act(() => {
        result.current.setSearchPanelData(mockData)
      })

      expect(result.current.searchPanelData).toEqual(mockData)
    })

    it('should not override user selected guestType when setting search panel data', () => {
      const { result } = renderHook(() => useFlightSearchStore())

      act(() => {
        result.current.updateFlightSearch('guestType', 'Child (CHD)')
      })

      const mockData = { availablePassengerTypes: ['Adult', 'Child'] }

      act(() => {
        result.current.setSearchPanelData(mockData)
      })

      // Should keep user selection
      expect(result.current.flightSearch.guestType).toBe('Child (CHD)')
    })
  })

  describe('addAdditionalPassenger', () => {
    it('should add an additional passenger', () => {
      const { result } = renderHook(() => useFlightSearchStore())

      act(() => {
        result.current.addAdditionalPassenger()
      })

      expect(result.current.additionalPassengers).toHaveLength(1)
    })

    it('should add additional passenger with default values', () => {
      const { result } = renderHook(() => useFlightSearchStore())

      act(() => {
        result.current.addAdditionalPassenger()
      })

      expect(result.current.additionalPassengers[0]).toMatchObject({
        count: 1,
        discountCode: '',
        loyaltyProgram: '',
        memberId: '',
      })
      expect(result.current.additionalPassengers[0].guestType).toBeDefined()
    })

    it('should allow multiple additional passengers', () => {
      const { result } = renderHook(() => useFlightSearchStore())

      act(() => {
        result.current.addAdditionalPassenger()
        result.current.addAdditionalPassenger()
        result.current.addAdditionalPassenger()
      })

      expect(result.current.additionalPassengers).toHaveLength(3)
    })
  })

  describe('updateAdditionalPassenger', () => {
    it('should update additional passenger guestType', () => {
      const { result } = renderHook(() => useFlightSearchStore())

      act(() => {
        result.current.addAdditionalPassenger()
        result.current.updateAdditionalPassenger(0, 'guestType', 'Child (CHD)')
      })

      expect(result.current.additionalPassengers[0].guestType).toBe('Child (CHD)')
    })

    it('should update additional passenger count', () => {
      const { result } = renderHook(() => useFlightSearchStore())

      act(() => {
        result.current.addAdditionalPassenger()
        result.current.updateAdditionalPassenger(0, 'count', 3)
      })

      expect(result.current.additionalPassengers[0].count).toBe(3)
    })

    it('should update additional passenger discountCode', () => {
      const { result } = renderHook(() => useFlightSearchStore())

      act(() => {
        result.current.addAdditionalPassenger()
        result.current.updateAdditionalPassenger(0, 'discountCode', 'DISC123')
      })

      expect(result.current.additionalPassengers[0].discountCode).toBe('DISC123')
    })

    it('should update additional passenger loyaltyProgram', () => {
      const { result } = renderHook(() => useFlightSearchStore())

      act(() => {
        result.current.addAdditionalPassenger()
        result.current.updateAdditionalPassenger(0, 'loyaltyProgram', 'Program123')
      })

      expect(result.current.additionalPassengers[0].loyaltyProgram).toBe('Program123')
    })

    it('should update additional passenger memberId', () => {
      const { result } = renderHook(() => useFlightSearchStore())

      act(() => {
        result.current.addAdditionalPassenger()
        result.current.updateAdditionalPassenger(0, 'memberId', 'MEMBER123')
      })

      expect(result.current.additionalPassengers[0].memberId).toBe('MEMBER123')
    })

    it('should handle updating non-existent passenger index gracefully', () => {
      const { result } = renderHook(() => useFlightSearchStore())

      act(() => {
        result.current.updateAdditionalPassenger(5, 'count', 10)
      })

      expect(result.current.additionalPassengers).toHaveLength(0)
    })

    it('should remove passenger if infant count becomes zero after adult reduction', () => {
      const { result } = renderHook(() => useFlightSearchStore())

      act(() => {
        result.current.updateFlightSearch('guestType', 'Adult (ADT)')
        result.current.updateFlightSearch('count', 2)
        result.current.addAdditionalPassenger()
        result.current.updateAdditionalPassenger(0, 'guestType', 'Infant (INF)')
        result.current.updateAdditionalPassenger(0, 'count', 1)
      })

      act(() => {
        result.current.updateFlightSearch('count', 0)
      })

      expect(result.current.additionalPassengers).toHaveLength(0)
    })
  })

  describe('removeAdditionalPassenger', () => {
    it('should remove additional passenger by index', () => {
      const { result } = renderHook(() => useFlightSearchStore())

      act(() => {
        result.current.addAdditionalPassenger()
        result.current.addAdditionalPassenger()
      })

      expect(result.current.additionalPassengers).toHaveLength(2)

      act(() => {
        result.current.removeAdditionalPassenger(0)
      })

      expect(result.current.additionalPassengers).toHaveLength(1)
    })

    it('should remove correct passenger when multiple exist', () => {
      const { result } = renderHook(() => useFlightSearchStore())

      act(() => {
        result.current.addAdditionalPassenger()
        result.current.updateAdditionalPassenger(0, 'memberId', 'MEMBER1')
        result.current.addAdditionalPassenger()
        result.current.updateAdditionalPassenger(1, 'memberId', 'MEMBER2')
      })

      act(() => {
        result.current.removeAdditionalPassenger(0)
      })

      expect(result.current.additionalPassengers[0].memberId).toBe('MEMBER2')
    })
  })

  describe('clearAdditionalPassengers', () => {
    it('should clear all additional passengers', () => {
      const { result } = renderHook(() => useFlightSearchStore())

      act(() => {
        result.current.addAdditionalPassenger()
        result.current.addAdditionalPassenger()
        result.current.addAdditionalPassenger()
      })

      expect(result.current.additionalPassengers).toHaveLength(3)

      act(() => {
        result.current.clearAdditionalPassengers()
      })

      expect(result.current.additionalPassengers).toHaveLength(0)
    })
  })

  describe('swapLocations', () => {
    it('should swap from and to locations', () => {
      const { result } = renderHook(() => useFlightSearchStore())

      act(() => {
        result.current.updateFlightSearch('from', 'JFK')
        result.current.updateFlightSearch('to', 'LAX')
      })

      expect(result.current.flightSearch.from).toBe('JFK')
      expect(result.current.flightSearch.to).toBe('LAX')

      act(() => {
        result.current.swapLocations()
      })

      expect(result.current.flightSearch.from).toBe('LAX')
      expect(result.current.flightSearch.to).toBe('JFK')
    })

    it('should swap empty locations', () => {
      const { result } = renderHook(() => useFlightSearchStore())

      expect(result.current.flightSearch.from).toBe('')
      expect(result.current.flightSearch.to).toBe('')

      act(() => {
        result.current.swapLocations()
      })

      expect(result.current.flightSearch.from).toBe('')
      expect(result.current.flightSearch.to).toBe('')
    })

    it('should swap one empty and one filled location', () => {
      const { result } = renderHook(() => useFlightSearchStore())

      act(() => {
        result.current.updateFlightSearch('from', 'JFK')
      })

      act(() => {
        result.current.swapLocations()
      })

      expect(result.current.flightSearch.from).toBe('')
      expect(result.current.flightSearch.to).toBe('JFK')
    })
  })

  describe('setValidationErrors', () => {
    it('should set validation errors', () => {
      const { result } = renderHook(() => useFlightSearchStore())
      const errors = ['Error 1', 'Error 2']

      act(() => {
        result.current.setValidationErrors(errors)
      })

      expect(result.current.validationErrors).toEqual(errors)
    })

    it('should clear validation errors', () => {
      const { result } = renderHook(() => useFlightSearchStore())

      act(() => {
        result.current.setValidationErrors(['Error 1'])
      })

      act(() => {
        result.current.setValidationErrors([])
      })

      expect(result.current.validationErrors).toEqual([])
    })
  })

  describe('setHasTriedToSubmit', () => {
    it('should set hasTriedToSubmit to true', () => {
      const { result } = renderHook(() => useFlightSearchStore())

      act(() => {
        result.current.setHasTriedToSubmit(true)
      })

      expect(result.current.hasTriedToSubmit).toBe(true)
    })

    it('should set hasTriedToSubmit to false', () => {
      const { result } = renderHook(() => useFlightSearchStore())

      act(() => {
        result.current.setHasTriedToSubmit(true)
      })

      act(() => {
        result.current.setHasTriedToSubmit(false)
      })

      expect(result.current.hasTriedToSubmit).toBe(false)
    })
  })

  describe('setSearching', () => {
    it('should set isSearching to true', () => {
      const { result } = renderHook(() => useFlightSearchStore())

      act(() => {
        result.current.setSearching(true)
      })

      expect(result.current.isSearching).toBe(true)
    })

    it('should set isSearching to false', () => {
      const { result } = renderHook(() => useFlightSearchStore())

      act(() => {
        result.current.setSearching(true)
      })

      act(() => {
        result.current.setSearching(false)
      })

      expect(result.current.isSearching).toBe(false)
    })
  })

  describe('setSearchError', () => {
    it('should set search error', () => {
      const { result } = renderHook(() => useFlightSearchStore())
      const error = 'Search failed'

      act(() => {
        result.current.setSearchError(error)
      })

      expect(result.current.searchError).toBe(error)
    })

    it('should set search error to null', () => {
      const { result } = renderHook(() => useFlightSearchStore())

      act(() => {
        result.current.setSearchError('Error')
      })

      act(() => {
        result.current.setSearchError(null)
      })

      expect(result.current.searchError).toBeNull()
    })
  })

  describe('startNewSearch', () => {
    it('should clear search error when starting new search', () => {
      const { result } = renderHook(() => useFlightSearchStore())

      act(() => {
        result.current.setSearchError('Previous error')
      })

      act(() => {
        result.current.startNewSearch()
      })

      expect(result.current.searchError).toBeNull()
    })
  })

  describe('clearSearch', () => {
    it('should clear search error', () => {
      const { result } = renderHook(() => useFlightSearchStore())

      act(() => {
        result.current.setSearchError('Search error')
      })

      act(() => {
        result.current.clearSearch()
      })

      expect(result.current.searchError).toBeNull()
    })
  })

  describe('resetForm', () => {
    it('should reset all form fields to default values', () => {
      const { result } = renderHook(() => useFlightSearchStore())

      act(() => {
        result.current.updateFlightSearch('from', 'JFK')
        result.current.updateFlightSearch('to', 'LAX')
        result.current.updateFlightSearch('departureDate', '2024-01-01')
        result.current.updateFlightSearch('returnDate', '2024-01-08')
        result.current.updateFlightSearch('count', 3)
      })

      act(() => {
        result.current.resetForm()
      })

      expect(result.current.flightSearch.from).toBe('')
      expect(result.current.flightSearch.to).toBe('')
      expect(result.current.flightSearch.departureDate).toBe('')
      expect(result.current.flightSearch.returnDate).toBe('')
      expect(result.current.flightSearch.count).toBe(1)
      expect(result.current.flightSearch.guestType).toBe('Adult (ADT)')
    })

    it('should clear additional passengers when resetting', () => {
      const { result } = renderHook(() => useFlightSearchStore())

      act(() => {
        result.current.addAdditionalPassenger()
        result.current.addAdditionalPassenger()
      })

      act(() => {
        result.current.resetForm()
      })

      expect(result.current.additionalPassengers).toHaveLength(0)
    })

    it('should clear validation errors when resetting', () => {
      const { result } = renderHook(() => useFlightSearchStore())

      act(() => {
        result.current.setValidationErrors(['Error 1'])
      })

      act(() => {
        result.current.resetForm()
      })

      expect(result.current.validationErrors).toHaveLength(0)
    })

    it('should reset hasTriedToSubmit flag when resetting', () => {
      const { result } = renderHook(() => useFlightSearchStore())

      act(() => {
        result.current.setHasTriedToSubmit(true)
      })

      act(() => {
        result.current.resetForm()
      })

      expect(result.current.hasTriedToSubmit).toBe(false)
    })

    it('should clear search error when resetting', () => {
      const { result } = renderHook(() => useFlightSearchStore())

      act(() => {
        result.current.setSearchError('Error')
      })

      act(() => {
        result.current.resetForm()
      })

      expect(result.current.searchError).toBeNull()
    })

    it('should reset roundTrip and multicity flags', () => {
      const { result } = renderHook(() => useFlightSearchStore())

      act(() => {
        result.current.updateFlightSearch('isRoundTrip', false)
        result.current.updateFlightSearch('isMulticity', true)
      })

      act(() => {
        result.current.resetForm()
      })

      expect(result.current.flightSearch.isRoundTrip).toBe(true)
      expect(result.current.flightSearch.isMulticity).toBe(false)
    })
  })

  describe('getFilteredPassengerTypes', () => {
    it('should return filtered passenger types', () => {
      const { result } = renderHook(() => useFlightSearchStore())

      const filteredTypes = result.current.getFilteredPassengerTypes()

      expect(Array.isArray(filteredTypes)).toBe(true)
    })

    it('should accept optional index parameter', () => {
      const { result } = renderHook(() => useFlightSearchStore())

      const filteredTypes = result.current.getFilteredPassengerTypes(0)

      expect(Array.isArray(filteredTypes)).toBe(true)
    })
  })

  describe('Complex Scenarios', () => {
    it('should handle multiple passenger updates with infant constraint', () => {
      const { result } = renderHook(() => useFlightSearchStore())

      act(() => {
        result.current.updateFlightSearch('guestType', 'Adult (ADT)')
        result.current.updateFlightSearch('count', 2)
      })

      act(() => {
        result.current.addAdditionalPassenger()
        result.current.updateAdditionalPassenger(0, 'guestType', 'Adult (ADT)')
        result.current.updateAdditionalPassenger(0, 'count', 2)
      })

      act(() => {
        result.current.addAdditionalPassenger()
        result.current.updateAdditionalPassenger(1, 'guestType', 'Infant (INF)')
        result.current.updateAdditionalPassenger(1, 'count', 3)
      })

      // Total adults = 4, total infants = 3 (valid)
      const totalAdults = (result.current.flightSearch.guestType === 'Adult (ADT)' ? result.current.flightSearch.count : 0) +
        result.current.additionalPassengers
          .filter(p => p.guestType === 'Adult (ADT)')
          .reduce((sum, p) => sum + p.count, 0)

      const totalInfants = (result.current.flightSearch.guestType === 'Infant (INF)' ? result.current.flightSearch.count : 0) +
        result.current.additionalPassengers
          .filter(p => p.guestType === 'Infant (INF)')
          .reduce((sum, p) => sum + p.count, 0)

      expect(totalAdults).toBe(4)
      expect(totalInfants).toBeLessThanOrEqual(totalAdults)
    })

    it('should maintain valid state through multiple updates', () => {
      const { result } = renderHook(() => useFlightSearchStore())

      act(() => {
        result.current.updateFlightSearch('from', 'JFK')
        result.current.updateFlightSearch('to', 'LAX')
        result.current.updateFlightSearch('departureDate', '2024-01-01')
        result.current.updateFlightSearch('isRoundTrip', true)
        result.current.updateFlightSearch('returnDate', '2024-01-10')
        result.current.updateFlightSearch('count', 2)
        result.current.updateFlightSearch('classTypes', ['Business', 'Economy'])
        result.current.updateFlightSearch('promoCode', 'PROMO')
      })

      // Verify all updates persisted
      expect(result.current.flightSearch.from).toBe('JFK')
      expect(result.current.flightSearch.to).toBe('LAX')
      expect(result.current.flightSearch.departureDate).toBe('2024-01-01')
      expect(result.current.flightSearch.returnDate).toBe('2024-01-10')
      expect(result.current.flightSearch.count).toBe(2)
      expect(result.current.flightSearch.classTypes).toEqual(['Business', 'Economy'])
      expect(result.current.flightSearch.promoCode).toBe('PROMO')
    })

    it('should handle edge case with many passengers', () => {
      const { result } = renderHook(() => useFlightSearchStore())

      act(() => {
        result.current.updateFlightSearch('guestType', 'Adult (ADT)')
        result.current.updateFlightSearch('count', 10)
      })

      act(() => {
        for (let i = 0; i < 10; i++) {
          result.current.addAdditionalPassenger()
          result.current.updateAdditionalPassenger(i, 'guestType', 'Child (CHD)')
        }
      })

      expect(result.current.additionalPassengers).toHaveLength(10)
      expect(result.current.flightSearch.count).toBe(10)
    })

    it('should handle zero passenger edge case', () => {
      const { result } = renderHook(() => useFlightSearchStore())

      act(() => {
        result.current.updateFlightSearch('count', 0)
      })

      expect(result.current.flightSearch.count).toBe(0)
    })
  })
})
