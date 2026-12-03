import React from 'react'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import MainContentSection from '@/modules/prime-booking/components/order-confirmation/components/MainContent/MainContentSection'

const mockCreatePayment = jest.fn()
const mockRetrieveOrderClient = jest.fn()
const mockMapManageOrderToConfirmation = jest.fn()
const mockSetRetrieveOrderDetails = jest.fn()
const mockSetNewStoreRetrieveOrderDetails = jest.fn()
const mockSetIsPaymentFromCart = jest.fn()
const mockClearPendingAdditions = jest.fn()
const mockClearConfirmedSeat = jest.fn()
const mockClearServices = jest.fn()

var mockLegacyStoreState = {
  locale: 'en-GB',
  setRetrieveOrderDetails: mockSetRetrieveOrderDetails,
}

var mockNewGlobalStoreState = {
  retrieveOrderDetails: { response: { passengers: [{ identityDetails: { lastName: 'Doe' } }] } },
  orderConfirmationSeatSelection: null,
  selectedServices: [],
  locale: 'en-GB',
  isPaymentFromCart: false,
  setIsPaymentFromCart: mockSetIsPaymentFromCart,
  clearPendingAdditions: mockClearPendingAdditions,
  clearConfirmedSeat: mockClearConfirmedSeat,
  clearServices: mockClearServices,
  setRetrieveOrderDetails: mockSetNewStoreRetrieveOrderDetails,
}

var mockUseNewGlobalStore = jest.fn((selector?: (state: typeof mockNewGlobalStoreState) => unknown) => {
  if (selector) {
    return selector(mockNewGlobalStoreState)
  }

  return mockNewGlobalStoreState
}) as jest.Mock & { getState: () => typeof mockNewGlobalStoreState }

mockUseNewGlobalStore.getState = () => mockNewGlobalStoreState

var mockUseCartServiceData = jest.fn(() => ({}))
var mockUseConfirmedSeats = jest.fn(() => undefined)
var mockUseRefundStore = jest.fn((selector?: (state: { system: string }) => unknown) => {
  const state = { system: 'ndc' }
  return selector ? selector(state) : state
})

jest.mock('@/modules/prime-booking/components/order-confirmation/components/MainContent/OverviewTab/OverviewTab', () => ({
  __esModule: true,
  default: ({ orderConfirmation }: { orderConfirmation?: { orderId?: string } }) => (
    <div data-testid="overview-tab">{orderConfirmation?.orderId}</div>
  ),
}))

jest.mock('@/modules/prime-booking/components/order-confirmation/components/PassengerDetails/PassengerDetails', () => ({
  __esModule: true,
  default: ({ orderConfirmation }: { orderConfirmation?: { orderId?: string } }) => (
    <div data-testid="passenger-details-tab">{orderConfirmation?.orderId}</div>
  ),
}))

jest.mock('@/modules/prime-booking/components/order-confirmation/components/Services/Services', () => ({
  __esModule: true,
  default: ({ orderConfirmation }: { orderConfirmation?: { orderId?: string } }) => (
    <div data-testid="services-tab">{orderConfirmation?.orderId}</div>
  ),
}))

jest.mock('@/modules/prime-booking/components/order-confirmation/components/Refund/component/RefundedDataTable', () => ({
  __esModule: true,
  default: ({ cancellationType }: { cancellationType: string }) => (
    <div data-testid="refund-table">{cancellationType}</div>
  ),
}))

jest.mock('@/modules/prime-booking/components/payment-link', () => ({
  PaymentHistory: ({ orderId }: { orderId: string }) => <div data-testid="payment-history">{orderId}</div>,
}))

jest.mock('@/modules/prime-booking/components/payment-link/utils/paymentUtils', () => ({
  createPassengerTabsFromOrder: jest.fn(() => [{ id: 'pax-1', label: 'John Doe' }]),
}))

jest.mock('@/common/components/PayeeDetails', () => ({
  PayeeDetails: ({ onConfirm, totalPayable, currency, orderEmail }: any) => (
    <div data-testid="payee-details">
      <span>{`${currency} ${totalPayable}`}</span>
      <span>{orderEmail}</span>
      <button
        type="button"
        onClick={() => onConfirm({
          firstName: 'John',
          lastName: 'Doe',
          email: 'john@example.com',
          remarks: 'note',
          language: 'en',
          country: 'FI',
          officeId: 'HELAY08AA',
        })}
      >
        Confirm payment
      </button>
    </div>
  ),
}))

