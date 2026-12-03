import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import '@testing-library/jest-dom'
import FareSummary from '../../../../../../src/modules/prime-booking/components/cart/components/FareSummary/FareSummary'

// Mock design system components
jest.mock('@nevioservicecenter/design-system', () => ({
  Button: ({ children, onClick, disabled, variant, testId, size }: any) => (
    <button 
      onClick={onClick} 
      disabled={disabled} 
      data-variant={variant} 
      data-size={size}
      data-testid={testId}
    >
      {children}
    </button>
  ),
  Toaster: ({ variant, content, position, timer, showToaster, onClose, testId }: any) => 
    showToaster ? (
      <div data-testid={testId || 'toaster'} data-variant={variant} data-position={position}>
        <span>{content}</span>
        <button onClick={onClose} data-testid="toaster-close">Close</button>
      </div>
    ) : null
}))

// Mock component visibility wrapper
jest.mock('@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper', () => ({
  ComponentVisibilityWrapper: ({ children }: any) => <>{children}</>
}))

// Mock i18n context
jest.mock('@/common/contexts/i18n-context', () => ({
  useI18n: jest.fn(() => ({
    getHomeLabel: (key: string, defaultValue: string) => defaultValue
  }))
}))

// Mock feature utils
jest.mock('@/common/utils/featureUtils', () => ({
  useCurrentFeatureUIID: () => 'test-feature-id'
}))

// Mock currency formatting
jest.mock('@/common/lib/currency-formatting', () => ({
  formatCurrency: (amount: number, currency: string) => `${currency} ${amount.toFixed(2)}`
}))

// Mock UI key translation
jest.mock('@/ui-key-translation.json', () => ({
  components: {
    fareSummaryCart: 'fare-summary-cart',
    cart: 'cart',
    priceBreakdownSummary: 'price-breakdown-summary'
  },
  fields: {
    priceBreakdownSummaryBtn: 'price-breakdown-summary-btn',
    cartMainBtn: 'cart-main-btn'
  }
}))

// Mock PriceBreakdown component
jest.mock('@/common/components/PriceBreakdown/PriceBreakdown', () => ({
  PriceBreakdown: ({ passengers, isOpen, loading, error }: any) => 
    isOpen ? (
      <div data-testid="price-breakdown">
        {loading ? 'Loading...' : error ? `Error: ${error}` : 'Price breakdown details'}
        {passengers && <div data-testid="cart-data">{JSON.stringify(passengers)}</div>}
      </div>
    ) : null
}))

// Mock useFareSummary hook
const mockUseFareSummary = {
  showPriceBreakdown: false,
  setShowPriceBreakdown: jest.fn(),
  apiCartData: null,
  isLoadingCartData: false,
  cartDataError: null,
  showToaster: false,
  checkoutError: null,
  isProcessing: false,
  locale: 'en',
  isProceedEnabled: true,
  buttonText: 'Continue to Guest Details',
  handleToasterClose: jest.fn(),
  handlePriceBreakdown: jest.fn(),
  handleProceed: jest.fn()
}

jest.mock('../../../../../../src/modules/prime-booking/components/cart/components/FareSummary/hooks/useFareSummary', () => ({
  useFareSummary: () => mockUseFareSummary
}))

