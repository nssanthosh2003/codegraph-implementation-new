import React from 'react'
import { render, screen } from '@testing-library/react'
import { FlightBooking } from '@/modules/prime-booking/components/flight-booking/FlightBooking'
import { useGlobalStore } from '@/common/store/globalStore'
import { useI18n } from '@/common/contexts/i18n-context'
import { useSearchPanelData } from '@/common/hooks/use-search-panel-data'
import { usePrimaryContact, useBookingSteps } from '@/modules/prime-booking/hooks'

jest.mock('@/common/store/globalStore')
jest.mock('@/common/contexts/i18n-context')
jest.mock('@/common/hooks/use-search-panel-data')
jest.mock('@/modules/prime-booking/hooks')
jest.mock('@/common/hooks/passenger.hooks', () => ({
  usePassengerInitializer: jest.fn(() => ({ guestProp: 'mock' })),
  useCommonPassengerData: jest.fn(() => ({
    passengers: [],
    latestPassengerResponse: null,
    latestPassengerResponseStatus: null,
  })),
}))
jest.mock('@/modules/prime-booking/components/passengers-details', () => ({
  PassengerFormComposer: () => <div data-testid="passenger-form" />,
  usePassengers: jest.fn().mockReturnValue([]),
  useLatestPassengerServiceResponse: jest.fn().mockReturnValue(null),
  useLatestPassengerServiceResponseStatus: jest.fn().mockReturnValue(null),
  usePassengerStore: jest.fn().mockReturnValue({ initializePassengersFromAPI: jest.fn() }),
}))
jest.mock('@/modules/prime-booking/components/flights/components/flight-search', () => ({
  FlightSearchForm: (props: any) => (
    <div
      data-testid="flight-search-form"
      data-collapsed={String(props.isSearchFormCollapsed)}
      data-search-mode={props.searchMode}
    />
  ),
}))
jest.mock('@/modules/prime-booking/components/booking-steps', () => ({
  BookingSteps: (props: any) => (
    <div
      data-testid="booking-steps"
      data-flights-enabled={String(!!props.isFlightsEnabled)}
      data-guest-enabled={String(!!props.isGuestDetailsEnabled)}
      data-seat-enabled={String(!!props.isSeatSelectionEnabled)}
      data-services-enabled={String(!!props.isServicesEnabled)}
      data-payment-enabled={String(!!props.isPaymentEnabled)}
      data-order-enabled={String(!!props.isOrderConfirmationEnabled)}
      data-locale={props.locale}
      data-cart-items-count={String((props.cartItems ?? []).length)}
      data-passengers-count={String((props.passengers ?? []).length)}
      data-has-order-details={String(!!props.orderDetails)}
      data-has-checkout-data={String(!!props.checkoutData)}
    />
  ),
}))

const baseStore = {
  flightResults: null,
  bookingStep: 'flights',
  collapsibleSections: { flights: true, guestDetails: false, seat: false, payment: false },
  toggleSection: jest.fn(),
  isSearchFormCollapsed: false,
  isSearching: false,
  orderDetails: null,
  checkoutData: null,
  retrieveOrderDetails: jest.fn(),
  startNewSearch: jest.fn(),
  setSearchFormCollapsed: jest.fn(),
  setSearchMode: jest.fn(),
  searchMode: 'oneway',
  cartItems: [],
  passengers: [],
  isOrderCompleted: false,
  setSearchPanelData: jest.fn(),
  searchError: null,
  isPassengerApiComplete: false,
}

const mockCartItemWithPax = { id: '1', passengerDetails: { name: 'John' } }
const mockCartItemWithoutPax = { id: '2' }

beforeEach(() => {
  jest.clearAllMocks()
  ;(useGlobalStore as unknown as jest.Mock).mockReturnValue(baseStore)
  ;(useI18n as jest.Mock).mockReturnValue({ currentLocale: 'en-US' })
  ;(useSearchPanelData as jest.Mock).mockReturnValue({ searchPanelData: null })
  ;(usePrimaryContact as jest.Mock).mockReturnValue({ phone: '', email: '', address: '' })
  ;(useBookingSteps as jest.Mock).mockReturnValue([])
})

