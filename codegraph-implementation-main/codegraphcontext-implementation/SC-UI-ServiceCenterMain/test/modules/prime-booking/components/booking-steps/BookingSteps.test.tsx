import React from 'react'
import { render, screen, fireEvent, act, waitFor } from '@testing-library/react'
import { BookingSteps } from '@/modules/prime-booking/components/booking-steps/BookingSteps'
import { FlightSearchService } from '@/shared/services/flightSearch'
import { useCommonPassengerData } from '@/common/hooks/passenger.hooks'
import { usePaymentStore } from '@/modules/prime-booking/components/payment-link/stores/paymentStore'
import { processPayeeConfirmation } from '@/shared/services/payment/paymentFlowService'
import { isManageOrderFlowFromState } from '@/modules/prime-booking/components/ancillaries/hooks/useManageOrderFlow'
import { useGlobalStore as useOldGlobalStore } from '@/common/store/globalStore'
import { useGlobalStore as useNewGlobalStore } from '@/common/store/store/globalStore'

// ── Mocks ──────────────────────────────────────────────────────────────────

jest.mock('@/common/contexts/i18n-context', () => ({
  useI18n: () => ({ getHomeLabel: (_key: string, fallback: string) => fallback }),
}))

jest.mock('@/shared/services/flightSearch', () => ({
  FlightSearchService: { searchFlights: jest.fn() },
}))

jest.mock('@/common/components/collapsible-card/collapsible-card', () => ({
  __esModule: true,
  default: () => <div data-testid="collapsible-card" />,
}))

jest.mock('@/modules/prime-booking/components/flights/components/FlightResultLists/FlightResultLists', () => ({
  FlightResultLists: (props: any) => (
    <div data-testid="flight-result-lists" data-connections={props.connections?.length ?? 0}>
      <button onClick={() => props.onConnectionsUpdate([{ id: 'updated' }])}>update-connections</button>
    </div>
  ),
}))

jest.mock('@/modules/prime-booking/components/flights/components/FlightResultFilter/FlightResultFilter', () => ({
  FlightResultFilter: (props: any) => (
    <div data-testid="flight-result-filter">
      <button onClick={() => props.onConnectionChange(1)}>change-connection</button>
      <button onClick={() => props.onFilterChange({ stop: 'nonstop' })}>filter-change</button>
      <button onClick={() => props.onCabinHighlight([{ id: 'c1' }])}>cabin-highlight</button>
      <button onClick={() => props.onStopFilter([{ id: 's1' }])}>stop-filter</button>
      <button onClick={() => props.onTimeWindowFilter(['morning'])}>time-window-filter</button>
      <button onClick={() => props.onArrivalTimeFilter(['evening'])}>arrival-time-filter</button>
      <button onClick={() => props.onDurationFilter('short')}>duration-filter</button>
      <button onClick={() => props.onFareTypeFliter(['flex'])}>fare-type-filter</button>
      <button onClick={() => props.onPriceRangeFilter('low')}>price-range-filter</button>
    </div>
  ),
}))

jest.mock('@/modules/prime-booking/components/passengers-details', () => ({
  PassengerFormComposer: () => <div data-testid="passenger-form-composer" />,
}))

jest.mock('@/common/hooks/passenger.hooks', () => ({
  useCommonPassengerData: jest.fn(),
}))

jest.mock('@/modules/prime-booking/components/order-confirmation/components/OrderConfirmation/order-confirmation', () => ({
  __esModule: true,
  default: (props: any) => (
    <div data-testid="order-confirmation" data-phone={props.phone} data-email={props.email} />
  ),
}))

jest.mock('@/common/components/PayeeDetails', () => ({
  PayeeDetails: (props: any) => (
    <div data-testid="payee-details" data-total={props.totalPayable} data-currency={props.currency}>
      <button onClick={() => props.onConfirm({ name: 'Payee' })}>confirm-payee</button>
      <button onClick={() => props.onClose()}>close-payee</button>
    </div>
  ),
}))

jest.mock('@/modules/prime-booking/components/payment-link/stores/paymentStore', () => ({
  usePaymentStore: jest.fn(),
}))

jest.mock('@/shared/services/payment/paymentFlowService', () => ({
  processPayeeConfirmation: jest.fn(),
}))

