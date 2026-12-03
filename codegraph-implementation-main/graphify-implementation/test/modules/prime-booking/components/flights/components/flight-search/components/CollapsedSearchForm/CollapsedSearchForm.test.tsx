import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { CollapsedSearchForm } from '@/modules/prime-booking/components/flights/components/flight-search/components/CollapsedSearchForm/CollapsedSearchForm'
import { formatCollapsedText } from '@/modules/prime-booking/components/flights/components/flight-search/utils'

const globalActions = { startNewSearch: jest.fn(), startModifySearch: jest.fn(), resetFiltersToDefault: jest.fn(), clearCart: jest.fn(), setCartOpen: jest.fn(), setSelectedFareCardFromCart: jest.fn() }
const newActions = { handleNewSearchClick: jest.fn(), handleModifySearchClick: jest.fn(), setActiveStep: jest.fn() }
const passengerActions = { setPassengerComposerDisabled: jest.fn(), updateLatestPassengerServiceResponseStatus: jest.fn(), setSalesforceAutoFillPassengerId: jest.fn() }

jest.mock('@nevioservicecenter/design-system', () => ({ Button: ({ children, onClick, disabled, testId }: any) => <button data-testid={testId} disabled={disabled} onClick={onClick}>{children}</button>, Icon: () => null }))
jest.mock('@/common/contexts/i18n-context', () => ({ useI18n: () => ({ getHomeLabel: (_: string, fallback: string) => fallback }) }))
jest.mock('@/common/store/globalStore', () => ({ useGlobalStore: () => globalActions }))
jest.mock('@/common/store/store/globalStore', () => ({ useGlobalStore: { getState: () => newActions }, useUiLocked: jest.fn(() => false), BookingStep: { Flights: 'Flights' } }))
jest.mock('@/modules/prime-booking/components/flight-result/stores/store', () => ({ useFlightResultStore: () => ({ reset: jest.fn() }) }))
jest.mock('@/modules/prime-booking/components/cart/stores/cartStore', () => ({ useCartStore: () => ({ resetCartState: jest.fn() }) }))
jest.mock('@/common/hooks/passenger.hooks', () => ({ useCommonPassengerData: () => passengerActions }))
jest.mock('@/modules/prime-booking/components/flights/components/flight-search/utils', () => ({ formatCollapsedText: jest.fn(() => ({ from: 'JFK', to: 'LAX', tripDate: '1 Jan', returnDate: '5 Jan', passengerList: '1 Adult', isRoundTrip: true, isMulticity: false })) }))

describe('CollapsedSearchForm', () => {
  const props = { flightSearch: {}, additionalPassengers: [], secondBoundData: {}, setSearchMode: jest.fn(), setSearchFormCollapsed: jest.fn(), resetForm: jest.fn() } as any

  beforeEach(() => jest.clearAllMocks())

  it('displays collapsed trip details', () => {
    render(<CollapsedSearchForm {...props} />)
    expect(screen.getByTestId('search-info')).toHaveTextContent('JFK')
    expect(screen.getByTestId('search-info')).toHaveTextContent('LAX')
    expect(screen.getByAltText('Round trip')).toBeInTheDocument()
  })

  it('starts a new search and clears passenger composer state', () => {
    render(<CollapsedSearchForm {...props} />)
    fireEvent.click(screen.getByTestId('new-search-button'))
    expect(globalActions.startNewSearch).toHaveBeenCalled()
    expect(newActions.handleNewSearchClick).toHaveBeenCalled()
    expect(passengerActions.setPassengerComposerDisabled).toHaveBeenCalledWith(false)
    expect(passengerActions.updateLatestPassengerServiceResponseStatus).toHaveBeenCalledWith(false)
    expect(passengerActions.setSalesforceAutoFillPassengerId).toHaveBeenCalledWith(null)
  })

  it('switches to modify mode and clears cart related state', () => {
    render(<CollapsedSearchForm {...props} />)
    fireEvent.click(screen.getByTestId('modify-search-button'))
    expect(globalActions.startModifySearch).toHaveBeenCalled()
    expect(props.setSearchMode).toHaveBeenCalledWith('modify')
    expect(props.setSearchFormCollapsed).toHaveBeenCalledWith(false)
    expect(globalActions.clearCart).toHaveBeenCalled()
    expect(newActions.handleModifySearchClick).toHaveBeenCalled()
    expect(globalActions.resetFiltersToDefault).toHaveBeenCalled()
    expect(globalActions.setCartOpen).toHaveBeenCalledWith(false)
    expect(globalActions.setSelectedFareCardFromCart).toHaveBeenCalledWith(null)
    expect(newActions.setActiveStep).toHaveBeenCalledWith('Flights')
  })

  it('renders nothing when collapsed data is unavailable', () => {
    ;(formatCollapsedText as jest.Mock).mockReturnValueOnce(null)

    const { container } = render(<CollapsedSearchForm {...props} />)

    expect(container).toBeEmptyDOMElement()
  })

  it('renders a one-way route without a secondary date', () => {
    ;(formatCollapsedText as jest.Mock).mockReturnValueOnce({
      from: 'JFK', to: 'LAX', tripDate: '1 Jan', returnDate: '',
      passengerList: '1 Adult', isRoundTrip: false, isMulticity: false,
    })

    render(<CollapsedSearchForm {...props} />)

    expect(screen.getByAltText('One way')).toBeInTheDocument()
    expect(screen.queryByText('-')).not.toBeInTheDocument()
  })

  it('renders a complete multi-city second leg and its date', () => {
    ;(formatCollapsedText as jest.Mock).mockReturnValueOnce({
      from: 'JFK', to: 'LAX', tripDate: '1 Jan', returnDate: 'ignored',
      passengerList: '1 Adult', isRoundTrip: false, isMulticity: true,
      secondFrom: 'LAX', secondTo: 'SFO', secondTripDate: '3 Jan',
    })

    render(<CollapsedSearchForm {...props} />)

    expect(screen.getByAltText('Multi-city second leg')).toBeInTheDocument()
    expect(screen.getByTestId('search-info')).toHaveTextContent('SFO')
    expect(screen.getByTestId('search-info')).toHaveTextContent('3 Jan')
  })

  it('does not render an incomplete multi-city second leg', () => {
    ;(formatCollapsedText as jest.Mock).mockReturnValueOnce({
      from: 'JFK', to: 'LAX', tripDate: '1 Jan', returnDate: '',
      passengerList: '1 Adult', isRoundTrip: false, isMulticity: true,
      secondFrom: 'LAX', secondTo: '', secondTripDate: '',
    })

    render(<CollapsedSearchForm {...props} />)

    expect(screen.queryByAltText('Multi-city second leg')).not.toBeInTheDocument()
  })
})