// ─── Group 1: Basic Rendering ─────────────────────────────────────────────────

describe('FlightBooking – basic rendering', () => {
  it('renders without crashing', () => {
    expect(() => render(<FlightBooking activeTab="Flight" />)).not.toThrow()
  })

  it('renders FlightSearchForm', () => {
    render(<FlightBooking activeTab="Flight" />)
    expect(screen.getByTestId('flight-search-form')).toBeInTheDocument()
  })

  it('renders BookingSteps', () => {
    render(<FlightBooking activeTab="Flight" />)
    expect(screen.getByTestId('booking-steps')).toBeInTheDocument()
  })

  it('renders both FlightSearchForm and BookingSteps together', () => {
    render(<FlightBooking activeTab="Flight" />)
    expect(screen.getByTestId('flight-search-form')).toBeInTheDocument()
    expect(screen.getByTestId('booking-steps')).toBeInTheDocument()
  })
})

// ─── Group 2: isFlightsEnabled ────────────────────────────────────────────────

describe('FlightBooking – isFlightsEnabled', () => {
  it('is enabled when flightResults exist and bookingStep is flights', () => {
    ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
      ...baseStore,
      flightResults: { connections: [] },
      bookingStep: 'flights',
    })
    render(<FlightBooking activeTab="Flight" />)
    expect(screen.getByTestId('booking-steps')).toHaveAttribute('data-flights-enabled', 'true')
  })

  it('is enabled when searchError is set', () => {
    ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
      ...baseStore,
      searchError: 'No Flights Found!',
      bookingStep: 'flights',
    })
    render(<FlightBooking activeTab="Flight" />)
    expect(screen.getByTestId('booking-steps')).toHaveAttribute('data-flights-enabled', 'true')
  })

  it('is enabled when isSearching is true', () => {
    ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
      ...baseStore,
      isSearching: true,
      bookingStep: 'flights',
    })
    render(<FlightBooking activeTab="Flight" />)
    expect(screen.getByTestId('booking-steps')).toHaveAttribute('data-flights-enabled', 'true')
  })

  it('is disabled when bookingStep is payment even with flightResults', () => {
    ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
      ...baseStore,
      flightResults: { connections: [] },
      bookingStep: 'payment',
    })
    render(<FlightBooking activeTab="Flight" />)
    expect(screen.getByTestId('booking-steps')).toHaveAttribute('data-flights-enabled', 'false')
  })

  it('is disabled when bookingStep is order-confirmation even with flightResults', () => {
    ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
      ...baseStore,
      flightResults: { connections: [] },
      bookingStep: 'order-confirmation',
    })
    render(<FlightBooking activeTab="Flight" />)
    expect(screen.getByTestId('booking-steps')).toHaveAttribute('data-flights-enabled', 'false')
  })

  it('is disabled when flightResults, searchError and isSearching are all falsy', () => {
    render(<FlightBooking activeTab="Flight" />)
    expect(screen.getByTestId('booking-steps')).toHaveAttribute('data-flights-enabled', 'false')
  })

  it('is enabled when bookingStep is guestDetails and flightResults exist', () => {
    ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
      ...baseStore,
      flightResults: { connections: [] },
      bookingStep: 'guestDetails',
    })
    render(<FlightBooking activeTab="Flight" />)
    expect(screen.getByTestId('booking-steps')).toHaveAttribute('data-flights-enabled', 'true')
  })
})

// ─── Group 3: isGuestDetailsEnabled ──────────────────────────────────────────