jest.mock('@/modules/prime-booking/components/payment-link/hooks/usePaymentActions', () => ({
  usePaymentActions: () => ({ createPayment: mockCreatePayment, isCreating: false }),
}))

jest.mock('@/shared/services/manage-order/manageOrderService', () => ({
  retrieveOrderClient: (...args: unknown[]) => mockRetrieveOrderClient(...args),
}))

jest.mock('@/modules/manage-booking/models/apiMapper', () => ({
  mapManageOrderToConfirmation: (...args: unknown[]) => mockMapManageOrderToConfirmation(...args),
}))

jest.mock('@/common/store/globalStore', () => ({
  useGlobalStore: (selector?: (state: typeof mockLegacyStoreState) => unknown) => {
    if (selector) {
      return selector(mockLegacyStoreState)
    }

    return mockLegacyStoreState
  },
}))

jest.mock('@/common/store/store/globalStore', () => {
  const useGlobalStore = (selector?: (state: typeof mockNewGlobalStoreState) => unknown) => {
    if (selector) {
      return selector(mockNewGlobalStoreState)
    }

    return mockNewGlobalStoreState
  }

  ;(useGlobalStore as typeof useGlobalStore & { getState: () => typeof mockNewGlobalStoreState }).getState = () => mockNewGlobalStoreState

  return {
    useGlobalStore,
    useCartServiceData: () => mockUseCartServiceData(),
    useConfirmedSeats: () => mockUseConfirmedSeats(),
  }
})

jest.mock('@/modules/prime-booking/components/order-confirmation/components/Refund/store/RefundStore', () => ({
  useRefundStore: (selector?: (state: { system: string }) => unknown) => mockUseRefundStore(selector),
}))

jest.mock('@/modules/prime-booking/components/order-confirmation/components/MainContent/MainContentSection.css', () => ({
  flightCard: 'flightCard',
  passengerFlightCard: 'passengerFlightCard',
  paymentFlightCard: 'paymentFlightCard',
  stickyNavContainer: 'stickyNavContainer',
  flightTabsList: 'flightTabsList',
  flightTab: 'flightTab',
  firstFlightTab: 'firstFlightTab',
  activeFlightTab: 'activeFlightTab',
  inactiveFlightTab: 'inactiveFlightTab',
  flightTabText: 'flightTabText',
  activeFlightTabText: 'activeFlightTabText',
  navDividerLine: 'navDividerLine',
  orderStats: 'orderStats',
  statItem: 'statItem',
  statText: 'statText',
  orderStatsActions: 'orderStatsActions',
  modifyInArdButton: 'modifyInArdButton',
  cancelRefundButton: 'cancelRefundButton',
  pssInfoBar: 'pssInfoBar',
  pssInfo: 'pssInfo',
  serviceCard: 'serviceCard',
  RefundCard: 'RefundCard',
  emptyState: 'emptyState',
  emptyStateTitle: 'emptyStateTitle',
}))

jest.mock('@nevioservicecenter/design-system', () => ({
  Icon: ({ variant }: { variant: string }) => <span data-testid={`icon-${variant}`}>{variant}</span>,
  FilterDropdown: () => <div data-testid="filter-dropdown" />,
}))

jest.mock('@/common/lib/currency-formatting', () => ({
  formatCurrency: jest.fn((amount: number | string, currency: string) => `${currency} ${amount}`),
}))

const mockOrderConfirmation = {
  orderId: 'ORDER-123',
  createdTime: '2024-06-01T10:00:00Z',
  paymentStatus: 'Pending',
  passenger: { pax1: {}, pax2: {} },
  primaryContact: { mail: 'john@example.com' },
  sidebarData: {
    priceData: { ToPay: 540 },
    currencyInfo: { actualCurrency: 'EUR' },
  },
  overviewTab: {
    connections: [
      { flightTab: [{ seat: ['12A'] }, { seat: [] }] },
      { flightTab: [{ seat: ['14C', '14D'] }] },
    ],
  },
  servicesTab: {
    services: [{ id: 'meal-1' }, { id: 'bag-1' }],
  },
}