const clearEligibilitiesData = jest.fn()
jest.mock('@/modules/prime-booking/components/order-confirmation/components/Refund/store/RefundStore', () => ({
  useRefundStore: { getState: jest.fn(() => ({ clearEligibilitiesData })) },
}))

jest.mock('@/modules/prime-booking/components/ancillaries/Ancillary', () => ({
  __esModule: true,
  default: (props: any) => <div data-testid="ancillary" data-props={JSON.stringify(!!props.seatandservicesProps)} />,
}))

jest.mock('@/modules/prime-booking/components/ancillaries/hooks/useManageOrderFlow', () => ({
  isManageOrderFlowFromState: jest.fn(() => false),
}))

jest.mock('@/modules/prime-booking/components/cart/hooks/useCart', () => ({
  useCart: jest.fn(() => ({ totalPrice: 0, currency: 'USD' })),
}))

jest.mock('@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper', () => ({
  ComponentVisibilityWrapper: ({ children }: any) => <>{children}</>,
}))

jest.mock('@/common/utils/featureUtils', () => ({
  useCurrentFeatureUIID: jest.fn(() => 'feature-1'),
}))

jest.mock('@nevioservicecenter/design-system', () => ({
  Toaster: (props: any) =>
    props.showToaster ? (
      <div data-testid="toaster" data-content={props.content}>
        <button onClick={props.onClose}>close-toaster</button>
      </div>
    ) : null,
}))

jest.mock('@/modules/prime-booking/components/journey-bar', () => ({
  JourneyBar: (props: any) => (
    <div data-testid="journey-bar">
      {props.steps.map((s: any) => (
        <button key={s.key} onClick={() => props.onStepClick(s.key)}>
          {s.label}
        </button>
      ))}
    </div>
  ),
}))

jest.mock('@/common/store/globalStore', () => {
  const state: any = {
    isSearching: false,
    setSearching: jest.fn(),
    flightSearchParams: null,
    setFlightResults: jest.fn(),
    flightResults: null,
    setLocale: jest.fn(),
    setSearchError: jest.fn(),
    getConnections: jest.fn(() => []),
    activeConnectionIndex: 0,
    flightUpdateIndex: 0,
    setActiveConnectionIndex: jest.fn(),
    searchError: null,
    isPassengerApiComplete: false,
    setRetrieveOrderDetails: jest.fn(),
    setCartOpen: jest.fn(),
    clearCart: jest.fn(),
    setLastSearchPassengers: jest.fn(),
    setEditingPassengerKey: jest.fn(),
    setCartItemBeingChanged: jest.fn(),
    setBoundBeingEdited: jest.fn(),
    setBoundsOrderConfig: jest.fn(),
    setCollapsibleSections: jest.fn(),
    bounds: [],
    cartItems: [],
    isCartOpen: false,
    bookingStep: 'flights',
    updateConnection: jest.fn(),
    addConnection: jest.fn(),
    clearConnections: jest.fn(),
  }
  const useGlobalStoreMock: any = jest.fn(() => state)
  useGlobalStoreMock.getState = jest.fn(() => state)
  useGlobalStoreMock.__state = state
  return { useGlobalStore: useGlobalStoreMock }
})

jest.mock('@/common/store/store/globalStore', () => {
  // Mirrors the real BookingStep enum values without pulling in its heavy import chain
  const BookingStep = {
    Flights: 'flights',
    Passengers: 'passengers',
    Seats: 'seats',
    Payment: 'payment',
    OrderConfirmation: 'orderConfirmation',
    ManageOrder: 'manageOrder',
    None: 'none',
  }
  const state: any = {
    activeStep: BookingStep.Flights,
    setActiveStep: jest.fn(),
    checkoutId: 'checkout-1',
    flightUpdate: -1,
    setFlightUpdate: jest.fn(),
    setUiLocked: jest.fn(),
  }
  let subscribeCallback: ((value: number) => void) | null = null
  const useGlobalStoreMock: any = jest.fn((selector?: any) => (selector ? selector(state) : state))
  useGlobalStoreMock.getState = jest.fn(() => state)
  useGlobalStoreMock.subscribe = jest.fn((_selector: any, cb: any) => {
    subscribeCallback = cb
    return jest.fn()
  })
  useGlobalStoreMock.__state = state
  useGlobalStoreMock.__triggerFlightUpdate = (value: number) => subscribeCallback?.(value)
  return { BookingStep, useGlobalStore: useGlobalStoreMock, useUiLocked: jest.fn(() => false) }
})