describe('FlightBooking – isGuestDetailsEnabled', () => {
  it('is disabled when bookingStep is flights', () => {
    render(<FlightBooking activeTab="Flight" />)
    expect(screen.getByTestId('booking-steps')).toHaveAttribute('data-guest-enabled', 'false')
  })

  it('is enabled when bookingStep is guestDetails and flightResults exist', () => {
    ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
      ...baseStore,
      flightResults: { connections: [] },
      bookingStep: 'guestDetails',
    })
    render(<FlightBooking activeTab="Flight" />)
    expect(screen.getByTestId('booking-steps')).toHaveAttribute('data-guest-enabled', 'true')
  })

  it('is enabled when bookingStep is seat and flightResults exist', () => {
    ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
      ...baseStore,
      flightResults: { connections: [] },
      bookingStep: 'seat',
    })
    render(<FlightBooking activeTab="Flight" />)
    expect(screen.getByTestId('booking-steps')).toHaveAttribute('data-guest-enabled', 'true')
  })

  it('is disabled when flightResults is null', () => {
    ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
      ...baseStore,
      flightResults: null,
      bookingStep: 'guestDetails',
    })
    render(<FlightBooking activeTab="Flight" />)
    expect(screen.getByTestId('booking-steps')).toHaveAttribute('data-guest-enabled', 'false')
  })

  it('is disabled when bookingStep is payment', () => {
    ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
      ...baseStore,
      flightResults: { connections: [] },
      bookingStep: 'payment',
    })
    render(<FlightBooking activeTab="Flight" />)
    expect(screen.getByTestId('booking-steps')).toHaveAttribute('data-guest-enabled', 'false')
  })

  it('is disabled when bookingStep is order-confirmation', () => {
    ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
      ...baseStore,
      flightResults: { connections: [] },
      bookingStep: 'order-confirmation',
    })
    render(<FlightBooking activeTab="Flight" />)
    expect(screen.getByTestId('booking-steps')).toHaveAttribute('data-guest-enabled', 'false')
  })

  it('is enabled when bookingStep is services and flightResults exist', () => {
    ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
      ...baseStore,
      flightResults: { connections: [] },
      bookingStep: 'services',
    })
    render(<FlightBooking activeTab="Flight" />)
    expect(screen.getByTestId('booking-steps')).toHaveAttribute('data-guest-enabled', 'true')
  })
})

// ─── Group 4: isSeatSelectionEnabled ─────────────────────────────────────────

describe('FlightBooking – isSeatSelectionEnabled', () => {
  it('is enabled when bookingStep is seat', () => {
    ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({ ...baseStore, bookingStep: 'seat' })
    render(<FlightBooking activeTab="Flight" />)
    expect(screen.getByTestId('booking-steps')).toHaveAttribute('data-seat-enabled', 'true')
  })

  it('is enabled when bookingStep is services', () => {
    ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({ ...baseStore, bookingStep: 'services' })
    render(<FlightBooking activeTab="Flight" />)
    expect(screen.getByTestId('booking-steps')).toHaveAttribute('data-seat-enabled', 'true')
  })

  it('is disabled when bookingStep is flights', () => {
    render(<FlightBooking activeTab="Flight" />)
    expect(screen.getByTestId('booking-steps')).toHaveAttribute('data-seat-enabled', 'false')
  })

  it('is disabled when bookingStep is guestDetails', () => {
    ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({ ...baseStore, bookingStep: 'guestDetails' })
    render(<FlightBooking activeTab="Flight" />)
    expect(screen.getByTestId('booking-steps')).toHaveAttribute('data-seat-enabled', 'false')
  })

  it('is disabled when bookingStep is payment', () => {
    ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({ ...baseStore, bookingStep: 'payment' })
    render(<FlightBooking activeTab="Flight" />)
    expect(screen.getByTestId('booking-steps')).toHaveAttribute('data-seat-enabled', 'false')
  })
})

// ─── Group 5: isServicesEnabled ──────────────────────────────────────────────

