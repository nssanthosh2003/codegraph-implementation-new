import { handleClear, handleCollapse, handleSearch } from '@/modules/prime-booking/components/flights/components/flight-search/utils/flight-search-handlers'

jest.mock('@/modules/prime-booking/components/flights/components/flight-search/utils/flight-search-data-utils', () => ({
  getAvailablePassengerTypes: jest.fn(),
  getSearchedPassengers: jest.fn(),
}))

jest.mock('@/modules/prime-booking/components/flights/utils/flightData', () => ({
  processFlightSearchData: jest.fn(),
}))

jest.mock('@/modules/prime-booking/components/flights/utils/loyalty-prefill.utils', () => ({
  buildLoyaltyByPassengerTypeFromSearch: jest.fn(),
}))

jest.mock('@/common/store/store/globalStore', () => ({
  useGlobalStore: {
    getState: jest.fn(),
  },
}))

const { getAvailablePassengerTypes, getSearchedPassengers } = jest.requireMock('@/modules/prime-booking/components/flights/components/flight-search/utils/flight-search-data-utils')
const { processFlightSearchData } = jest.requireMock('@/modules/prime-booking/components/flights/utils/flightData')
const { buildLoyaltyByPassengerTypeFromSearch } = jest.requireMock('@/modules/prime-booking/components/flights/utils/loyalty-prefill.utils')
const { useGlobalStore: useNewGlobalStore } = jest.requireMock('@/common/store/store/globalStore')

let mockNewStoreState: Record<string, jest.Mock>

describe('flight-search-handlers', () => {
  beforeEach(() => {
    jest.clearAllMocks()

    getAvailablePassengerTypes.mockReturnValue([
      { name: 'Adult', code: 'ADT' },
      { name: 'Child', code: 'CHD' },
    ])

    getSearchedPassengers.mockReturnValue({
      totalPassengers: 2,
    })

    buildLoyaltyByPassengerTypeFromSearch.mockReturnValue({
      ADT: { loyaltyProgram: 'LOY', memberId: '123' },
    })

    mockNewStoreState = {
      setLoyaltyByPassengerType: jest.fn(),
      clearLoyaltyByPassengerType: jest.fn(),
      setIsSearchFormCollapsed: jest.fn(),
    }
    useNewGlobalStore.getState.mockReturnValue(mockNewStoreState)
  })

  it('handleClear clears loyalty map and resets search form state', () => {
    const resetForm = jest.fn()
    const clearAdditionalPassengers = jest.fn()
    const clearSearch = jest.fn()
    const setSearchMode = jest.fn()
    const setHasTriedToSubmit = jest.fn()
    const setValidationErrors = jest.fn()

    handleClear(
      resetForm,
      clearAdditionalPassengers,
      clearSearch,
      setSearchMode,
      setHasTriedToSubmit,
      setValidationErrors,
    )

    expect(mockNewStoreState.clearLoyaltyByPassengerType).toHaveBeenCalledTimes(1)
    expect(resetForm).toHaveBeenCalledTimes(1)
    expect(clearAdditionalPassengers).toHaveBeenCalledTimes(1)
    expect(clearSearch).toHaveBeenCalledTimes(1)
    expect(setSearchMode).toHaveBeenCalledWith('new')
    expect(setHasTriedToSubmit).toHaveBeenCalledWith(false)
    expect(setValidationErrors).toHaveBeenCalledWith([])
  })

  it('handleCollapse collapses the search form', () => {
    const setSearchFormCollapsed = jest.fn()
    handleCollapse(setSearchFormCollapsed)
    expect(setSearchFormCollapsed).toHaveBeenCalledWith(true)
  })

  it('handleSearch sets loyalty map and opens flights section on success', async () => {
    const setHasTriedToSubmit = jest.fn()
    const setSearchError = jest.fn()
    const setSearching = jest.fn()
    const updateFlightSearchParams = jest.fn().mockResolvedValue(undefined)
    const setIsRoundTripSearch = jest.fn()
    const setCurrentTripPhase = jest.fn()
    const setFlightResultOriginalSearchParams = jest.fn()
    const setLastSearchPassengers = jest.fn()
    const setFlightResults = jest.fn()
    const setFlightSearch = jest.fn()
    const setSearchFormCollapsed = jest.fn()
    const setLocale = jest.fn()
    const setSearchedPassengers = jest.fn()
    const setIsSearchFormCollapsed = jest.fn()
    const setCollapsibleSections = jest.fn()

    const globalStoreParam = {
      getState: jest.fn(() => ({
        flightSearchParams: { origin: 'HEL' },
        collapsibleSections: { flights: false },
        setCollapsibleSections,
      })),
    }

    processFlightSearchData.mockResolvedValue({ offers: [{ id: 'offer-1' }] })

    await handleSearch(
      {
        count: 1,
        guestType: 'Adult',
        loyaltyProgram: 'LOY',
        memberId: '123',
        discountCode: '',
        isRoundTrip: false,
        from: 'HEL',
        to: 'LHR',
        departureDate: '2026-07-01',
        returnDate: '',
        classTypes: ['Economy'],
        promoCode: 'PROMO',
      } as any,
      [{ count: 1, guestType: 'Child', loyaltyProgram: '', memberId: '' } as any],
      {},
      {},
      setHasTriedToSubmit,
      () => true,
      setSearchError,
      setSearching,
      (_k, fallback) => fallback,
      updateFlightSearchParams,
      setIsRoundTripSearch,
      setCurrentTripPhase,
      setFlightResultOriginalSearchParams,
      setLastSearchPassengers,
      setFlightResults,
      setFlightSearch,
      setSearchFormCollapsed,
      setLocale,
      setSearchedPassengers,
      globalStoreParam,
    )

    expect(mockNewStoreState.setLoyaltyByPassengerType).toHaveBeenCalledWith({
      ADT: { loyaltyProgram: 'LOY', memberId: '123' },
    })
    expect(setFlightResults).toHaveBeenCalledWith({ offers: [{ id: 'offer-1' }] })
    expect(mockNewStoreState.setIsSearchFormCollapsed).toHaveBeenCalledWith(true)
    expect(setCollapsibleSections).toHaveBeenCalledWith({ flights: true })
    expect(setSearching).toHaveBeenLastCalledWith(false)
  })

  it('handleSearch returns early and sets validation error when form is invalid', async () => {
    const setSearchError = jest.fn()

    await handleSearch(
      {} as any,
      [],
      {},
      {},
      jest.fn(),
      () => false,
      setSearchError,
      jest.fn(),
      (_k, fallback) => fallback,
      jest.fn(),
      jest.fn(),
      jest.fn(),
      jest.fn(),
      jest.fn(),
      jest.fn(),
      jest.fn(),
      jest.fn(),
      jest.fn(),
      jest.fn(),
      { getState: jest.fn(() => ({ collapsibleSections: { flights: true }, toggleSection: jest.fn() })) },
    )

    expect(setSearchError).toHaveBeenCalledWith('Please fill in all required fields')
  })
})
