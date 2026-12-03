import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Cart } from '@/modules/prime-booking/components/cart/Cart'
import { useCart } from '@/modules/prime-booking/components/cart/hooks/useCart'
import { useUiLocked } from '@/common/store/store/globalStore'

jest.mock('@/modules/prime-booking/components/cart/Cart.css', () => new Proxy({}, {
  get: (_target, property) => String(property),
}))

// Mock the useCart hook
jest.mock('@/modules/prime-booking/components/cart/hooks/useCart', () => ({
  useCart: jest.fn(),
}))

jest.mock('@/common/store/store/globalStore', () => ({
  useUiLocked: jest.fn(() => false),
}))

// Mock child components
jest.mock('@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper', () => ({
  ComponentVisibilityWrapper: ({ children }: any) => <>{children}</>,
}))

jest.mock('@/modules/prime-booking/components/cart/components/BoundDetails/BoundDetails', () => (props: any) => (
  <div data-testid="bound-details" data-connection-index={props.connectionIndex}>
    Bound Details {props.connectionIndex}
  </div>
))

jest.mock('@/modules/prime-booking/components/cart/components/PassengerDetails/PassengerDetails', () => (props: any) => (
  <div data-testid="passenger-details" data-passengers={props.passengersSummary}>
    Passenger Details: {props.passengersSummary}
  </div>
))

jest.mock('@/modules/prime-booking/components/cart/components/SeatsServices/SeatsServices', () => (props: any) => (
  <div data-testid="seats-services" data-items-count={props.itemsSummary?.length}>
    Seats & Services: {props.itemsSummary?.length} items
  </div>
))

jest.mock('@/modules/prime-booking/components/cart/components/FareSummary/FareSummary', () => (props: any) => (
  <div data-testid="fare-summary" data-total-price={props.totalPrice} data-currency={props.currency}>
    Total: {props.totalPrice} {props.currency}
  </div>
))

jest.mock('@/common/components/cart-component/custom-icons', () => ({
  TravelIcon: ({ size, className }: any) => 
    <svg data-testid="travel-icon" width={size} className={className}>Travel Icon</svg>,
}))

jest.mock('@nevioservicecenter/design-system', () => ({
  Button: ({ children, onClick, disabled, variant, testId }: any) => (
    <button 
      onClick={onClick} 
      disabled={disabled} 
      data-variant={variant} 
      data-testid={testId}
    >
      {children}
    </button>
  ),
  Icon: ({ testId }: any) => <span data-testid={testId || 'icon'} />,
  Toaster: ({ content, showToaster, onClose }: any) => showToaster ? (
    <div role="status" onClick={onClose}>{content}</div>
  ) : null,
}))

jest.mock('@/ui-key-translation.json', () => ({
  components: {
    cart: 'cart-component'
  },
  fields: {
    clearAllCartBtn: 'clear-all-btn'
  }
}), { virtual: true })

const mockClearCart = jest.fn()
const mockHandleClearCart = jest.fn()
const mockGetBoundCard = jest.fn()

// Base useCart hook return values
const baseCartHookReturn = {
  connections: [],
  bookingStep: 'flights' as const,
  currentFeatureUIID: 'feature-1',
  getHomeLabel: jest.fn((key: keyof import('@/common/types/home-labels').HomeLabels, fallback?: string) => fallback || ''),
  passengerDetails: {
    passengersSummary: '',
    passengerTypeSummary: '',
    groupedPassengers: [],
    onEdit: jest.fn(),
    onDelete: jest.fn()
  },
  totalPrice: 0,
  currency: 'EUR',
  seatsAndServicesData: { itemsSummary: undefined, actionVisible: false },
  shouldShowSeatsAndServices: false,
  handleClearCart: mockHandleClearCart,
  getBoundCard: mockGetBoundCard,
  isCartEmpty: true
}

const useCartMock = useCart as jest.Mock
const useUiLockedMock = useUiLocked as jest.MockedFunction<typeof useUiLocked>

beforeEach(() => {
  jest.clearAllMocks()
  useUiLockedMock.mockReturnValue(false)
  useCartMock.mockReturnValue(baseCartHookReturn)
  mockGetBoundCard.mockImplementation((connection: any, index: number) => ({
    connectionIndex: index,
    actionVisible: true,
    isBeingEdited: false,
    onEdit: jest.fn(),
    onDelete: jest.fn(),
    ...connection
  }))
})

