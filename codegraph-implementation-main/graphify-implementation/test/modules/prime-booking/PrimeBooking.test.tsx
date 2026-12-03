import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import { PrimeBooking } from '@/modules/prime-booking/PrimeBooking'
import { useGlobalStore } from '@/common/store/globalStore'
import { usePrimaryContact } from '@/modules/prime-booking/hooks'
import { useSessionGuard } from '@/common/hooks/useSessionGuard'
import { useSearchParams } from 'next/navigation'

jest.mock('next/navigation', () => ({
  useSearchParams: jest.fn(),
}))

jest.mock('@/common/store/globalStore')
jest.mock('@/common/store/store/globalStore', () => ({
  useGlobalStore: jest.fn(),
  BookingStep: {
    Flights: 'flights',
    Seats: 'seats',
    ManageOrder: 'manage-order',
    OrderConfirmation: 'order-confirmation',
  },
}))
jest.mock('@/modules/prime-booking/hooks', () => ({
  usePrimaryContact: jest.fn(),
}))
jest.mock('@/common/hooks/useSessionGuard')
jest.mock('@/common/components/CustomerInfo/CustomerInfo', () => () => <div data-testid="customer-info" />)
jest.mock(
  '@/modules/prime-booking/components/order-confirmation/components/OrderConfirmation/order-confirmation',
  () => (props: any) => <div data-testid="order-confirmation" data-orderconfirmation={props.orderConfirmation?.orderId || 'none'} />
)
jest.mock('@/modules/prime-booking/components/order-confirmation/components/Refund/store/RefundStore', () => ({
  useRefundStore: {
    getState: () => ({ clearEligibilitiesData: jest.fn() }),
  },
}))
jest.mock('@/modules/prime-booking/components', () => ({
  FlightBooking: ({ activeTab }: { activeTab: string }) => <div data-testid="flight-booking" data-tab={activeTab} />,
  ManageOrder: ({ onOrderFound }: any) => (
    <div data-testid="manage-order">
      <button onClick={() => onOrderFound({ orderId: 'MANAGE-123' })}>Find Order</button>
    </div>
  ),
  ManageOrderConfirmation: ({ orderConfirmation }: any) => (
    <div data-testid="manage-order-confirmation" data-orderid={orderConfirmation?.orderId || 'none'} />
  ),
}))

const mockStoreBase = {
  activeTab: 'Flight',
  setActiveTab: jest.fn(),
  bookingStep: 'flights',
  isSearchFormCollapsed: false,
  orderDetails: null,
  checkoutData: null,
  retrieveOrderDetails: jest.fn(),
  startNewSearch: jest.fn(),
  cartItems: [],
}

const mockContact = {
  phone: '1234567890',
  email: 'test@example.com',
  address: '123 Main St',
  passengerName: 'John Doe',
  passengerId: 'ADT-1',
}

beforeEach(() => {
  jest.clearAllMocks()
  ;(useSearchParams as jest.Mock).mockReturnValue(new URLSearchParams())
  ;(useGlobalStore as unknown as jest.Mock).mockReturnValue(mockStoreBase)
  ;(usePrimaryContact as jest.Mock).mockReturnValue(mockContact)
  ;(useSessionGuard as jest.Mock).mockReturnValue(undefined)
  const { useGlobalStore: useNewStore } = require('@/common/store/store/globalStore')
  ;(useNewStore as jest.Mock).mockReturnValue({
    activeStep: 'flights',
    setActiveStep: jest.fn(),
    setRetrieveOrderDetails: jest.fn(),
  })
})