describe('FlightBooking – isServicesEnabled', () => {
  it('is enabled only when bookingStep is services', () => {
    ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({ ...baseStore, bookingStep: 'services' })
    render(<FlightBooking activeTab="Flight" />)
    expect(screen.getByTestId('booking-steps')).toHaveAttribute('data-services-enabled', 'true')
  })

  it('is disabled when bookingStep is seat', () => {
    ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({ ...baseStore, bookingStep: 'seat' })
    render(<FlightBooking activeTab="Flight" />)
    expect(screen.getByTestId('booking-steps')).toHaveAttribute('data-services-enabled', 'false')
  })

  it('is disabled when bookingStep is flights', () => {
    render(<FlightBooking activeTab="Flight" />)
    expect(screen.getByTestId('booking-steps')).toHaveAttribute('data-services-enabled', 'false')
  })

  it('is disabled when bookingStep is guestDetails', () => {
    ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({ ...baseStore, bookingStep: 'guestDetails' })
    render(<FlightBooking activeTab="Flight" />)
    expect(screen.getByTestId('booking-steps')).toHaveAttribute('data-services-enabled', 'false')
  })
})

// ─── Group 6: isPaymentEnabled ────────────────────────────────────────────────

describe('FlightBooking – isPaymentEnabled', () => {
  it('is enabled when bookingStep is payment and isPassengerApiComplete is true', () => {
    ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
      ...baseStore,
      bookingStep: 'payment',
      isPassengerApiComplete: true,
    })
    render(<FlightBooking activeTab="Flight" />)
    expect(screen.getByTestId('booking-steps')).toHaveAttribute('data-payment-enabled', 'true')
  })

  it('is disabled when bookingStep is payment but isPassengerApiComplete is false', () => {
    ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
      ...baseStore,
      bookingStep: 'payment',
      isPassengerApiComplete: false,
    })
    render(<FlightBooking activeTab="Flight" />)
    expect(screen.getByTestId('booking-steps')).toHaveAttribute('data-payment-enabled', 'false')
  })

  it('is disabled when bookingStep is flights regardless of isPassengerApiComplete', () => {
    ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
      ...baseStore,
      bookingStep: 'flights',
      isPassengerApiComplete: true,
    })
    render(<FlightBooking activeTab="Flight" />)
    expect(screen.getByTestId('booking-steps')).toHaveAttribute('data-payment-enabled', 'false')
  })

  it('is disabled when bookingStep is seat regardless of isPassengerApiComplete', () => {
    ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
      ...baseStore,
      bookingStep: 'seat',
      isPassengerApiComplete: true,
    })
    render(<FlightBooking activeTab="Flight" />)
    expect(screen.getByTestId('booking-steps')).toHaveAttribute('data-payment-enabled', 'false')
  })

  it('is disabled when bookingStep is guestDetails even with isPassengerApiComplete true', () => {
    ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
      ...baseStore,
      bookingStep: 'guestDetails',
      isPassengerApiComplete: true,
    })
    render(<FlightBooking activeTab="Flight" />)
    expect(screen.getByTestId('booking-steps')).toHaveAttribute('data-payment-enabled', 'false')
  })
})

// ─── Group 7: isOrderConfirmationEnabled ──────────────────────────────────────

describe('FlightBooking – isOrderConfirmationEnabled', () => {
  it('is enabled when bookingStep is order-confirmation', () => {
    ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
      ...baseStore,
      bookingStep: 'order-confirmation',
    })
    render(<FlightBooking activeTab="Flight" />)
    expect(screen.getByTestId('booking-steps')).toHaveAttribute('data-order-enabled', 'true')
  })

  it('is disabled when bookingStep is flights', () => {
    render(<FlightBooking activeTab="Flight" />)
    expect(screen.getByTestId('booking-steps')).toHaveAttribute('data-order-enabled', 'false')
  })

  it('is disabled when bookingStep is payment', () => {
    ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({ ...baseStore, bookingStep: 'payment' })
    render(<FlightBooking activeTab="Flight" />)
    expect(screen.getByTestId('booking-steps')).toHaveAttribute('data-order-enabled', 'false')
  })

  it('is disabled when bookingStep is seat', () => {
    ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({ ...baseStore, bookingStep: 'seat' })
    render(<FlightBooking activeTab="Flight" />)
    expect(screen.getByTestId('booking-steps')).toHaveAttribute('data-order-enabled', 'false')
  })
})