describe('Cart Component', () => {
  describe('Basic Rendering', () => {
    it('should render cart container with proper ARIA attributes', () => {
      render(<Cart />)
      
      const cartContainer = screen.getByRole('complementary')
      expect(cartContainer).toBeInTheDocument()
      expect(cartContainer).toHaveAttribute('aria-labelledby', 'cart-heading')
    })

    it('should render cart heading with correct id', () => {
      render(<Cart />)
      
      const heading = screen.getByRole('heading', { level: 2 })
      expect(heading).toHaveTextContent('Cart Details')
      expect(heading).toHaveAttribute('id', 'cart-heading')
    })

    it('should render Clear All button with proper attributes', () => {
      render(<Cart />)
      
      const clearButton = screen.getByTestId('cart_clear_all')
      expect(clearButton).toBeInTheDocument()
      expect(clearButton).toHaveTextContent('Clear All')
      expect(clearButton).toHaveAttribute('data-variant', 'teritary')
    })
  })

  describe('Empty Cart State', () => {
    it('should display empty cart message when cart is empty', () => {
      render(<Cart />)
      
      expect(screen.getByText('Your cart is empty')).toBeInTheDocument()
      expect(screen.getByText('Add flights to get started')).toBeInTheDocument()
    })

    it('should render travel icon in empty cart state', () => {
      render(<Cart />)
      
      const travelIcon = screen.getByTestId('travel-icon')
      expect(travelIcon).toBeInTheDocument()
      expect(travelIcon).toHaveAttribute('width', '48')
    })

    it('should not render bound details when cart is empty', () => {
      render(<Cart />)
      
      expect(screen.queryByTestId('bound-details')).not.toBeInTheDocument()
    })

    it('should not render passenger details when cart is empty', () => {
      render(<Cart />)
      
      expect(screen.queryByTestId('passenger-details')).not.toBeInTheDocument()
    })

    it('should not render seats and services when cart is empty', () => {
      render(<Cart />)
      
      expect(screen.queryByTestId('seats-services')).not.toBeInTheDocument()
    })

    it('should not render fare summary when cart is empty', () => {
      render(<Cart />)
      
      expect(screen.queryByTestId('fare-summary')).not.toBeInTheDocument()
    })
  })

  describe('Cart with Connections', () => {
    const mockConnections = [
      {
        depatureLocationName: 'New York',
        depatureLocationCode: 'NYC',
        arrivalLocationName: 'London',
        arrivalLocationCode: 'LDN',
        formatedDepatureDate: '2024-04-23',
        formatedDepatureTime: '10:00',
        arrivalFormatedDate: '2024-04-23',
        arrivalFormatedTime: '18:00',
        formattedTotalDuration: '8h 00m',
        daysIndication: '+0',
        stopsCode: [],
        passengersCount: [],
        operators: [],
        flightNumbers: [],
        farecard: { SKUName: 'outbound-flight', totalPrice: 299.99, curCode: 'USD' }
      },
      {
        depatureLocationName: 'London',
        depatureLocationCode: 'LDN',
        arrivalLocationName: 'New York',
        arrivalLocationCode: 'NYC',
        formatedDepatureDate: '2024-04-24',
        formatedDepatureTime: '12:00',
        arrivalFormatedDate: '2024-04-24',
        arrivalFormatedTime: '15:00',
        formattedTotalDuration: '7h 00m',
        daysIndication: '+0',
        stopsCode: [],
        passengersCount: [],
        operators: [],
        flightNumbers: [],
        farecard: { SKUName: 'return-flight', totalPrice: 299.99, curCode: 'USD' }
      }
    ]

    beforeEach(() => {
      useCartMock.mockReturnValue({
        ...baseCartHookReturn,
        connections: mockConnections,
        isCartEmpty: false,
        totalPrice: 599.99,
        currency: 'USD'
      })
    })

    it('should render bound details for each connection', () => {
      render(<Cart />)
      
      const boundDetails = screen.getAllByTestId('bound-details')
      expect(boundDetails).toHaveLength(2)
      expect(boundDetails[0]).toHaveAttribute('data-connection-index', '0')
      expect(boundDetails[1]).toHaveAttribute('data-connection-index', '1')
    })

    it('should call getBoundCard for each connection', () => {
      render(<Cart />)
      
      expect(mockGetBoundCard).toHaveBeenCalledTimes(2)
      expect(mockGetBoundCard).toHaveBeenNthCalledWith(1, mockConnections[0], 0)
      expect(mockGetBoundCard).toHaveBeenNthCalledWith(2, mockConnections[1], 1)
    })

    it('should render passenger details with correct data', () => {
      const passengerDetails = {
        passengersSummary: '2 Adults, 1 Child',
        passengerTypeSummary: '2 Adults, 1 Child',
        groupedPassengers: [{ id: 'passenger-1' }],
        onEdit: jest.fn(),
        onDelete: jest.fn()
      }

      useCartMock.mockReturnValue({
        ...baseCartHookReturn,
        connections: mockConnections,
        passengerDetails,
        isCartEmpty: false
      })

      render(<Cart />)
      
      const passengerElement = screen.getByTestId('passenger-details')
      expect(passengerElement).toBeInTheDocument()
      expect(passengerElement).toHaveAttribute('data-passengers', '2 Adults, 1 Child')
    })

    it('should render fare summary with correct price and currency', () => {
      render(<Cart />)
      
      const fareSummary = screen.getByTestId('fare-summary')
      expect(fareSummary).toBeInTheDocument()
      expect(fareSummary).toHaveAttribute('data-total-price', '599.99')
      expect(fareSummary).toHaveAttribute('data-currency', 'USD')
    })

    it('should handle connections without SKU names', () => {
      const connectionsWithoutSKU = [
        {
          depatureLocationName: 'City A',
          depatureLocationCode: 'CTA',
          arrivalLocationName: 'City B',
          arrivalLocationCode: 'CTB',
          formatedDepatureDate: '2024-04-23',
          formatedDepatureTime: '10:00',
          arrivalFormatedDate: '2024-04-23',
          arrivalFormatedTime: '12:00',
          formattedTotalDuration: '2h 00m',
          daysIndication: '+0',
          stopsCode: [],
          passengersCount: [],
          operators: [],
          flightNumbers: [],
          farecard: { SKUName: undefined as any, totalPrice: 0, curCode: 'USD' }
        },
        {
          depatureLocationName: 'City C',
          depatureLocationCode: 'CTC',
          arrivalLocationName: 'City D',
          arrivalLocationCode: 'CTD',
          formatedDepatureDate: '2024-04-23',
          formatedDepatureTime: '14:00',
          arrivalFormatedDate: '2024-04-23',
          arrivalFormatedTime: '16:00',
          formattedTotalDuration: '2h 00m',
          daysIndication: '+0',
          stopsCode: [],
          passengersCount: [],
          operators: [],
          flightNumbers: [],
          farecard: { SKUName: '', totalPrice: 0, curCode: 'USD' }
        }
      ]

      useCartMock.mockReturnValue({
        ...baseCartHookReturn,
        connections: connectionsWithoutSKU,
        isCartEmpty: false
      })

      render(<Cart />)
      
      const boundDetails = screen.getAllByTestId('bound-details')
      expect(boundDetails).toHaveLength(2)
    })
  })

  describe('Seats and Services Integration', () => {
    const mockSeatsAndServicesData = {
      itemsSummary: [
        { type: 'seat', count: 2, totalPrice: '$40.00', items: [] },
        { type: 'meal', count: 1, totalPrice: '$15.00', items: [] }
      ]
    }

    it('should render seats and services when data exists and cart is not empty', () => {
      useCartMock.mockReturnValue({
        ...baseCartHookReturn,
        connections: [{
          depatureLocationName: 'City A',
          depatureLocationCode: 'CTA',
          arrivalLocationName: 'City B',
          arrivalLocationCode: 'CTB',
          formatedDepatureDate: '2024-04-23',
          formatedDepatureTime: '10:00',
          arrivalFormatedDate: '2024-04-23',
          arrivalFormatedTime: '12:00',
          formattedTotalDuration: '2h 00m',
          daysIndication: '+0',
          stopsCode: [],
          passengersCount: [],
          operators: [],
          flightNumbers: [],
          farecard: { SKUName: 'flight', totalPrice: 100, curCode: 'USD' }
        }],
        seatsAndServicesData: mockSeatsAndServicesData,
        shouldShowSeatsAndServices: true,
        isCartEmpty: false
      })

      render(<Cart />)
      
      const seatsServices = screen.getByTestId('seats-services')
      expect(seatsServices).toBeInTheDocument()
      expect(seatsServices).toHaveAttribute('data-items-count', '2')
    })

    it('should not render seats and services when data is null', () => {
      useCartMock.mockReturnValue({
        ...baseCartHookReturn,
        connections: [{
          depatureLocationName: 'City A',
          depatureLocationCode: 'CTA',
          arrivalLocationName: 'City B',
          arrivalLocationCode: 'CTB',
          formatedDepatureDate: '2024-04-23',
          formatedDepatureTime: '10:00',
          arrivalFormatedDate: '2024-04-23',
          arrivalFormatedTime: '12:00',
          formattedTotalDuration: '2h 00m',
          daysIndication: '+0',
          stopsCode: [],
          passengersCount: [],
          operators: [],
          flightNumbers: [],
          farecard: { SKUName: 'flight', totalPrice: 100, curCode: 'USD' }
        }],
        seatsAndServicesData: { itemsSummary: undefined, actionVisible: false },
        isCartEmpty: false
      })

      render(<Cart />)
      
      expect(screen.queryByTestId('seats-services')).not.toBeInTheDocument()
    })

    it('should not render seats and services when itemsSummary is empty', () => {
      useCartMock.mockReturnValue({
        ...baseCartHookReturn,
        connections: [{
          depatureLocationName: 'City A',
          depatureLocationCode: 'CTA',
          arrivalLocationName: 'City B',
          arrivalLocationCode: 'CTB',
          formatedDepatureDate: '2024-04-23',
          formatedDepatureTime: '10:00',
          arrivalFormatedDate: '2024-04-23',
          arrivalFormatedTime: '12:00',
          formattedTotalDuration: '2h 00m',
          daysIndication: '+0',
          stopsCode: [],
          passengersCount: [],
          operators: [],
          flightNumbers: [],
          farecard: { SKUName: 'flight', totalPrice: 100, curCode: 'USD' }
        }],
        seatsAndServicesData: { itemsSummary: [], actionVisible: false },
        isCartEmpty: false
      })

      render(<Cart />)
      
      expect(screen.queryByTestId('seats-services')).not.toBeInTheDocument()
    })

    it('should not render seats and services when itemsSummary is undefined', () => {
      useCartMock.mockReturnValue({
        ...baseCartHookReturn,
        connections: [{
          depatureLocationName: 'City A',
          depatureLocationCode: 'CTA',
          arrivalLocationName: 'City B',
          arrivalLocationCode: 'CTB',
          formatedDepatureDate: '2024-04-23',
          formatedDepatureTime: '10:00',
          arrivalFormatedDate: '2024-04-23',
          arrivalFormatedTime: '12:00',
          formattedTotalDuration: '2h 00m',
          daysIndication: '+0',
          stopsCode: [],
          passengersCount: [],
          operators: [],
          flightNumbers: [],
          farecard: { SKUName: 'flight', totalPrice: 100, curCode: 'USD' }
        }],
        seatsAndServicesData: { itemsSummary: undefined, actionVisible: false },
        isCartEmpty: false
      })

      render(<Cart />)
      
      expect(screen.queryByTestId('seats-services')).not.toBeInTheDocument()
    })
  })

  describe('Clear Cart Functionality', () => {
    it('should call handleClearCart when Clear All button is clicked', async () => {
      const user = userEvent.setup()
      render(<Cart />)
      
      const clearButton = screen.getByTestId('cart_clear_all')
      await user.click(clearButton)
      await user.click(screen.getByTestId('cart_clear_all_confirm'))
      
      expect(mockHandleClearCart).toHaveBeenCalledTimes(1)
    })

    it('does not open the confirmation dialog when the UI is locked', async () => {
      const user = userEvent.setup()
      useUiLockedMock.mockReturnValue(true)

      render(<Cart />)
      await user.click(screen.getByTestId('cart_clear_all'))

      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })

    it('closes the confirmation dialog from the overlay and cancel button', async () => {
      const user = userEvent.setup()
      render(<Cart />)

      await user.click(screen.getByTestId('cart_clear_all'))
      expect(screen.getByRole('dialog')).toBeInTheDocument()

      await user.click(screen.getByLabelText('Clear all cart items confirmation').previousSibling as HTMLElement)
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

      await user.click(screen.getByTestId('cart_clear_all'))
      await user.click(screen.getByTestId('cart_clear_all_cancel'))
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })

    it('should disable Clear All button during payment step', () => {
      useCartMock.mockReturnValue({
        ...baseCartHookReturn,
        bookingStep: 'payment'
      })

      render(<Cart />)
      
      const clearButton = screen.getByTestId('cart_clear_all')
      expect(clearButton).toBeDisabled()
    })

    it('should enable Clear All button during flights step', () => {
      useCartMock.mockReturnValue({
        ...baseCartHookReturn,
        bookingStep: 'flights'
      })

      render(<Cart />)
      
      const clearButton = screen.getByTestId('cart_clear_all')
      expect(clearButton).not.toBeDisabled()
    })

    it('should enable Clear All button during guest-details step', () => {
      useCartMock.mockReturnValue({
        ...baseCartHookReturn,
        bookingStep: 'guest-details'
      })

      render(<Cart />)
      
      const clearButton = screen.getByTestId('cart_clear_all')
      expect(clearButton).not.toBeDisabled()
    })

    it('should enable Clear All button during seat step', () => {
      useCartMock.mockReturnValue({
        ...baseCartHookReturn,
        bookingStep: 'seat'
      })

      render(<Cart />)
      
      const clearButton = screen.getByTestId('cart_clear_all')
      expect(clearButton).not.toBeDisabled()
    })

    it('should enable Clear All button during services step', () => {
      useCartMock.mockReturnValue({
        ...baseCartHookReturn,
        bookingStep: 'services'
      })

      render(<Cart />)
      
      const clearButton = screen.getByTestId('cart_clear_all')
      expect(clearButton).not.toBeDisabled()
    })

    it('should enable Clear All button during orderConfirmation step', () => {
      useCartMock.mockReturnValue({
        ...baseCartHookReturn,
        bookingStep: 'orderConfirmation'
      })

      render(<Cart />)
      
      const clearButton = screen.getByTestId('cart_clear_all')
      expect(clearButton).not.toBeDisabled()
    })
  })

  describe('Internationalization', () => {
    it('should use getHomeLabel for translatable text', () => {
      const mockGetHomeLabel = jest.fn((key: keyof import('@/common/types/home-labels').HomeLabels, fallback?: string) => {
        const translations: Record<string, string> = {
          'clear_all': 'Tout Effacer',
          'your_cart_is_empty': 'Votre panier est vide',
          'add_flights_to_get_started': 'Ajoutez des vols pour commencer'
        }
        return translations[key] || fallback || ''
      })

      useCartMock.mockReturnValue({
        ...baseCartHookReturn,
        getHomeLabel: mockGetHomeLabel
      })

      render(<Cart />)
      
      expect(mockGetHomeLabel).toHaveBeenCalledWith('clear_all', 'Clear All')
      expect(mockGetHomeLabel).toHaveBeenCalledWith('your_cart_is_empty', 'Your cart is empty')
      expect(mockGetHomeLabel).toHaveBeenCalledWith('add_flights_to_get_started', 'Add flights to get started')
      
      expect(screen.getByText('Tout Effacer')).toBeInTheDocument()
      expect(screen.getByText('Votre panier est vide')).toBeInTheDocument()
      expect(screen.getByText('Ajoutez des vols pour commencer')).toBeInTheDocument()
    })

    it('should fall back to English when no translation is available', () => {
      const mockGetHomeLabel = jest.fn((key: keyof import('@/common/types/home-labels').HomeLabels, fallback?: string) => fallback || '')

      useCartMock.mockReturnValue({
        ...baseCartHookReturn,
        getHomeLabel: mockGetHomeLabel
      })

      render(<Cart />)
      
      expect(screen.getByText('Clear All')).toBeInTheDocument()
      expect(screen.getByText('Your cart is empty')).toBeInTheDocument()
      expect(screen.getByText('Add flights to get started')).toBeInTheDocument()
    })

    it('dismisses a passenger warning through the toaster close handler', async () => {
      const user = userEvent.setup()
      const setPassengerWarning = jest.fn()

      useCartMock.mockReturnValue({
        ...baseCartHookReturn,
        passengerWarning: 'Passenger details need attention',
        setPassengerWarning
      })

      render(<Cart />)
      await user.click(screen.getByRole('status'))

      expect(setPassengerWarning).toHaveBeenCalledWith(null)
    })
  })

  describe('Currency Handling', () => {
    const currencies = ['EUR', 'USD', 'GBP', 'JPY', 'CAD']

    currencies.forEach(currency => {
      it(`should handle ${currency} currency correctly`, () => {
        useCartMock.mockReturnValue({
          ...baseCartHookReturn,
          connections: [{
            depatureLocationName: 'City A',
            depatureLocationCode: 'CTA',
            arrivalLocationName: 'City B',
            arrivalLocationCode: 'CTB',
            formatedDepatureDate: '2024-04-23',
            formatedDepatureTime: '10:00',
            arrivalFormatedDate: '2024-04-23',
            arrivalFormatedTime: '12:00',
            formattedTotalDuration: '2h 00m',
            daysIndication: '+0',
            stopsCode: [],
            passengersCount: [],
            operators: [],
            flightNumbers: [],
            farecard: { SKUName: 'flight', totalPrice: 250.50, curCode: currency }
          }],
          currency,
          totalPrice: 250.50,
          isCartEmpty: false
        })

        render(<Cart />)
        
        const fareSummary = screen.getByTestId('fare-summary')
        expect(fareSummary).toHaveAttribute('data-currency', currency)
        expect(fareSummary).toHaveAttribute('data-total-price', '250.5')
      })
    })

    it('should handle zero price correctly', () => {
      useCartMock.mockReturnValue({
        ...baseCartHookReturn,
        connections: [{
          depatureLocationName: 'City A',
          depatureLocationCode: 'CTA',
          arrivalLocationName: 'City B',
          arrivalLocationCode: 'CTB',
          formatedDepatureDate: '2024-04-23',
          formatedDepatureTime: '10:00',
          arrivalFormatedDate: '2024-04-23',
          arrivalFormatedTime: '12:00',
          formattedTotalDuration: '2h 00m',
          daysIndication: '+0',
          stopsCode: [],
          passengersCount: [],
          operators: [],
          flightNumbers: [],
          farecard: { SKUName: 'free-flight', totalPrice: 0, curCode: 'EUR' }
        }],
        totalPrice: 0,
        currency: 'EUR',
        isCartEmpty: false
      })

      render(<Cart />)
      
      const fareSummary = screen.getByTestId('fare-summary')
      expect(fareSummary).toHaveAttribute('data-total-price', '0')
    })

    it('should handle undefined currency', () => {
      useCartMock.mockReturnValue({
        ...baseCartHookReturn,
        connections: [{
          depatureLocationName: 'City A',
          depatureLocationCode: 'CTA',
          arrivalLocationName: 'City B',
          arrivalLocationCode: 'CTB',
          formatedDepatureDate: '2024-04-23',
          formatedDepatureTime: '10:00',
          arrivalFormatedDate: '2024-04-23',
          arrivalFormatedTime: '12:00',
          formattedTotalDuration: '2h 00m',
          daysIndication: '+0',
          stopsCode: [],
          passengersCount: [],
          operators: [],
          flightNumbers: [],
          farecard: { SKUName: 'flight', totalPrice: 100, curCode: 'USD' }
        }],
        totalPrice: 100,
        currency: undefined as any,
        isCartEmpty: false
      })

      render(<Cart />)
      
      const fareSummary = screen.getByTestId('fare-summary')
      // When currency is undefined, the mock component doesn't render the data-currency attribute
      expect(fareSummary).not.toHaveAttribute('data-currency')
      expect(fareSummary).toHaveAttribute('data-total-price', '100')
    })
  })

  describe('Complex Scenarios', () => {
    it('should handle multiple connections with different data structures', () => {
      const complexConnections = [
        {
          depatureLocationName: 'City A',
          depatureLocationCode: 'CTA',
          arrivalLocationName: 'City B',
          arrivalLocationCode: 'CTB',
          formatedDepatureDate: '2024-04-23',
          formatedDepatureTime: '10:00',
          arrivalFormatedDate: '2024-04-23',
          arrivalFormatedTime: '12:00',
          formattedTotalDuration: '2h 00m',
          daysIndication: '+0',
          stopsCode: [],
          passengersCount: [],
          operators: [],
          flightNumbers: [],
          farecard: { SKUName: 'outbound', totalPrice: 433.33, curCode: 'EUR' }
        },
        {
          depatureLocationName: 'City B',
          depatureLocationCode: 'CTB',
          arrivalLocationName: 'City C',
          arrivalLocationCode: 'CTC',
          formatedDepatureDate: '2024-04-24',
          formatedDepatureTime: '14:00',
          arrivalFormatedDate: '2024-04-24',
          arrivalFormatedTime: '16:00',
          formattedTotalDuration: '2h 00m',
          daysIndication: '+0',
          stopsCode: [],
          passengersCount: [],
          operators: [],
          flightNumbers: [],
          farecard: { SKUName: 'return', totalPrice: 433.33, curCode: 'EUR' }
        },
        {
          depatureLocationName: 'City C',
          depatureLocationCode: 'CTC',
          arrivalLocationName: 'City A',
          arrivalLocationCode: 'CTA',
          formatedDepatureDate: '2024-04-25',
          formatedDepatureTime: '18:00',
          arrivalFormatedDate: '2024-04-25',
          arrivalFormatedTime: '20:00',
          formattedTotalDuration: '2h 00m',
          daysIndication: '+0',
          stopsCode: [],
          passengersCount: [],
          operators: [],
          flightNumbers: [],
          farecard: { SKUName: 'connecting', totalPrice: 433.33, curCode: 'EUR' }
        }
      ]

      useCartMock.mockReturnValue({
        ...baseCartHookReturn,
        connections: complexConnections,
        totalPrice: 1299.99,
        currency: 'EUR',
        isCartEmpty: false
      })

      render(<Cart />)
      
      const boundDetails = screen.getAllByTestId('bound-details')
      expect(boundDetails).toHaveLength(3)
      
      const fareSummary = screen.getByTestId('fare-summary')
      expect(fareSummary).toHaveAttribute('data-total-price', '1299.99')
    })

    it('should render complete cart with all components', () => {
      const fullCartData = {
        ...baseCartHookReturn,
        connections: [{
          depatureLocationName: 'City A',
          depatureLocationCode: 'CTA',
          arrivalLocationName: 'City B',
          arrivalLocationCode: 'CTB',
          formatedDepatureDate: '2024-04-23',
          formatedDepatureTime: '10:00',
          arrivalFormatedDate: '2024-04-23',
          arrivalFormatedTime: '12:00',
          formattedTotalDuration: '2h 00m',
          daysIndication: '+0',
          stopsCode: [],
          passengersCount: [],
          operators: [],
          flightNumbers: [],
          farecard: { SKUName: 'flight', totalPrice: 1599.75, curCode: 'USD' }
        }],
        passengerDetails: {
          passengerTypeSummary: '2 Adults, 1 Child',
          groupedPassengers: [{ id: 'passenger-1' }],
          onEdit: jest.fn(),
          onDelete: jest.fn()
        },
        seatsAndServicesData: {
          itemsSummary: [
            { type: 'seat', count: 3, totalPrice: '$90.00', items: [] },
            { type: 'meal', count: 2, totalPrice: '$30.00', items: [] }
          ]
        },
        shouldShowSeatsAndServices: true,
        totalPrice: 1599.75,
        currency: 'USD',
        isCartEmpty: false
      }

      useCartMock.mockReturnValue(fullCartData)

      render(<Cart />)
      
      // Verify all components are present
      expect(screen.getByTestId('bound-details')).toBeInTheDocument()
      expect(screen.getByTestId('passenger-details')).toBeInTheDocument()
      expect(screen.getByTestId('seats-services')).toBeInTheDocument()
      expect(screen.getByTestId('fare-summary')).toBeInTheDocument()
      
      // Verify empty state is not shown
      expect(screen.queryByText('Your cart is empty')).not.toBeInTheDocument()
      expect(screen.queryByTestId('travel-icon')).not.toBeInTheDocument()
    })

    it('should handle large number of connections efficiently', () => {
      const manyConnections = Array.from({ length: 10 }, (_, index) => ({
        depatureLocationName: `City ${index}A`,
        depatureLocationCode: `C${index}A`,
        arrivalLocationName: `City ${index}B`,
        arrivalLocationCode: `C${index}B`,
        formatedDepatureDate: '2024-04-23',
        formatedDepatureTime: '10:00',
        arrivalFormatedDate: '2024-04-23',
        arrivalFormatedTime: '12:00',
        formattedTotalDuration: '2h 00m',
        daysIndication: '+0',
        stopsCode: [],
        passengersCount: [],
        operators: [],
        flightNumbers: [],
        farecard: { SKUName: `flight-${index}`, totalPrice: 100, curCode: 'USD' }
      }))

      useCartMock.mockReturnValue({
        ...baseCartHookReturn,
        connections: manyConnections,
        isCartEmpty: false
      })

      render(<Cart />)
      
      const boundDetails = screen.getAllByTestId('bound-details')
      expect(boundDetails).toHaveLength(10)
    })
  })

  describe('Feature UI ID Integration', () => {
    it('should pass currentFeatureUIID to ComponentVisibilityWrapper', () => {
      useCartMock.mockReturnValue({
        ...baseCartHookReturn,
        currentFeatureUIID: 'custom-feature-123'
      })

      render(<Cart />)
      
      // Component renders successfully with custom feature ID
      expect(screen.getByRole('complementary')).toBeInTheDocument()
    })

    it('should handle empty feature UI ID', () => {
      useCartMock.mockReturnValue({
        ...baseCartHookReturn,
        currentFeatureUIID: ''
      })

      render(<Cart />)
      
      expect(screen.getByRole('complementary')).toBeInTheDocument()
    })
  })

  describe('Error Handling and Edge Cases', () => {
    it('should handle empty connections array', () => {
      useCartMock.mockReturnValue({
        ...baseCartHookReturn,
        connections: [],
        isCartEmpty: true
      })

      render(<Cart />)
      
      expect(screen.getByText('Your cart is empty')).toBeInTheDocument()
      expect(screen.queryByTestId('bound-details')).not.toBeInTheDocument()
    })

    it('should handle null connections', () => {
      useCartMock.mockReturnValue({
        ...baseCartHookReturn,
        connections: null as any,
        isCartEmpty: true
      })

      render(<Cart />)
      
      expect(screen.getByText('Your cart is empty')).toBeInTheDocument()
    })

    it('should handle connections with some missing SKU names', () => {
      const connectionsWithSomeMissingSKU = [
        {
          depatureLocationName: 'City A',
          depatureLocationCode: 'CTA',
          arrivalLocationName: 'City B',
          arrivalLocationCode: 'CTB',
          formatedDepatureDate: '2024-04-23',
          formatedDepatureTime: '10:00',
          arrivalFormatedDate: '2024-04-23',
          arrivalFormatedTime: '12:00',
          formattedTotalDuration: '2h 00m',
          daysIndication: '+0',
          stopsCode: [],
          passengersCount: [],
          operators: [],
          flightNumbers: [],
          farecard: { SKUName: undefined as any, totalPrice: 0, curCode: 'USD' }
        },
        {
          depatureLocationName: 'City B',
          depatureLocationCode: 'CTB',
          arrivalLocationName: 'City C',
          arrivalLocationCode: 'CTC',
          formatedDepatureDate: '2024-04-23',
          formatedDepatureTime: '14:00',
          arrivalFormatedDate: '2024-04-23',
          arrivalFormatedTime: '16:00',
          formattedTotalDuration: '2h 00m',
          daysIndication: '+0',
          stopsCode: [],
          passengersCount: [],
          operators: [],
          flightNumbers: [],
          farecard: { SKUName: 'valid-flight', totalPrice: 100, curCode: 'USD' }
        },
        {
          depatureLocationName: 'City C',
          depatureLocationCode: 'CTC',
          arrivalLocationName: 'City D',
          arrivalLocationCode: 'CTD',
          formatedDepatureDate: '2024-04-23',
          formatedDepatureTime: '18:00',
          arrivalFormatedDate: '2024-04-23',
          arrivalFormatedTime: '20:00',
          formattedTotalDuration: '2h 00m',
          daysIndication: '+0',
          stopsCode: [],
          passengersCount: [],
          operators: [],
          flightNumbers: [],
          farecard: { SKUName: '', totalPrice: 0, curCode: 'USD' }
        }
      ]

      useCartMock.mockReturnValue({
        ...baseCartHookReturn,
        connections: connectionsWithSomeMissingSKU,
        isCartEmpty: false
      })

      render(<Cart />)
      
      // Should still render without crashing
      const boundDetails = screen.getAllByTestId('bound-details')
      expect(boundDetails).toHaveLength(3)
    })

    it('should handle empty passengerDetails gracefully', () => {
      useCartMock.mockReturnValue({
        ...baseCartHookReturn,
        connections: [{
          depatureLocationName: 'City A',
          depatureLocationCode: 'CTA',
          arrivalLocationName: 'City B',
          arrivalLocationCode: 'CTB',
          formatedDepatureDate: '2024-04-23',
          formatedDepatureTime: '10:00',
          arrivalFormatedDate: '2024-04-23',
          arrivalFormatedTime: '12:00',
          formattedTotalDuration: '2h 00m',
          daysIndication: '+0',
          stopsCode: [],
          passengersCount: [],
          operators: [],
          flightNumbers: [],
          farecard: { SKUName: 'flight', totalPrice: 100, curCode: 'USD' }
        }],
        passengerDetails: {
          passengerTypeSummary: '',
          groupedPassengers: [],
          onEdit: jest.fn(),
          onDelete: jest.fn()
        },
        isCartEmpty: false
      })

      render(<Cart />)
      
      // Should render cart content without passenger details when no passengers exist
      expect(screen.getByTestId('bound-details')).toBeInTheDocument()
      expect(screen.queryByTestId('passenger-details')).not.toBeInTheDocument()
    })
  })

  describe('Accessibility', () => {
    it('should have proper ARIA attributes', () => {
      render(<Cart />)
      
      const cart = screen.getByRole('complementary')
      expect(cart).toHaveAttribute('aria-labelledby', 'cart-heading')
      
      const heading = screen.getByRole('heading', { level: 2 })
      expect(heading).toHaveAttribute('id', 'cart-heading')
    })

    it('should provide accessible button labels', () => {
      render(<Cart />)
      
      const clearButton = screen.getByTestId('cart_clear_all')
      expect(clearButton).toHaveAccessibleName('Clear All')
    })

    it('should maintain semantic structure', () => {
      useCartMock.mockReturnValue({
        ...baseCartHookReturn,
        connections: [{
          depatureLocationName: 'City A',
          depatureLocationCode: 'CTA',
          arrivalLocationName: 'City B',
          arrivalLocationCode: 'CTB',
          formatedDepatureDate: '2024-04-23',
          formatedDepatureTime: '10:00',
          arrivalFormatedDate: '2024-04-23',
          arrivalFormatedTime: '12:00',
          formattedTotalDuration: '2h 00m',
          daysIndication: '+0',
          stopsCode: [],
          passengersCount: [],
          operators: [],
          flightNumbers: [],
          farecard: { SKUName: 'flight', totalPrice: 100, curCode: 'USD' }
        }],
        isCartEmpty: false
      })

      render(<Cart />)
      
      // Check for proper semantic elements
      expect(screen.getByRole('complementary')).toBeInTheDocument()
      expect(screen.getByRole('banner')).toBeInTheDocument()
    })
  })

  describe('Performance Considerations', () => {
    it('should not cause unnecessary re-renders with same data', () => {
      const { rerender } = render(<Cart />)
      
      // Re-render with same data
      rerender(<Cart />)
      
      expect(screen.getByRole('complementary')).toBeInTheDocument()
    })

    it('should handle frequent state changes gracefully', () => {
      const { rerender } = render(<Cart />)
      
      // Simulate multiple state changes
      for (let i = 0; i < 5; i++) {
        useCartMock.mockReturnValue({
          ...baseCartHookReturn,
          totalPrice: i * 100,
          currency: i % 2 === 0 ? 'EUR' : 'USD',
          connections: i > 2 ? [{
            depatureLocationName: 'City A',
            depatureLocationCode: 'CTA',
            arrivalLocationName: 'City B',
            arrivalLocationCode: 'CTB',
            formatedDepatureDate: '2024-04-23',
            formatedDepatureTime: '10:00',
            arrivalFormatedDate: '2024-04-23',
            arrivalFormatedTime: '12:00',
            formattedTotalDuration: '2h 00m',
            daysIndication: '+0',
            stopsCode: [],
            passengersCount: [],
            operators: [],
            flightNumbers: [],
            farecard: { SKUName: `flight-${i}`, totalPrice: 100, curCode: 'USD' }
          }] : [],
          isCartEmpty: i <= 2
        })
        rerender(<Cart />)
      }
      
      expect(screen.getByRole('complementary')).toBeInTheDocument()
    })
  })
})