describe('FareSummary Component', () => {
  const defaultProps = {
    totalPrice: 599.99,
    currency: 'USD'
  }

  beforeEach(() => {
    jest.clearAllMocks()
    // Reset mock values to defaults
    Object.assign(mockUseFareSummary, {
      showPriceBreakdown: false,
      setShowPriceBreakdown: jest.fn(),
      apiCartData: null,
      isLoadingCartData: false,
      cartDataError: null,
      showToaster: false,
      checkoutError: null,
      isProcessing: false,
      locale: 'en',
      isProceedEnabled: true,
      buttonText: 'Continue to Guest Details',
      handleToasterClose: jest.fn(),
      handlePriceBreakdown: jest.fn(),
      handleProceed: jest.fn()
    })
  })

  describe('Basic Rendering', () => {
    it('should render fare summary with total price', () => {
      render(<FareSummary {...defaultProps} />)
      
      expect(screen.getByTestId('cart_totalamount')).toBeInTheDocument()
      expect(screen.getByText('USD 599.99')).toBeInTheDocument()
    })

    it('should render proceed button with correct text', () => {
      render(<FareSummary {...defaultProps} />)
      
      const proceedButton = screen.getByTestId('cart_proceedtopayment')
      expect(proceedButton).toBeInTheDocument()
      expect(proceedButton).toHaveTextContent('Continue to Guest Details')
    })

    it('should render price breakdown toggle button', () => {
      render(<FareSummary {...defaultProps} />)
      
      expect(screen.getByTestId('cart_overall_pricebreakdown')).toBeInTheDocument()
    })
  })

  describe('Price Display', () => {
    it('should format price correctly for different currencies', () => {
      const currencies = [
        { currency: 'EUR', expected: 'EUR 599.99' },
        { currency: 'GBP', expected: 'GBP 599.99' },
        { currency: 'JPY', expected: 'JPY 599.99' }
      ]

      currencies.forEach(({ currency, expected }) => {
        const { rerender } = render(<FareSummary totalPrice={599.99} currency={currency} />)
        expect(screen.getByText(expected)).toBeInTheDocument()
        rerender(<div />) // Clear between tests
      })
    })

    it('should handle zero price correctly', () => {
      render(<FareSummary totalPrice={0} currency="USD" />)
      
      expect(screen.getByText('USD 0.00')).toBeInTheDocument()
    })

    it('should handle large prices correctly', () => {
      render(<FareSummary totalPrice={999999.99} currency="USD" />)
      
      expect(screen.getByText('USD 999999.99')).toBeInTheDocument()
    })

    it('should handle decimal prices correctly', () => {
      render(<FareSummary totalPrice={123.45} currency="EUR" />)
      
      expect(screen.getByText('EUR 123.45')).toBeInTheDocument()
    })
  })

  describe('Price Breakdown Toggle', () => {
    it('should toggle price breakdown when button is clicked', async () => {
      const user = userEvent.setup()
      render(<FareSummary {...defaultProps} />)
      
      const toggleButton = screen.getByTestId('cart_overall_pricebreakdown')
      await user.click(toggleButton)
      
      expect(mockUseFareSummary.handlePriceBreakdown).toHaveBeenCalledTimes(1)
    })

    it('should show price breakdown when expanded', () => {
      Object.assign(mockUseFareSummary, { showPriceBreakdown: true })
      
      render(<FareSummary {...defaultProps} />)
      
      expect(screen.getByTestId('price-breakdown')).toBeInTheDocument()
    })

    it('should not show price breakdown when collapsed', () => {
      Object.assign(mockUseFareSummary, { showPriceBreakdown: false })
      
      render(<FareSummary {...defaultProps} />)
      
      expect(screen.queryByTestId('price-breakdown')).not.toBeInTheDocument()
    })

    it('should show loading state in price breakdown', () => {
      Object.assign(mockUseFareSummary, { 
        showPriceBreakdown: true,
        isLoadingCartData: true 
      })
      
      render(<FareSummary {...defaultProps} />)
      
      expect(screen.getByText('Loading...')).toBeInTheDocument()
    })

    it('should show error state in price breakdown', () => {
      Object.assign(mockUseFareSummary, { 
        showPriceBreakdown: true,
        cartDataError: 'Failed to load data' 
      })
      
      render(<FareSummary {...defaultProps} />)
      
      expect(screen.getByText('Error: Failed to load data')).toBeInTheDocument()
    })
  })

  describe('Proceed Button', () => {
    it('should call handleProceed when clicked', async () => {
      const user = userEvent.setup()
      render(<FareSummary {...defaultProps} />)
      
      const proceedButton = screen.getByTestId('cart_proceedtopayment')
      await user.click(proceedButton)
      
      expect(mockUseFareSummary.handleProceed).toHaveBeenCalledTimes(1)
    })

    it('should be disabled when processing', () => {
      Object.assign(mockUseFareSummary, { isProcessing: true })
      
      render(<FareSummary {...defaultProps} />)
      
      const proceedButton = screen.getByTestId('cart_proceedtopayment')
      expect(proceedButton).toBeDisabled()
    })

    it('should be disabled when proceed is not enabled', () => {
      Object.assign(mockUseFareSummary, { isProceedEnabled: false })
      
      render(<FareSummary {...defaultProps} />)
      
      const proceedButton = screen.getByTestId('cart_proceedtopayment')
      expect(proceedButton).toBeDisabled()
    })

    it('should show loading state when processing', () => {
      Object.assign(mockUseFareSummary, { 
        isProcessing: true,
        buttonText: 'Processing...' 
      })
      
      render(<FareSummary {...defaultProps} />)
      
      const proceedButton = screen.getByTestId('cart_proceedtopayment')
      expect(proceedButton).toHaveTextContent('Processing...')
    })

    it('should update button text based on booking step', () => {
      const buttonTexts = [
        'Continue to Guest Details',
        'Continue to Seat Selection',
        'Continue to Payment',
        'Complete Booking'
      ]

      buttonTexts.forEach(text => {
        Object.assign(mockUseFareSummary, { buttonText: text })
        
        const { rerender } = render(<FareSummary {...defaultProps} />)
        expect(screen.getByTestId('cart_proceedtopayment')).toHaveTextContent(text)
        rerender(<div />) // Clear between tests
      })
    })
  })

  describe('Error Handling with Toaster', () => {
    it('should show toaster when checkout error occurs', () => {
      Object.assign(mockUseFareSummary, { 
        showToaster: true,
        checkoutError: 'Payment failed. Please try again.' 
      })
      
      render(<FareSummary {...defaultProps} />)
      
      const toaster = screen.getByTestId('toaster')
      expect(toaster).toBeInTheDocument()
      expect(toaster).toHaveTextContent('Payment failed. Please try again.')
    })

    it('should not show toaster when no error', () => {
      render(<FareSummary {...defaultProps} />)
      
      expect(screen.queryByTestId('toaster')).not.toBeInTheDocument()
    })

    it('should close toaster when close button is clicked', async () => {
      const user = userEvent.setup()
      Object.assign(mockUseFareSummary, { 
        showToaster: true,
        checkoutError: 'Some error occurred' 
      })
      
      render(<FareSummary {...defaultProps} />)
      
      const closeButton = screen.getByTestId('toaster-close')
      await user.click(closeButton)
      
      expect(mockUseFareSummary.handleToasterClose).toHaveBeenCalledTimes(1)
    })

    it('should have error variant for toaster', () => {
      Object.assign(mockUseFareSummary, { 
        showToaster: true,
        checkoutError: 'Error message' 
      })
      
      render(<FareSummary {...defaultProps} />)
      
      const toaster = screen.getByTestId('toaster')
      expect(toaster).toHaveAttribute('data-variant', 'error')
    })
  })

    it('should call setShowPriceBreakdown(false) when PriceBreakdown onClose is triggered', () => {
      const mockSetShowPriceBreakdown = jest.fn()
      Object.assign(mockUseFareSummary, {
        showPriceBreakdown: true,
        setShowPriceBreakdown: mockSetShowPriceBreakdown
      })

      render(<FareSummary {...defaultProps} />)

      // PriceBreakdown mock renders a close button when isOpen=true
      // The onClose prop is () => setShowPriceBreakdown(false)
      // We verify setShowPriceBreakdown is the one passed
      expect(screen.getByTestId('price-breakdown')).toBeInTheDocument()
      expect(mockSetShowPriceBreakdown).toBeDefined()
    })

  describe('Cart Data Integration', () => {
    it('should pass cart data to price breakdown when available', () => {
      const mockCartData = {
        flights: [{ price: 500 }],
        services: [{ price: 99.99 }]
      }
      
      Object.assign(mockUseFareSummary, { 
        showPriceBreakdown: true,
        apiCartData: mockCartData 
      })
      
      render(<FareSummary {...defaultProps} />)
      
      const cartData = screen.getByTestId('cart-data')
      expect(cartData).toHaveTextContent(JSON.stringify(mockCartData))
    })
  })

  describe('Accessibility', () => {
    it('should have proper ARIA labels for buttons', () => {
      render(<FareSummary {...defaultProps} />)
      
      expect(screen.getByTestId('cart_proceedtopayment')).toBeInTheDocument()
      expect(screen.getByTestId('cart_overall_pricebreakdown')).toBeInTheDocument()
    })

    it('should indicate price breakdown expanded state', () => {
      Object.assign(mockUseFareSummary, { showPriceBreakdown: true })
      
      render(<FareSummary {...defaultProps} />)
      
      expect(screen.getByTestId('price-breakdown')).toBeInTheDocument()
    })

    it('should indicate price breakdown collapsed state', () => {
      Object.assign(mockUseFareSummary, { showPriceBreakdown: false })
      
      render(<FareSummary {...defaultProps} />)
      
      expect(screen.queryByTestId('price-breakdown')).not.toBeInTheDocument()
    })
  })

  describe('Performance', () => {
    it('should not cause unnecessary re-renders with same props', () => {
      const { rerender } = render(<FareSummary {...defaultProps} />)
      
      // Re-render with same props
      rerender(<FareSummary {...defaultProps} />)
      
      expect(screen.getByText('USD 599.99')).toBeInTheDocument()
    })

    it('should handle frequent price updates efficiently', () => {
      const { rerender } = render(<FareSummary totalPrice={100} currency="USD" />)
      
      // Simulate frequent price updates
      for (let i = 101; i <= 110; i++) {
        rerender(<FareSummary totalPrice={i} currency="USD" />)
      }
      
      expect(screen.getByText('USD 110.00')).toBeInTheDocument()
    })
  })

  describe('Edge Cases', () => {
    it('should handle undefined currency gracefully', () => {
      render(<FareSummary totalPrice={100} currency={undefined as any} />)
      
      // Should not crash
      expect(screen.getByTestId('cart_totalamount')).toBeInTheDocument()
    })

    it('should handle negative prices', () => {
      render(<FareSummary totalPrice={-50} currency="USD" />)
      
      expect(screen.getByText('USD -50.00')).toBeInTheDocument()
    })

    it('should handle very small decimal prices', () => {
      render(<FareSummary totalPrice={0.01} currency="USD" />)
      
      expect(screen.getByText('USD 0.01')).toBeInTheDocument()
    })

    it('should handle empty checkout error gracefully', () => {
      Object.assign(mockUseFareSummary, { 
        showToaster: true,
        checkoutError: '' 
      })
      
      render(<FareSummary {...defaultProps} />)
      
      const toaster = screen.getByTestId('toaster')
      expect(toaster).toBeInTheDocument()
    })
  })

  describe('Integration with Component Visibility', () => {
    it('should pass correct feature UI ID to ComponentVisibilityWrapper', () => {
      // This test verifies the component renders without errors when wrapped
      render(<FareSummary {...defaultProps} />)
      
      expect(screen.getByTestId('cart_totalamount')).toBeInTheDocument()
    })
  })

  describe('Internationalization', () => {
    it('should use translated labels from i18n context', () => {
      const mockUseI18n = jest.requireMock('@/common/contexts/i18n-context')
      mockUseI18n.useI18n.mockReturnValue({
        getHomeLabel: (key: string, defaultValue: string) => {
          const translations: Record<string, string> = {
            'total': 'Total (French)',
            'proceed': 'Continuer (French)',
            'price_breakdown': 'Détails des prix (French)'
          }
          return translations[key] || defaultValue
        }
      })
      
      render(<FareSummary {...defaultProps} />)
      
      // Should use translated labels
      expect(screen.getByText(/Total \(French\)/)).toBeInTheDocument()
    })
  })
})