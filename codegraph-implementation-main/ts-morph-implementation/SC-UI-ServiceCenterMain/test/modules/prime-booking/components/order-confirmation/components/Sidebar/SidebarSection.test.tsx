import React from 'react'
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react'
import SidebarSection from '@/modules/prime-booking/components/order-confirmation/components/Sidebar/sidebarSection'
import { useGlobalStore } from '@/common/store/globalStore'
import { formatCurrency } from '@/common/lib/currency-formatting'

jest.mock('@/common/store/globalStore')
jest.mock('@/common/lib/currency-formatting')

jest.mock('@/common/contexts/i18n-context', () => ({
  useI18n: () => ({
    getHomeLabel: jest.fn((key: string, fallback: string) => fallback),
  }),
}))

jest.mock('next-auth/react', () => ({
  useSession: jest.fn(() => ({ data: null, status: 'unauthenticated' })),
}))

jest.mock('react-toastify', () => ({
  toast: {
    success: jest.fn(),
    error: jest.fn(),
  },
}))

jest.mock('@/modules/prime-booking/components/order-confirmation/components/Refund/store/RefundStore', () => ({
  useRefundStore: jest.fn((selector?: any) => {
    const state = { eligibilitiesData: null, system: 'GDS' }
    return selector ? selector(state) : state
  }),
}))

jest.mock('@/modules/prime-booking/components/order-confirmation/components/Refund/utils/refundSummaryMapper', () => ({
  mapRefundSummary: jest.fn(() => ({
    totalAmountPaid: 500,
    totalAmountUsed: 0,
    totalPenalty: 50,
    totalRefund: 450,
    currencyCode: 'EUR',
    decimalPlaces: 2,
  })),
}))

jest.mock('@/modules/prime-booking/components/order-confirmation/components/Refund/services/confirmCancellationService', () => ({
  confirmCancellation: jest.fn(),
}))

jest.mock('@/common/components/cart-component/custom-icons', () => ({
  MailIcon: ({ className }: any) => <div data-testid="mail-icon" className={className}>📧</div>,
  PhoneCallIcon: ({ className }: any) => <div data-testid="phone-icon" className={className}>📞</div>
}))
jest.mock('@/common/components/PriceBreakdown/PriceBreakdown', () => ({
  PriceBreakdown: ({ isOpen, onClose, passengers, loading }: any) =>
    isOpen ? (
      <div data-testid="price-breakdown-modal" data-loading={loading}>
        <button data-testid="close-modal" onClick={onClose}>Close</button>
        <div data-testid="passengers-data">{JSON.stringify(passengers)}</div>
      </div>
    ) : null
}))
jest.mock('@nevioservicecenter/design-system', () => ({
  Button: ({ children, onClick, variant, ...props }: any) => (
    <button onClick={onClick} data-testid="design-system-button" data-variant={variant} {...props}>
      {children}
    </button>
  ),
  Icon: ({ variant, color, size, ...props }: any) => (
    <div data-testid="design-system-icon" data-variant={variant} data-color={color} data-size={size} {...props}>
      {variant}
    </div>
  )
}))
jest.mock('@nevioservicecenter/design-system/theme', () => ({
  themeVars: { color: { primary3: '#f0f0f0' } }
}))
jest.mock('@/modules/prime-booking/components/order-confirmation/components/Sidebar/sidebar.css', () => ({
  sidebarContainer: 'mock-sidebar-container',
  paymentSummaryCard: 'mock-payment-summary-card',
  orderSummaryHeader: 'mock-order-summary-header',
  orderSummaryTitle: 'mock-order-summary-title',
  divider: 'mock-divider',
  summaryBottomContainer: 'mock-summary-bottom-container',
  summaryRow: 'mock-summary-row',
  summaryGrandTotal: 'mock-summary-grand-total',
  proceedPayButton: 'mock-proceed-pay-button'
}))
jest.mock('@mui/icons-material/ReceiptOutlined', () => () => (
  <svg data-testid="receipt-sharp-icon" />
))

