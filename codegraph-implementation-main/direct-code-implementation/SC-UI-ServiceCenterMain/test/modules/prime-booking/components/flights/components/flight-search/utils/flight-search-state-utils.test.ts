import {
  getSearchState,
  handleModifySearch,
  handleNewSearch,
  initializeSearchState,
  resetSearchData,
} from '@/modules/prime-booking/components/flights/components/flight-search/utils/flight-search-state-utils'
import { useGlobalStore } from '@/common/store/store/globalStore'

jest.mock('@/common/store/store/globalStore', () => ({
  useGlobalStore: {
    getState: jest.fn(),
  },
}))

const getState = useGlobalStore.getState as jest.Mock

describe('flight-search-state-utils', () => {
  const setIsNewSearch = jest.fn()
  const clearConnections = jest.fn()
  const clearPassengers = jest.fn()
  const setCheckoutId = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
    getState.mockReturnValue({
      isNewSearch: false,
      checkoutId: 'checkout-123',
      isSecureFlight: true,
      setIsNewSearch,
      clearConnections,
      clearPassengers,
      setCheckoutId,
    })
  })

  it('starts a new search and clears prior search data', () => {
    handleNewSearch()

    expect(setIsNewSearch).toHaveBeenCalledWith(true)
    expect(clearConnections).toHaveBeenCalledTimes(1)
    expect(clearPassengers).toHaveBeenCalledTimes(1)
  })

  it('switches to modify mode without clearing search data', () => {
    handleModifySearch()

    expect(setIsNewSearch).toHaveBeenCalledWith(false)
    expect(clearConnections).not.toHaveBeenCalled()
    expect(clearPassengers).not.toHaveBeenCalled()
  })

  it('returns the current search state', () => {
    expect(getSearchState()).toEqual({
      isNewSearch: false,
      checkoutId: 'checkout-123',
      isSecureFlight: true,
    })
  })

  it('preserves null checkout IDs in the returned state', () => {
    getState.mockReturnValue({
      isNewSearch: true,
      checkoutId: null,
      isSecureFlight: false,
    })

    expect(getSearchState()).toEqual({
      isNewSearch: true,
      checkoutId: null,
      isSecureFlight: false,
    })
  })

  it('resets all search data and clears the checkout ID', () => {
    resetSearchData()

    expect(setIsNewSearch).toHaveBeenCalledWith(true)
    expect(clearConnections).toHaveBeenCalledTimes(1)
    expect(clearPassengers).toHaveBeenCalledTimes(1)
    expect(setCheckoutId).toHaveBeenCalledWith('')
  })

  it('initializes the application in new-search mode', () => {
    initializeSearchState()

    expect(setIsNewSearch).toHaveBeenCalledWith(true)
    expect(clearConnections).not.toHaveBeenCalled()
    expect(clearPassengers).not.toHaveBeenCalled()
    expect(setCheckoutId).not.toHaveBeenCalled()
  })
})