// ─── Group 8: useBookingSteps params ──────────────────────────────────────────

describe('FlightBooking – useBookingSteps call params', () => {
  it('passes hasOrderConfirmation=true when bookingStep is order-confirmation', () => {
    ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
      ...baseStore,
      bookingStep: 'order-confirmation',
    })
    render(<FlightBooking activeTab="Flight" />)
    expect(useBookingSteps).toHaveBeenCalledWith(
      expect.objectContaining({ hasOrderConfirmation: true })
    )
  })

  it('passes hasOrderConfirmation=false when bookingStep is flights', () => {
    render(<FlightBooking activeTab="Flight" />)
    expect(useBookingSteps).toHaveBeenCalledWith(
      expect.objectContaining({ hasOrderConfirmation: false })
    )
  })

  it('passes cartItemsLength=0 when cartItems is empty', () => {
    render(<FlightBooking activeTab="Flight" />)
    expect(useBookingSteps).toHaveBeenCalledWith(
      expect.objectContaining({ cartItemsLength: 0 })
    )
  })

  it('passes cartItemsLength=2 when cartItems has 2 items', () => {
    ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
      ...baseStore,
      cartItems: [mockCartItemWithPax, mockCartItemWithoutPax],
    })
    render(<FlightBooking activeTab="Flight" />)
    expect(useBookingSteps).toHaveBeenCalledWith(
      expect.objectContaining({ cartItemsLength: 2 })
    )
  })

  it('passes paymentComplete=true when checkoutData is non-null', () => {
    ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
      ...baseStore,
      checkoutData: { confirmation: 'XYZ123' },
    })
    render(<FlightBooking activeTab="Flight" />)
    expect(useBookingSteps).toHaveBeenCalledWith(
      expect.objectContaining({ paymentComplete: true })
    )
  })

  it('passes paymentComplete=false when checkoutData is null', () => {
    render(<FlightBooking activeTab="Flight" />)
    expect(useBookingSteps).toHaveBeenCalledWith(
      expect.objectContaining({ paymentComplete: false })
    )
  })
})

// ─── Group 9: isPaxComplete derivation ────────────────────────────────────────

describe('FlightBooking – isPaxComplete derivation (via useBookingSteps)', () => {
  it('isPaxComplete=false when cartItems is empty', () => {
    render(<FlightBooking activeTab="Flight" />)
    expect(useBookingSteps).toHaveBeenCalledWith(
      expect.objectContaining({ isPaxComplete: false })
    )
  })

  it('isPaxComplete=true when at least one cartItem has passengerDetails', () => {
    ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
      ...baseStore,
      cartItems: [mockCartItemWithPax],
    })
    render(<FlightBooking activeTab="Flight" />)
    expect(useBookingSteps).toHaveBeenCalledWith(
      expect.objectContaining({ isPaxComplete: true })
    )
  })

  it('isPaxComplete=false when cartItems have no passengerDetails', () => {
    ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
      ...baseStore,
      cartItems: [mockCartItemWithoutPax],
    })
    render(<FlightBooking activeTab="Flight" />)
    expect(useBookingSteps).toHaveBeenCalledWith(
      expect.objectContaining({ isPaxComplete: false })
    )
  })
})

// ─── Group 10: Props passed to child components ───────────────────────────────