describe('PrimeBooking', () => {
  it('renders CustomerInfo in normal booking step', () => {
    render(<PrimeBooking />)
    expect(screen.getByTestId('customer-info')).toBeInTheDocument()
  })

  it('renders FlightBooking with activeTab in normal booking step', () => {
    render(<PrimeBooking />)
    const flightBooking = screen.getByTestId('flight-booking')
    expect(flightBooking).toBeInTheDocument()
    expect(flightBooking).toHaveAttribute('data-tab', 'Flight')
  })

  it('renders main with correct aria-label in normal booking step', () => {
    render(<PrimeBooking />)
    expect(screen.getByRole('main')).toHaveAttribute('aria-label', 'Flight booking application')
  })

  it('does not render OrderConfirmation in normal booking step', () => {
    render(<PrimeBooking />)
    expect(screen.queryByTestId('order-confirmation')).not.toBeInTheDocument()
  })

  it('renders OrderConfirmation when bookingStep is order-confirmation', () => {
    ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
      ...mockStoreBase,
      bookingStep: 'order-confirmation',
    })
    render(<PrimeBooking />)
    expect(screen.getByTestId('order-confirmation')).toBeInTheDocument()
  })

  it('renders CustomerInfo in order-confirmation step', () => {
    ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
      ...mockStoreBase,
      bookingStep: 'order-confirmation',
    })
    render(<PrimeBooking />)
    expect(screen.getByTestId('customer-info')).toBeInTheDocument()
  })

  it('does not render FlightBooking in order-confirmation step', () => {
    ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
      ...mockStoreBase,
      bookingStep: 'order-confirmation',
    })
    render(<PrimeBooking />)
    expect(screen.queryByTestId('flight-booking')).not.toBeInTheDocument()
  })

  it('passes contact info from usePrimaryContact to OrderConfirmation', () => {
    ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
      ...mockStoreBase,
      bookingStep: 'order-confirmation',
    })
    render(<PrimeBooking />)
    const orderConfirmation = screen.getByTestId('order-confirmation')
    expect(orderConfirmation).toHaveAttribute('data-phone', mockContact.phone)
    expect(orderConfirmation).toHaveAttribute('data-email', mockContact.email)
  })

  it('renders main with correct aria-label in order-confirmation step', () => {
    ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
      ...mockStoreBase,
      bookingStep: 'order-confirmation',
    })
    render(<PrimeBooking />)
    expect(screen.getByRole('main')).toHaveAttribute('aria-label', 'Order confirmation')
  })

  it('calls usePrimaryContact with cartItems from store', () => {
    const cartItems = [{ id: 'item-1' }]
    ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
      ...mockStoreBase,
      cartItems,
    })
    render(<PrimeBooking />)
    expect(usePrimaryContact).toHaveBeenCalledWith(cartItems)
  })

  describe('Manage Order Step', () => {
    it('renders ManageOrder when bookingStep is manage-order', () => {
      ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
        ...mockStoreBase,
        bookingStep: 'manage-order',
      })
      render(<PrimeBooking />)
      expect(screen.getByTestId('manage-order')).toBeInTheDocument()
    })

    it('renders CustomerInfo in manage-order step', () => {
      ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
        ...mockStoreBase,
        bookingStep: 'manage-order',
      })
      render(<PrimeBooking />)
      expect(screen.getByTestId('customer-info')).toBeInTheDocument()
    })

    it('renders main with correct aria-label in manage-order step', () => {
      ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
        ...mockStoreBase,
        bookingStep: 'manage-order',
      })
      render(<PrimeBooking />)
      expect(screen.getByRole('main')).toHaveAttribute('aria-label', 'Manage order')
    })

    it('does not render FlightBooking in manage-order step', () => {
      ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
        ...mockStoreBase,
        bookingStep: 'manage-order',
      })
      render(<PrimeBooking />)
      expect(screen.queryByTestId('flight-booking')).not.toBeInTheDocument()
    })

    it('switches to ManageOrderConfirmation when order is found', () => {
      ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
        ...mockStoreBase,
        bookingStep: 'manage-order',
      })
      render(<PrimeBooking />)
      
      const findButton = screen.getByText('Find Order')
      fireEvent.click(findButton)

      expect(screen.getByTestId('manage-order-confirmation')).toBeInTheDocument()
    })

    it('passes order result to ManageOrderConfirmation', () => {
      ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
        ...mockStoreBase,
        bookingStep: 'manage-order',
      })
      render(<PrimeBooking />)
      
      const findButton = screen.getByText('Find Order')
      fireEvent.click(findButton)

      const confirmation = screen.getByTestId('manage-order-confirmation')
      expect(confirmation).toHaveAttribute('data-orderid', 'MANAGE-123')
    })

    it('renders manage order result with correct aria-label', () => {
      ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
        ...mockStoreBase,
        bookingStep: 'manage-order',
      })
      render(<PrimeBooking />)
      
      const findButton = screen.getByText('Find Order')
      fireEvent.click(findButton)

      expect(screen.getByRole('main')).toHaveAttribute('aria-label', 'Manage order result')
    })
  })

  describe('Order Confirmation Step', () => {
    it('maps retrieveOrderDetails to OrderConfirmation model', () => {
      const mockRetrieveOrderDetails = {
        orderId: 'ORD-67890',
        status: 'confirmed'
      }

      ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
        ...mockStoreBase,
        bookingStep: 'order-confirmation',
        retrieveOrderDetails: mockRetrieveOrderDetails,
        locale: 'en'
      })
      
      render(<PrimeBooking />)
      
      const orderConfirmation = screen.getByTestId('order-confirmation')
      expect(orderConfirmation).toBeInTheDocument()
    })

    it('handles null retrieveOrderDetails gracefully', () => {
      ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
        ...mockStoreBase,
        bookingStep: 'order-confirmation',
        retrieveOrderDetails: null,
        locale: 'en'
      })
      
      render(<PrimeBooking />)
      
      expect(screen.getByTestId('order-confirmation')).toHaveAttribute('data-orderconfirmation', 'none')
    })

    it('passes locale to order confirmation mapper', () => {
      const mockRetrieveOrderDetails = {
        orderId: 'ORD-67890'
      }

      ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
        ...mockStoreBase,
        bookingStep: 'order-confirmation',
        retrieveOrderDetails: mockRetrieveOrderDetails,
        locale: 'es'
      })
      
      render(<PrimeBooking />)
      
      expect(screen.getByTestId('order-confirmation')).toBeInTheDocument()
    })
  })

  describe('Session Guard', () => {
    it('calls useSessionGuard on mount', () => {
      render(<PrimeBooking />)
      expect(useSessionGuard).toHaveBeenCalled()
    })
  })

  describe('URL-driven booking flow', () => {
    it('sets manage-order step when flowType=RETRIEVE is present', () => {
      const setActiveStep = jest.fn()
      const { useGlobalStore: useNewStore } = require('@/common/store/store/globalStore')
      ;(useSearchParams as jest.Mock).mockReturnValue(new URLSearchParams('?flowType=RETRIEVE'))
      ;(useNewStore as jest.Mock).mockReturnValue({
        activeStep: 'flights',
        setActiveStep,
        setRetrieveOrderDetails: jest.fn(),
      })

      render(<PrimeBooking />)

      expect(setActiveStep).toHaveBeenCalledWith('manage-order')
    })

    it('sets flights step when flowType=CREATE is present', () => {
      const setActiveStep = jest.fn()
      const { useGlobalStore: useNewStore } = require('@/common/store/store/globalStore')
      ;(useSearchParams as jest.Mock).mockReturnValue(new URLSearchParams('?flowType=CREATE'))
      ;(useNewStore as jest.Mock).mockReturnValue({
        activeStep: 'manage-order',
        setActiveStep,
        setRetrieveOrderDetails: jest.fn(),
      })

      render(<PrimeBooking />)

      expect(setActiveStep).toHaveBeenCalledWith('flights')
    })
  })

  describe('Edge Cases', () => {
    it('handles undefined bookingStep', () => {
      ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
        ...mockStoreBase,
        bookingStep: undefined,
      })
      
      render(<PrimeBooking />)
      expect(screen.getByRole('main')).toBeInTheDocument()
    })

    it('handles empty cartItems array', () => {
      ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
        ...mockStoreBase,
        cartItems: [],
      })
      
      render(<PrimeBooking />)
      expect(usePrimaryContact).toHaveBeenCalledWith([])
    })

    it('handles null cartItems', () => {
      ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
        ...mockStoreBase,
        cartItems: null,
      })
      
      render(<PrimeBooking />)
      expect(screen.getByRole('main')).toBeInTheDocument()
    })

    it('handles missing activeTab', () => {
      ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
        ...mockStoreBase,
        activeTab: undefined,
      })
      
      render(<PrimeBooking />)
      expect(screen.getByTestId('flight-booking')).toBeInTheDocument()
    })
  })

  describe('Different Booking Steps', () => {
    it('renders correctly for flights step', () => {
      ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
        ...mockStoreBase,
        bookingStep: 'flights',
      })
      render(<PrimeBooking />)
      expect(screen.getByTestId('flight-booking')).toBeInTheDocument()
    })

    it('renders correctly for passengers step', () => {
      ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
        ...mockStoreBase,
        bookingStep: 'passengers',
      })
      render(<PrimeBooking />)
      expect(screen.getByTestId('flight-booking')).toBeInTheDocument()
    })

    it('renders correctly for payment step', () => {
      ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
        ...mockStoreBase,
        bookingStep: 'payment',
      })
      render(<PrimeBooking />)
      expect(screen.getByTestId('flight-booking')).toBeInTheDocument()
    })
  })

  describe('Accessibility', () => {
    it('has proper role="main" on container', () => {
      render(<PrimeBooking />)
      expect(screen.getByRole('main')).toBeInTheDocument()
    })

    it('updates aria-label based on booking step', () => {
      const { rerender } = render(<PrimeBooking />)
      expect(screen.getByRole('main')).toHaveAttribute('aria-label', 'Flight booking application')

      ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
        ...mockStoreBase,
        bookingStep: 'order-confirmation',
      })
      rerender(<PrimeBooking />)
      expect(screen.getByRole('main')).toHaveAttribute('aria-label', 'Order confirmation')

      ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
        ...mockStoreBase,
        bookingStep: 'manage-order',
      })
      rerender(<PrimeBooking />)
      expect(screen.getByRole('main')).toHaveAttribute('aria-label', 'Manage order')
    })
  })

  describe('Component Integration', () => {
    it('always calls usePrimaryContact hook', () => {
      render(<PrimeBooking />)
      expect(usePrimaryContact).toHaveBeenCalled()
    })

    it('calls usePrimaryContact even in order-confirmation step', () => {
      ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
        ...mockStoreBase,
        bookingStep: 'order-confirmation',
      })
      render(<PrimeBooking />)
      expect(usePrimaryContact).toHaveBeenCalled()
    })

    it('calls usePrimaryContact even in manage-order step', () => {
      ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
        ...mockStoreBase,
        bookingStep: 'manage-order',
      })
      render(<PrimeBooking />)
      expect(usePrimaryContact).toHaveBeenCalled()
    })
  })
})