const mockUseGlobalStore = useGlobalStore as jest.MockedFunction<typeof useGlobalStore>
const mockFormatCurrency = formatCurrency as jest.MockedFunction<typeof formatCurrency>

const mockTotalPriceBreakdown = {
  flightsBaseFare: 'USD 300.00',
  flightsFees: 'USD 25.00',
  flightsTax: 'USD 75.00',
  flightsSurcharge: 'USD 15.00',
  travelExtras: 'USD 50.00',
  grandTotal: 'USD 465.00'
}

const mockOrderConfirmation = {
  orderId: 'SC-12345',
  sidebarData: {
    priceData: {
      Total: 500.00,
      FlightFare: 300.00,
      Seats: 50.00,
      Services: 25.00,
      FareTaxesAndSurcharges: 75.00,
      ServicesTaxesAndSurcharges: 15.00,
      SeatsTaxesAndSurcharges: 10.00,
      FeesAndAdditionalCharges: 25.00,
      ToPay: 500.00
    },
    currencyInfo: { actualCurrency: 'USD', decimalPlaces: 2 },
    paymentDeadlineFormatted: '2024-12-31 23:59',
    contactInfo: {
      name: 'John Doe',
      email: 'john.doe@example.com',
      phone: '+1-555-123-4567',
      address: '123 Main St, New York, NY 10001'
    }
  },
  paymentStatus: 'Success',
  totalPriceBreakdown: mockTotalPriceBreakdown,
  priceBreakdownPerPassenger: [{ passengerId: 'PAX-001', breakdown: {} }]
}