describe('FlightBooking – props passed to children', () => {
  it('passes locale from useI18n to BookingSteps', () => {
    ;(useI18n as jest.Mock).mockReturnValue({ currentLocale: 'fr-FR' })
    render(<FlightBooking activeTab="Flight" />)
    expect(screen.getByTestId('booking-steps')).toHaveAttribute('data-locale', 'fr-FR')
  })

  it('passes cartItems count to BookingSteps', () => {
    ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
      ...baseStore,
      cartItems: [mockCartItemWithPax, mockCartItemWithoutPax],
    })
    render(<FlightBooking activeTab="Flight" />)
    expect(screen.getByTestId('booking-steps')).toHaveAttribute('data-cart-items-count', '2')
  })

  it('passes passengers count to BookingSteps', () => {
    ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
      ...baseStore,
      passengers: [{ id: 'pax1' }, { id: 'pax2' }],
    })
    render(<FlightBooking activeTab="Flight" />)
    expect(screen.getByTestId('booking-steps')).toHaveAttribute('data-passengers-count', '2')
  })

  it('passes orderDetails presence to BookingSteps', () => {
    ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
      ...baseStore,
      orderDetails: { orderId: 'ORD-001' },
    })
    render(<FlightBooking activeTab="Flight" />)
    expect(screen.getByTestId('booking-steps')).toHaveAttribute('data-has-order-details', 'true')
  })

  it('passes checkoutData presence to BookingSteps', () => {
    ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
      ...baseStore,
      checkoutData: { confirmation: 'ABC' },
    })
    render(<FlightBooking activeTab="Flight" />)
    expect(screen.getByTestId('booking-steps')).toHaveAttribute('data-has-checkout-data', 'true')
  })

  it('passes isSearchFormCollapsed to FlightSearchForm', () => {
    ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
      ...baseStore,
      isSearchFormCollapsed: true,
    })
    render(<FlightBooking activeTab="Flight" />)
    expect(screen.getByTestId('flight-search-form')).toHaveAttribute('data-collapsed', 'true')
  })

  it('passes searchMode to FlightSearchForm', () => {
    ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
      ...baseStore,
      searchMode: 'roundtrip',
    })
    render(<FlightBooking activeTab="Flight" />)
    expect(screen.getByTestId('flight-search-form')).toHaveAttribute('data-search-mode', 'roundtrip')
  })

  it('passes useBookingSteps called with current locale', () => {
    ;(useI18n as jest.Mock).mockReturnValue({ currentLocale: 'de-DE' })
    render(<FlightBooking activeTab="Flight" />)
    expect(useBookingSteps).toHaveBeenCalledWith(
      expect.objectContaining({ locale: 'de-DE' })
    )
  })

  it('usePrimaryContact is called with cartItems from store', () => {
    const cartItems = [mockCartItemWithPax]
    ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({ ...baseStore, cartItems })
    render(<FlightBooking activeTab="Flight" />)
    expect(usePrimaryContact).toHaveBeenCalledWith(cartItems)
  })
})

// ─── Group 11: Edge cases ──────────────────────────────────────────────────────

describe('FlightBooking – edge cases', () => {
  it('all section flags are false when bookingStep is order-confirmation (except order)', () => {
    ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
      ...baseStore,
      bookingStep: 'order-confirmation',
      flightResults: { connections: [] },
    })
    render(<FlightBooking activeTab="Flight" />)
    const steps = screen.getByTestId('booking-steps')
    expect(steps).toHaveAttribute('data-flights-enabled', 'false')
    expect(steps).toHaveAttribute('data-guest-enabled', 'false')
    expect(steps).toHaveAttribute('data-seat-enabled', 'false')
    expect(steps).toHaveAttribute('data-services-enabled', 'false')
    expect(steps).toHaveAttribute('data-payment-enabled', 'false')
    expect(steps).toHaveAttribute('data-order-enabled', 'true')
  })

  it('renders correctly when activeTab is a different value', () => {
    expect(() => render(<FlightBooking activeTab="Hotel" />)).not.toThrow()
    expect(screen.getByTestId('booking-steps')).toBeInTheDocument()
  })

  it('handles null orderDetails without crashing', () => {
    render(<FlightBooking activeTab="Flight" />)
    expect(screen.getByTestId('booking-steps')).toHaveAttribute('data-has-order-details', 'false')
  })
})