describe('MainContentSection', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockNewGlobalStoreState.retrieveOrderDetails = { response: { passengers: [{ identityDetails: { lastName: 'Doe' } }] } }
    mockNewGlobalStoreState.orderConfirmationSeatSelection = null
    mockNewGlobalStoreState.selectedServices = []
    mockNewGlobalStoreState.isPaymentFromCart = false
    mockRetrieveOrderClient.mockResolvedValue({ id: 'retrieved-order' })
    mockCreatePayment.mockResolvedValue({ ok: true })
    mockMapManageOrderToConfirmation.mockReturnValue({ refreshed: true })
    mockUseCartServiceData.mockReturnValue({})
    mockUseConfirmedSeats.mockReturnValue(undefined)
    mockUseRefundStore.mockImplementation((selector?: (state: { system: string }) => unknown) => {
      const state = { system: 'ndc' }
      return selector ? selector(state) : state
    })
  })

  it('renders the current tab labels and active state', () => {
    render(<MainContentSection orderConfirmation={mockOrderConfirmation as any} navbarTab="Overview" onTabChange={jest.fn()} />)

    expect(screen.getByRole('tab', { name: 'Overview' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tab', { name: 'Seats & Services' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Communications' })).toBeInTheDocument()
  })

  it('shows the empty state when there are no connections for flight-dependent tabs', () => {
    render(
      <MainContentSection
        orderConfirmation={{ ...mockOrderConfirmation, overviewTab: { connections: [] } } as any}
        navbarTab="Overview"
        onTabChange={jest.fn()}
      />,
    )

    expect(screen.getByText('No Flight Details')).toBeInTheDocument()
    expect(screen.getByText('No flight details available')).toBeInTheDocument()
  })

  it('does not show the empty state for the Refund tab without connections', () => {
    render(
      <MainContentSection
        orderConfirmation={{ ...mockOrderConfirmation, overviewTab: { connections: [] } } as any}
        navbarTab="Refund"
        onTabChange={jest.fn()}
      />,
    )

    expect(screen.getByTestId('refund-table')).toBeInTheDocument()
  })

  it('handles click and keyboard navigation across tabs', () => {
    const onTabChange = jest.fn()
    render(<MainContentSection orderConfirmation={mockOrderConfirmation as any} navbarTab="Overview" onTabChange={onTabChange} />)

    fireEvent.click(screen.getByRole('tab', { name: 'Passengers' }))
    expect(onTabChange).toHaveBeenCalledWith('Passengers')

    const overviewTab = screen.getByRole('tab', { name: 'Overview' })
    overviewTab.focus()
    fireEvent.keyDown(overviewTab, { key: 'ArrowRight' })
    expect(screen.getByRole('tab', { name: 'Passengers' })).toHaveFocus()

    fireEvent.keyDown(screen.getByRole('tab', { name: 'Passengers' }), { key: 'End' })
    expect(screen.getByRole('tab', { name: 'Communications' })).toHaveFocus()

    fireEvent.keyDown(screen.getByRole('tab', { name: 'Communications' }), { key: 'Home' })
    expect(screen.getByRole('tab', { name: 'Overview' })).toHaveFocus()
  })

  it('renders computed order statistics outside the Payment tab', () => {
    render(<MainContentSection orderConfirmation={mockOrderConfirmation as any} navbarTab="Overview" onTabChange={jest.fn()} />)

    expect(screen.getByText('2 Travelers')).toBeInTheDocument()
    expect(screen.getByText('2 Bounds , 3 Flights')).toBeInTheDocument()
    expect(screen.getByText('3 Seats')).toBeInTheDocument()
    expect(screen.getByText('2 Services')).toBeInTheDocument()
  })

  it('hides the order statistics row on the Payment tab', () => {
    render(<MainContentSection orderConfirmation={mockOrderConfirmation as any} navbarTab="Payment" onTabChange={jest.fn()} />)

    expect(screen.queryByText('2 Travelers')).not.toBeInTheDocument()
    expect(screen.getByTestId('payment-history')).toHaveTextContent('ORDER-123')
  })

  it('renders the correct child content for Overview, Passengers, SeatsServices and Refund', () => {
    const { rerender } = render(
      <MainContentSection orderConfirmation={mockOrderConfirmation as any} navbarTab="Overview" onTabChange={jest.fn()} />,
    )
    expect(screen.getByTestId('overview-tab')).toHaveTextContent('ORDER-123')

    rerender(<MainContentSection orderConfirmation={mockOrderConfirmation as any} navbarTab="Passengers" onTabChange={jest.fn()} />)
    expect(screen.getByTestId('passenger-details-tab')).toHaveTextContent('ORDER-123')

    rerender(<MainContentSection orderConfirmation={mockOrderConfirmation as any} navbarTab="SeatsServices" onTabChange={jest.fn()} />)
    expect(screen.getByTestId('services-tab')).toHaveTextContent('ORDER-123')

    rerender(<MainContentSection orderConfirmation={mockOrderConfirmation as any} navbarTab="Refund" onTabChange={jest.fn()} />)
    expect(screen.getByTestId('refund-table')).toBeInTheDocument()
  })

  it('renders manage-order actions and disables refund until payment is paid', () => {
    render(
      <MainContentSection
        orderConfirmation={mockOrderConfirmation as any}
        navbarTab="Overview"
        onTabChange={jest.fn()}
        isManageOrderFlow
      />,
    )

    expect(screen.getByRole('link', { name: 'Modify in ARD Web' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Cancel and Refund' })).toBeDisabled()
  })

  it('navigates to Refund from the manage-order action when payment is paid', () => {
    const onTabChange = jest.fn()
    render(
      <MainContentSection
        orderConfirmation={{ ...mockOrderConfirmation, paymentStatus: 'Paid' } as any}
        navbarTab="Overview"
        onTabChange={onTabChange}
        isManageOrderFlow
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Cancel and Refund' }))
    expect(onTabChange).toHaveBeenCalledWith('Refund')
  })

  it('shows the PSS refund warning and default cancellation type', () => {
    mockUseRefundStore.mockImplementation((selector?: (state: { system: string }) => unknown) => {
      const state = { system: 'pss' }
      return selector ? selector(state) : state
    })

    render(<MainContentSection orderConfirmation={mockOrderConfirmation as any} navbarTab="Refund" onTabChange={jest.fn()} />)

    expect(screen.getByRole('alert')).toHaveTextContent('This order cannot be canceled in the Nevio Service Center')
    expect(screen.getByTestId('refund-table')).toHaveTextContent('Cancel and Refund')
  })

  it('renders the payee form when coming from cart and completes the payment refresh flow', async () => {
    const onOrderRefreshed = jest.fn()
    const onTabChange = jest.fn()
    mockNewGlobalStoreState.isPaymentFromCart = true

    render(
      <MainContentSection
        orderConfirmation={mockOrderConfirmation as any}
        navbarTab="Payment"
        onTabChange={onTabChange}
        onOrderRefreshed={onOrderRefreshed}
      />,
    )

    expect(mockSetIsPaymentFromCart).toHaveBeenCalledWith(false)
    expect(screen.getByTestId('payee-details')).toHaveTextContent('EUR 540')

    fireEvent.click(screen.getByRole('button', { name: 'Confirm payment' }))

    await waitFor(() => {
      expect(mockCreatePayment).toHaveBeenCalledTimes(1)
      expect(mockRetrieveOrderClient).toHaveBeenCalledWith('ORDER-123', 'Doe')
      expect(mockSetRetrieveOrderDetails).toHaveBeenCalledWith({ id: 'retrieved-order' })
      expect(mockSetNewStoreRetrieveOrderDetails).toHaveBeenCalledWith({ id: 'retrieved-order' })
      expect(mockClearPendingAdditions).toHaveBeenCalled()
      expect(mockClearConfirmedSeat).toHaveBeenCalled()
      expect(mockClearServices).toHaveBeenCalled()
      expect(onOrderRefreshed).toHaveBeenCalledWith({ refreshed: true })
      expect(onTabChange).toHaveBeenCalledWith('Overview')
    })
  })

  it('logs retrieval errors during payment refresh without throwing', async () => {
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => undefined)
    mockNewGlobalStoreState.isPaymentFromCart = true
    mockRetrieveOrderClient.mockRejectedValue(new Error('retrieve failed'))

    render(<MainContentSection orderConfirmation={mockOrderConfirmation as any} navbarTab="Payment" onTabChange={jest.fn()} />)
    fireEvent.click(screen.getByRole('button', { name: 'Confirm payment' }))

    await waitFor(() => {
      expect(consoleErrorSpy).toHaveBeenCalledWith('❌ [Payment Tab] Error retrieving order details:', expect.any(Error))
    })

    consoleErrorSpy.mockRestore()
  })

  it('logs payment creation errors without throwing', async () => {
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => undefined)
    mockNewGlobalStoreState.isPaymentFromCart = true
    mockCreatePayment.mockRejectedValue(new Error('payment failed'))

    render(<MainContentSection orderConfirmation={mockOrderConfirmation as any} navbarTab="Payment" onTabChange={jest.fn()} />)
    fireEvent.click(screen.getByRole('button', { name: 'Confirm payment' }))

    await waitFor(() => {
      expect(consoleErrorSpy).toHaveBeenCalledWith('❌ [Payment Tab] Error creating payment link:', expect.any(Error))
    })

    consoleErrorSpy.mockRestore()
  })
})