// ── Test setup helpers ──────────────────────────────────────────────────────

const oldStoreState = (useOldGlobalStore as any).__state
const newStoreMock = useNewGlobalStore as any

const defaultProps = {
  steps: [],
  locale: 'en-US',
  cartItems: [],
  passengers: [],
  flightResults: null,
  isSearchFormCollapsed: true,
  orderDetails: null,
  checkoutData: null,
  retrieveOrderDetails: jest.fn(),
  startNewSearch: jest.fn(),
  guestDetailsProps: {},
  primaryContact: { phone: '111', email: 'a@b.com', address: 'Addr' },
}

const resetOldStore = () => {
  Object.assign(oldStoreState, {
    isSearching: false,
    flightSearchParams: null,
    flightResults: null,
    searchError: null,
    bounds: [],
    cartItems: [],
    isCartOpen: false,
    bookingStep: 'flights',
    getConnections: jest.fn(() => []),
    activeConnectionIndex: 0,
  })
}

const resetNewStore = () => {
  Object.assign(newStoreMock.__state, {
    activeStep: 'flights',
    checkoutId: 'checkout-1',
    flightUpdate: -1,
  })
}

beforeEach(() => {
  jest.clearAllMocks()
  resetOldStore()
  resetNewStore()
  ;(useCommonPassengerData as jest.Mock).mockReturnValue({
    passengers: [],
    latestPassengerResponseStatus: true,
  })
  ;(usePaymentStore as jest.Mock).mockReturnValue({ orderId: 'ORDER-1' })
  ;(isManageOrderFlowFromState as jest.Mock).mockReturnValue(false)
})