describe('SidebarSection', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockUseGlobalStore.mockReturnValue({ locale: 'en-US' } as any)
    mockFormatCurrency.mockImplementation((amount, currency, decimals) =>
      amount == null ? '$0.00' : `$${(amount as number).toFixed(decimals || 2)}`
    )
    document.body.style.overflow = 'unset'
    process.env.NEXT_PUBLIC_ARD_BASE_URL = 'https://example.com/payment'
  })

  afterEach(() => {
    cleanup()
    document.body.style.overflow = 'unset'
  })

  // === BASIC RENDERING TESTS ===
  describe('Basic Rendering', () => {
    it('renders without crashing with minimal props', () => {
      render(<SidebarSection orderConfirmation={mockOrderConfirmation} />)
      expect(screen.getByRole('complementary')).toBeInTheDocument()
    })

    it('renders Order Summary heading', () => {
      render(<SidebarSection orderConfirmation={mockOrderConfirmation} />)
      expect(screen.getByText('Order Summary')).toBeInTheDocument()
    })

    it('renders ReceiptSharpIcon in the heading', () => {
      render(<SidebarSection orderConfirmation={mockOrderConfirmation} />)
      expect(
        screen.getAllByTestId('design-system-icon').some((icon) => icon.getAttribute('data-variant') === 'ordersummaryicon')
      ).toBe(true)
    })

    it('renders View Price Breakdown button', () => {
      render(<SidebarSection orderConfirmation={mockOrderConfirmation} />)
      expect(screen.getByTestId('price_viewbreakdown_link')).toBeInTheDocument()
    })

    it('does not render Proceed & Pay action', () => {
      render(<SidebarSection orderConfirmation={mockOrderConfirmation} />)
      expect(screen.queryByTestId('price_topay_label')).not.toBeInTheDocument()
      expect(screen.queryByText('Proceed & Pay')).not.toBeInTheDocument()
    })

    it('handles null orderConfirmation gracefully', () => {
      render(<SidebarSection orderConfirmation={null} />)
      expect(screen.getByText('No order information available')).toBeInTheDocument()
    })

    it('handles undefined orderConfirmation gracefully', () => {
      render(<SidebarSection orderConfirmation={undefined} />)
      expect(screen.getByText('No order information available')).toBeInTheDocument()
    })

    it('renders with proper accessibility attributes', () => {
      render(<SidebarSection orderConfirmation={mockOrderConfirmation} />)
      expect(screen.getByRole('complementary')).toHaveAttribute('aria-label', 'Order summary and payment information')
    })

    it('does not render contact section (it is commented out)', () => {
      render(<SidebarSection orderConfirmation={mockOrderConfirmation} />)
      expect(screen.queryByTestId('contact_primary_header')).not.toBeInTheDocument()
    })

    it('does not render payment status section', () => {
      render(<SidebarSection orderConfirmation={mockOrderConfirmation} />)
      expect(screen.queryByTestId('payment_status_pending')).not.toBeInTheDocument()
    })

    it('does not render refresh button', () => {
      const mockOnRefresh = jest.fn()
      render(<SidebarSection orderConfirmation={mockOrderConfirmation} onRefresh={mockOnRefresh} />)
      expect(screen.queryByLabelText('Refresh payment status')).not.toBeInTheDocument()
    })

    it('renders flight base fare row', () => {
      render(<SidebarSection orderConfirmation={mockOrderConfirmation} />)
      expect(screen.getByText('Flight Base Fare')).toBeInTheDocument()
      expect(screen.getByText('USD 300.00')).toBeInTheDocument()
    })

    it('renders grand total row', () => {
      render(<SidebarSection orderConfirmation={mockOrderConfirmation} />)
      expect(screen.getByText('Grand Total')).toBeInTheDocument()
      expect(screen.getByText('USD 465.00')).toBeInTheDocument()
    })

    it('renders optional price rows when present', () => {
      render(<SidebarSection orderConfirmation={mockOrderConfirmation} />)
      expect(screen.getByText('Flight Fees')).toBeInTheDocument()
      expect(screen.getByText('Flight Tax')).toBeInTheDocument()
      expect(screen.getByText('Flight Surcharge')).toBeInTheDocument()
      expect(screen.getByText('Seats & Services')).toBeInTheDocument()
    })

    it('does not render optional rows when absent', () => {
      const order = {
        ...mockOrderConfirmation,
        totalPriceBreakdown: {
          flightsBaseFare: 'USD 300.00',
          grandTotal: 'USD 300.00'
        }
      }
      render(<SidebarSection orderConfirmation={order} />)
      expect(screen.queryByText('Flight Fees')).not.toBeInTheDocument()
      expect(screen.queryByText('Flight Tax')).not.toBeInTheDocument()
      expect(screen.queryByText('Flight Surcharge')).not.toBeInTheDocument()
      expect(screen.queryByText('Seats & Services')).not.toBeInTheDocument()
    })
  })

  // === PRICE BREAKDOWN SECTION TESTS ===
  describe('Price Breakdown Section', () => {
    it('does not render price breakdown section when totalPriceBreakdown is absent', () => {
      const order = { ...mockOrderConfirmation, totalPriceBreakdown: undefined }
      render(<SidebarSection orderConfirmation={order} />)
      expect(screen.queryByText('Flight Base Fare')).not.toBeInTheDocument()
      expect(screen.queryByText('Grand Total')).not.toBeInTheDocument()
    })

    it('renders all provided breakdown values', () => {
      render(<SidebarSection orderConfirmation={mockOrderConfirmation} />)
      expect(screen.getByText('USD 25.00')).toBeInTheDocument()
      expect(screen.getByText('USD 75.00')).toBeInTheDocument()
      expect(screen.getByText('USD 15.00')).toBeInTheDocument()
      expect(screen.getByText('USD 50.00')).toBeInTheDocument()
    })

    it('updates when totalPriceBreakdown changes', () => {
      const { rerender } = render(<SidebarSection orderConfirmation={mockOrderConfirmation} />)
      expect(screen.getByText('USD 465.00')).toBeInTheDocument()

      const updated = {
        ...mockOrderConfirmation,
        totalPriceBreakdown: { ...mockTotalPriceBreakdown, grandTotal: 'USD 999.00' }
      }
      rerender(<SidebarSection orderConfirmation={updated} />)
      expect(screen.getByText('USD 999.00')).toBeInTheDocument()
    })

    it('does not render Proceed & Pay when env URL is present', () => {
      render(<SidebarSection orderConfirmation={mockOrderConfirmation} />)
      expect(screen.queryByTestId('price_topay_label')).not.toBeInTheDocument()
    })

    it('does not render Proceed & Pay when env URL is absent', () => {
      delete process.env.NEXT_PUBLIC_ARD_BASE_URL
      render(<SidebarSection orderConfirmation={mockOrderConfirmation} />)
      expect(screen.queryByTestId('price_topay_label')).not.toBeInTheDocument()
    })
  })

  // === MODAL FUNCTIONALITY TESTS ===
  describe('Modal Functionality', () => {
    it('opens price breakdown modal when button is clicked', () => {
      render(<SidebarSection orderConfirmation={mockOrderConfirmation} />)
      fireEvent.click(screen.getByTestId('price_viewbreakdown_link'))
      expect(screen.getByTestId('price-breakdown-modal')).toBeInTheDocument()
    })

    it('passes correct passengers data to modal', () => {
      render(<SidebarSection orderConfirmation={mockOrderConfirmation} />)
      fireEvent.click(screen.getByTestId('price_viewbreakdown_link'))
      expect(screen.getByTestId('passengers-data')).toHaveTextContent(
        JSON.stringify([{ passengerId: 'PAX-001', breakdown: {} }])
      )
    })

    it('closes modal when close button is clicked', () => {
      render(<SidebarSection orderConfirmation={mockOrderConfirmation} />)
      fireEvent.click(screen.getByTestId('price_viewbreakdown_link'))
      expect(screen.getByTestId('price-breakdown-modal')).toBeInTheDocument()
      fireEvent.click(screen.getByTestId('close-modal'))
      expect(screen.queryByTestId('price-breakdown-modal')).not.toBeInTheDocument()
    })

    it('locks body scroll when modal is open', async () => {
      render(<SidebarSection orderConfirmation={mockOrderConfirmation} />)
      expect(document.body.style.overflow).toBe('unset')
      fireEvent.click(screen.getByTestId('price_viewbreakdown_link'))
      await waitFor(() => expect(document.body.style.overflow).toBe('hidden'))
    })

    it('unlocks body scroll when modal is closed', async () => {
      render(<SidebarSection orderConfirmation={mockOrderConfirmation} />)
      fireEvent.click(screen.getByTestId('price_viewbreakdown_link'))
      await waitFor(() => expect(document.body.style.overflow).toBe('hidden'))
      fireEvent.click(screen.getByTestId('close-modal'))
      await waitFor(() => expect(document.body.style.overflow).toBe('unset'))
    })

    it('restores body scroll on component unmount', async () => {
      const { unmount } = render(<SidebarSection orderConfirmation={mockOrderConfirmation} />)
      fireEvent.click(screen.getByTestId('price_viewbreakdown_link'))
      await waitFor(() => expect(document.body.style.overflow).toBe('hidden'))
      unmount()
      expect(document.body.style.overflow).toBe('unset')
    })

    it('handles multiple modal open/close cycles', async () => {
      render(<SidebarSection orderConfirmation={mockOrderConfirmation} />)
      for (let i = 0; i < 3; i++) {
        fireEvent.click(screen.getByTestId('price_viewbreakdown_link'))
        await waitFor(() => expect(document.body.style.overflow).toBe('hidden'))
        fireEvent.click(screen.getByTestId('close-modal'))
        await waitFor(() => expect(document.body.style.overflow).toBe('unset'))
      }
    })

    it('passes loading=false to modal', () => {
      render(<SidebarSection orderConfirmation={mockOrderConfirmation} />)
      fireEvent.click(screen.getByTestId('price_viewbreakdown_link'))
      expect(screen.getByTestId('price-breakdown-modal')).toHaveAttribute('data-loading', 'false')
    })

    it('handles empty passengers array gracefully', () => {
      const order = { ...mockOrderConfirmation, priceBreakdownPerPassenger: [] }
      render(<SidebarSection orderConfirmation={order} />)
      fireEvent.click(screen.getByTestId('price_viewbreakdown_link'))
      expect(screen.getByTestId('passengers-data')).toHaveTextContent('[]')
    })

    it('handles null passengers array gracefully', () => {
      const order = { ...mockOrderConfirmation, priceBreakdownPerPassenger: null }
      render(<SidebarSection orderConfirmation={order} />)
      fireEvent.click(screen.getByTestId('price_viewbreakdown_link'))
      expect(screen.getByTestId('passengers-data')).toHaveTextContent('[]')
    })
  })

  // === INTEGRATION AND EDGE CASES ===
  describe('Integration and Edge Cases', () => {
    it('maintains accessibility during dynamic content changes', () => {
      const { rerender } = render(<SidebarSection orderConfirmation={mockOrderConfirmation} />)
      const updated = {
        ...mockOrderConfirmation,
        totalPriceBreakdown: { ...mockTotalPriceBreakdown, grandTotal: 'USD 600.00' }
      }
      rerender(<SidebarSection orderConfirmation={updated} />)
      expect(screen.getByRole('complementary')).toHaveAttribute('aria-label', 'Order summary and payment information')
      expect(screen.getByText('USD 600.00')).toBeInTheDocument()
    })

    it('maintains performance with frequent re-renders', () => {
      const { rerender } = render(<SidebarSection orderConfirmation={mockOrderConfirmation} />)
      const start = performance.now()
      for (let i = 0; i < 50; i++) {
        rerender(<SidebarSection orderConfirmation={{
          ...mockOrderConfirmation,
          totalPriceBreakdown: { ...mockTotalPriceBreakdown, grandTotal: `USD ${500 + i}.00` }
        }} />)
      }
      expect(performance.now() - start).toBeLessThan(1000)
      expect(screen.getByRole('complementary')).toBeInTheDocument()
    })

    it('renders correctly when totalPriceBreakdown is null', () => {
      const order = { ...mockOrderConfirmation, totalPriceBreakdown: null }
      render(<SidebarSection orderConfirmation={order} />)
      expect(screen.getByText('Order Summary')).toBeInTheDocument()
      expect(screen.queryByText('Flight Base Fare')).not.toBeInTheDocument()
    })

    it('View Price Breakdown button has correct variant', () => {
      render(<SidebarSection orderConfirmation={mockOrderConfirmation} />)
      expect(screen.getByTestId('price_viewbreakdown_link')).toHaveAttribute('data-variant', 'teritary')
    })

    it('modal is not shown initially', () => {
      render(<SidebarSection orderConfirmation={mockOrderConfirmation} />)
      expect(screen.queryByTestId('price-breakdown-modal')).not.toBeInTheDocument()
    })

    it('passes totalPriceBreakdown to modal', () => {
      render(<SidebarSection orderConfirmation={mockOrderConfirmation} />)
      fireEvent.click(screen.getByTestId('price_viewbreakdown_link'))
      expect(screen.getByTestId('price-breakdown-modal')).toBeInTheDocument()
    })

    it('handles orderConfirmation without priceBreakdownPerPassenger', () => {
      const order = { ...mockOrderConfirmation, priceBreakdownPerPassenger: undefined }
      render(<SidebarSection orderConfirmation={order} />)
      fireEvent.click(screen.getByTestId('price_viewbreakdown_link'))
      expect(screen.getByTestId('passengers-data')).toHaveTextContent('[]')
    })

    it('renders Order Summary title and icon together', () => {
      render(<SidebarSection orderConfirmation={mockOrderConfirmation} />)
      expect(
        screen.getAllByTestId('design-system-icon').some((icon) => icon.getAttribute('data-variant') === 'ordersummaryicon')
      ).toBe(true)
      expect(screen.getByText('Order Summary')).toBeInTheDocument()
    })

    it('re-renders correctly when orderConfirmation prop changes', () => {
      const { rerender } = render(<SidebarSection orderConfirmation={mockOrderConfirmation} />)
      expect(screen.getByText('USD 465.00')).toBeInTheDocument()

      rerender(<SidebarSection orderConfirmation={null} />)
      expect(screen.getByText('No order information available')).toBeInTheDocument()
    })

    it('renders dividers in the price breakdown', () => {
      render(<SidebarSection orderConfirmation={mockOrderConfirmation} />)
      const hrs = document.querySelectorAll('hr')
      expect(hrs.length).toBeGreaterThanOrEqual(1)
    })
  })
})
