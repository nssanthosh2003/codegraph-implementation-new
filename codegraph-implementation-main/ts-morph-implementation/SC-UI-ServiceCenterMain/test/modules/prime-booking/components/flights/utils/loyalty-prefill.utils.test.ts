import { buildLoyaltyByPassengerTypeFromSearch, buildSortedPassengerLoyaltyFromSearch } from '@/modules/prime-booking/components/flights/utils/loyalty-prefill.utils'

jest.mock('@/modules/prime-booking/components/flights/components/flight-search/stores/store', () => ({
  useFlightSearchStore: {
    getState: jest.fn(),
  },
}))

jest.mock('@/modules/prime-booking/components/flights/components/flight-search/utils', () => ({
  getAvailablePassengerTypes: jest.fn(),
}))

const { useFlightSearchStore } = jest.requireMock('@/modules/prime-booking/components/flights/components/flight-search/stores/store')
const { getAvailablePassengerTypes } = jest.requireMock('@/modules/prime-booking/components/flights/components/flight-search/utils')

describe('loyalty-prefill.utils', () => {
  beforeEach(() => {
    jest.clearAllMocks()

    getAvailablePassengerTypes.mockReturnValue([
      { name: 'Adult', code: 'ADT' },
      { name: 'Child', code: 'CHD' },
    ])

    useFlightSearchStore.getState.mockReturnValue({
      flightSearch: {
        guestType: 'Adult',
        count: 2,
        loyaltyProgram: 'ADT_LOY',
        memberId: 'ADT_001',
      },
      additionalPassengers: [
        { guestType: 'Child', count: 1, loyaltyProgram: '', memberId: '' },
        { guestType: 'Child', count: 1, loyaltyProgram: 'CHD_LOY', memberId: 'CHD_001' },
      ],
      searchPanelData: {},
    })
  })

  it('buildSortedPassengerLoyaltyFromSearch returns per-passenger list sorted by passenger type', () => {
    const result = buildSortedPassengerLoyaltyFromSearch()

    expect(result).toEqual([
      { loyaltyProgram: 'ADT_LOY', memberId: 'ADT_001' },
      { loyaltyProgram: '', memberId: '' },
      { loyaltyProgram: '', memberId: '' },
      { loyaltyProgram: 'CHD_LOY', memberId: 'CHD_001' },
    ])
  })

  it('buildLoyaltyByPassengerTypeFromSearch only keeps entries with loyalty/memberId', () => {
    const result = buildLoyaltyByPassengerTypeFromSearch()

    expect(result).toEqual({
      ADT: { loyaltyProgram: 'ADT_LOY', memberId: 'ADT_001' },
      CHD: { loyaltyProgram: 'CHD_LOY', memberId: 'CHD_001' },
    })
  })

  it('buildLoyaltyByPassengerTypeFromSearch returns empty object when none provided', () => {
    useFlightSearchStore.getState.mockReturnValue({
      flightSearch: {
        guestType: 'Adult',
        count: 1,
        loyaltyProgram: '',
        memberId: '',
      },
      additionalPassengers: [
        { guestType: 'Child', count: 1, loyaltyProgram: '', memberId: '' },
      ],
      searchPanelData: {},
    })

    const result = buildLoyaltyByPassengerTypeFromSearch()
    expect(result).toEqual({})
  })
  
  it('handles empty passenger arrays and unknown passenger types', () => {
    useFlightSearchStore.getState.mockReturnValue({
      flightSearch: { guestType: 'Adult', count: 1, loyaltyProgram: '', memberId: '' },
      additionalPassengers: [],
      searchPanelData: null,
    })
    expect(buildSortedPassengerLoyaltyFromSearch()).toEqual([{ loyaltyProgram: '', memberId: '' }])
    expect(buildLoyaltyByPassengerTypeFromSearch()).toEqual({})

    useFlightSearchStore.getState.mockReturnValue({
      flightSearch: { guestType: 'Unknown', count: 1, loyaltyProgram: 'UNK', memberId: '1' },
      additionalPassengers: [],
    })
    getAvailablePassengerTypes.mockReturnValue([])
    expect(buildSortedPassengerLoyaltyFromSearch()).toEqual([{ loyaltyProgram: 'UNK', memberId: '1' }])
  })

  it('keeps loyalty-only and member-only passenger entries while skipping unmapped types', () => {
    useFlightSearchStore.getState.mockReturnValue({
      flightSearch: { guestType: 'Adult', count: 1, loyaltyProgram: 'ADT_ONLY', memberId: '' },
      additionalPassengers: [
        { guestType: 'Child', count: 1, loyaltyProgram: '', memberId: 'CHD_ONLY' },
        { guestType: 'Unknown', count: 1, loyaltyProgram: 'UNKNOWN_LOY', memberId: 'UNKNOWN_ID' },
      ],
      searchPanelData: {},
    })

    expect(buildLoyaltyByPassengerTypeFromSearch()).toEqual({
      ADT: { loyaltyProgram: 'ADT_ONLY', memberId: '' },
      CHD: { loyaltyProgram: '', memberId: 'CHD_ONLY' },
    })
  })
})