describe('BookingSteps', () => {
  it('renders the journey bar at the top when the search form is collapsed', () => {
    render(<BookingSteps {...defaultProps} />)
    expect(screen.getAllByTestId('journey-bar')[0]).toBeInTheDocument()
  })

  it('renders the journey bar at the bottom when the search form is not collapsed', () => {
    render(<BookingSteps {...defaultProps} isSearchFormCollapsed={false} />)
    expect(screen.getByTestId('journey-bar')).toBeInTheDocument()
  })

  it('does not render step content when search form is not collapsed', () => {
    render(<BookingSteps {...defaultProps} isSearchFormCollapsed={false} />)
    expect(screen.queryByTestId('flight-result-lists')).not.toBeInTheDocument()
    expect(screen.queryByTestId('passenger-form-composer')).not.toBeInTheDocument()
  })

  it('shows loading text for flights step while searching', () => {
    Object.assign(oldStoreState, { isSearching: true })
    render(<BookingSteps {...defaultProps} />)
    expect(screen.getByText('Loading flight results...')).toBeInTheDocument()
  })

  it('renders FlightResultLists when not searching on the flights step', () => {
    render(<BookingSteps {...defaultProps} />)
    expect(screen.getByTestId('flight-result-lists')).toBeInTheDocument()
  })

  it('renders FlightResultFilter once connections are persisted from flightResults', () => {
    render(
      <BookingSteps
        {...defaultProps}
        flightResults={{ connections: [{ id: 'c1' }], dataLists: {} }}
      />
    )
    expect(screen.getByTestId('flight-result-filter')).toBeInTheDocument()
  })

  it('handles connection and filter changes from FlightResultFilter and FlightResultLists', () => {
    render(
      <BookingSteps
        {...defaultProps}
        flightResults={{ connections: [{ id: 'c1' }], dataLists: {} }}
      />
    )

    fireEvent.click(screen.getByText('change-connection'))
    expect(oldStoreState.setActiveConnectionIndex).toHaveBeenCalledWith(1)

    fireEvent.click(screen.getByText('filter-change'))
    fireEvent.click(screen.getByText('cabin-highlight'))
    fireEvent.click(screen.getByText('stop-filter'))
    fireEvent.click(screen.getByText('time-window-filter'))
    fireEvent.click(screen.getByText('arrival-time-filter'))
    fireEvent.click(screen.getByText('duration-filter'))
    fireEvent.click(screen.getByText('fare-type-filter'))
    fireEvent.click(screen.getByText('price-range-filter'))

    fireEvent.click(screen.getByText('update-connections'))
    expect(oldStoreState.updateConnection).toHaveBeenCalledWith(0, { id: 'updated' })
  })

  it('renders PassengerFormComposer on the passengers step', () => {
    Object.assign(newStoreMock.__state, { activeStep: 'passengers' })
    render(<BookingSteps {...defaultProps} />)
    expect(screen.getByTestId('passenger-form-composer')).toBeInTheDocument()
  })

  it('renders Ancillary on the seats step with seatandservicesProps', () => {
    Object.assign(newStoreMock.__state, { activeStep: 'seats' })
    render(<BookingSteps {...defaultProps} seatandservicesProps={{ foo: 'bar' }} />)
    const ancillary = screen.getByTestId('ancillary')
    expect(ancillary).toHaveAttribute('data-props', 'true')
  })

  it('renders PayeeDetails on the payment step when orderId and passenger status are present', () => {
    Object.assign(newStoreMock.__state, { activeStep: 'payment' })
    render(<BookingSteps {...defaultProps} />)
    expect(screen.getByTestId('payee-details')).toBeInTheDocument()
  })

  it('does not render PayeeDetails on the payment step when orderId is missing', () => {
    ;(usePaymentStore as jest.Mock).mockReturnValue({ orderId: null })
    Object.assign(newStoreMock.__state, { activeStep: 'payment' })
    render(<BookingSteps {...defaultProps} />)
    expect(screen.queryByTestId('payee-details')).not.toBeInTheDocument()
  })

  it('does not render PayeeDetails when passenger response status is not true', () => {
    ;(useCommonPassengerData as jest.Mock).mockReturnValue({
      passengers: [],
      latestPassengerResponseStatus: false,
    })
    Object.assign(newStoreMock.__state, { activeStep: 'payment' })
    render(<BookingSteps {...defaultProps} />)
    expect(screen.queryByTestId('payee-details')).not.toBeInTheDocument()
  })

  it('renders OrderConfirmation on the order confirmation step', () => {
    Object.assign(newStoreMock.__state, { activeStep: 'orderConfirmation' })
    render(<BookingSteps {...defaultProps} orderDetails={{ id: 'o1' }} />)
    const confirmation = screen.getByTestId('order-confirmation')
    expect(confirmation).toHaveAttribute('data-phone', '111')
    expect(confirmation).toHaveAttribute('data-email', 'a@b.com')
  })

  it('calls setActiveStep when a journey bar step is clicked', () => {
    render(<BookingSteps {...defaultProps} />)
    fireEvent.click(screen.getAllByText('Flights')[0])
    expect(newStoreMock.__state.setActiveStep).toHaveBeenCalledWith('flights')
  })

  it('confirms payee details successfully and navigates to order confirmation', async () => {
    ;(processPayeeConfirmation as jest.Mock).mockImplementation(
      async (_data, _orderId, _created, _setRetrieve, onStep) => {
        onStep('orderConfirmation')
      }
    )
    Object.assign(newStoreMock.__state, { activeStep: 'payment' })
    render(<BookingSteps {...defaultProps} orderDetails={{ creationDateTime: '2024-01-01' }} />)

    fireEvent.click(screen.getByText('confirm-payee'))

    await waitFor(() => {
      expect(processPayeeConfirmation).toHaveBeenCalled()
    })
    expect(newStoreMock.__state.setActiveStep).toHaveBeenCalledWith('orderConfirmation')
  })

  it('does not call processPayeeConfirmation when orderId is missing', async () => {
    ;(usePaymentStore as jest.Mock).mockReturnValue({ orderId: null })
    Object.assign(newStoreMock.__state, { activeStep: 'payment' })
    render(<BookingSteps {...defaultProps} />)

    // PayeeDetails is not rendered without orderId, so directly assert absence
    expect(screen.queryByTestId('payee-details')).not.toBeInTheDocument()
    expect(processPayeeConfirmation).not.toHaveBeenCalled()
  })

  it('shows an error toaster when payee confirmation fails', async () => {
    ;(processPayeeConfirmation as jest.Mock).mockRejectedValue(new Error('Payment failed'))
    Object.assign(newStoreMock.__state, { activeStep: 'payment' })
    render(<BookingSteps {...defaultProps} orderDetails={{ creationDateTime: '2024-01-01' }} />)

    fireEvent.click(screen.getByText('confirm-payee'))

    await waitFor(() => {
      expect(screen.getByTestId('toaster')).toHaveAttribute('data-content', 'Payment failed')
    })
  })

  it('closes the toaster when requested', async () => {
    ;(processPayeeConfirmation as jest.Mock).mockRejectedValue(new Error('Payment failed'))
    Object.assign(newStoreMock.__state, { activeStep: 'payment' })
    render(<BookingSteps {...defaultProps} orderDetails={{ creationDateTime: '2024-01-01' }} />)

    fireEvent.click(screen.getByText('confirm-payee'))
    await waitFor(() => expect(screen.getByTestId('toaster')).toBeInTheDocument())

    fireEvent.click(screen.getByText('close-toaster'))
    expect(screen.queryByTestId('toaster')).not.toBeInTheDocument()
  })

  it('navigates back to seats when payee details is closed', () => {
    Object.assign(newStoreMock.__state, { activeStep: 'payment' })
    render(<BookingSteps {...defaultProps} />)
    fireEvent.click(screen.getByText('close-payee'))
    expect(newStoreMock.__state.setActiveStep).toHaveBeenCalledWith('seats')
  })

  it('fetches flights and updates the store on a successful search', async () => {
    ;(FlightSearchService.searchFlights as jest.Mock).mockResolvedValue({
      connections: [{ departureLocationCode: 'JFK' }],
      dataLists: { location: { JFK: { countryCode: 'US' } } },
    })
    Object.assign(oldStoreState, {
      isSearching: true,
      flightSearchParams: { origin: 'JFK' },
      flightResults: null,
    })

    render(<BookingSteps {...defaultProps} />)

    await waitFor(() => {
      expect(FlightSearchService.searchFlights).toHaveBeenCalledWith({ origin: 'JFK' })
    })
    expect(oldStoreState.setFlightResults).toHaveBeenCalled()
    expect(oldStoreState.setLocale).toHaveBeenCalledWith('en-US')
    expect(oldStoreState.addConnection).toHaveBeenCalled()
    expect(oldStoreState.setSearching).toHaveBeenCalledWith(false)
  })

  it('sets a search error when the flight search fails', async () => {
    ;(FlightSearchService.searchFlights as jest.Mock).mockRejectedValue(new Error('boom'))
    Object.assign(oldStoreState, {
      isSearching: true,
      flightSearchParams: { origin: 'JFK' },
      flightResults: null,
    })

    render(<BookingSteps {...defaultProps} />)

    await waitFor(() => {
      expect(oldStoreState.setSearchError).toHaveBeenCalledWith('No Flights Found!')
    })
    expect(oldStoreState.setSearching).toHaveBeenCalledWith(false)
  })

  it('clears refund eligibility data when leaving the manage-order flow', () => {
    ;(isManageOrderFlowFromState as jest.Mock).mockReturnValue(false)
    render(<BookingSteps {...defaultProps} />)
    expect(clearEligibilitiesData).toHaveBeenCalled()
  })

  it('does not clear refund eligibility data while in the manage-order flow', () => {
    ;(isManageOrderFlowFromState as jest.Mock).mockReturnValue(true)
    render(<BookingSteps {...defaultProps} />)
    expect(clearEligibilitiesData).not.toHaveBeenCalled()
  })

  it('reacts to a flightUpdate change by opening the flights step', () => {
    jest.useFakeTimers()
    Object.assign(oldStoreState, { bookingStep: 'flights' })
    render(<BookingSteps {...defaultProps} />)

    act(() => {
      newStoreMock.__triggerFlightUpdate(2)
    })

    expect(newStoreMock.__state.setActiveStep).toHaveBeenCalledWith('flights')
    expect(oldStoreState.setActiveConnectionIndex).toHaveBeenCalledWith(2)

    act(() => {
      jest.advanceTimersByTime(100)
    })
    expect(newStoreMock.__state.setFlightUpdate).toHaveBeenCalledWith(-1)
    jest.useRealTimers()
  })

  it('skips resetting navigation when currently on the passenger-details step', () => {
    Object.assign(oldStoreState, { bookingStep: 'passenger-details' })
    render(<BookingSteps {...defaultProps} />)

    act(() => {
      newStoreMock.__triggerFlightUpdate(1)
    })

    expect(newStoreMock.__state.setFlightUpdate).toHaveBeenCalledWith(-1)
    expect(newStoreMock.__state.setActiveStep).not.toHaveBeenCalledWith('flights')
  })
})
