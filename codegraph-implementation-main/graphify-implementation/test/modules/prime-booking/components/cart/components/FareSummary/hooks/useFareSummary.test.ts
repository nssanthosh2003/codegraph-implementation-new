import { renderHook, act } from '@testing-library/react'

jest.mock('@nevioservicecenter/design-system', () => ({
  InputField: jest.fn(),
  DOBPicker: jest.fn()
}))

jest.mock('@/modules/prime-booking/components/passengers-details', () => ({
  usePassengers: jest.fn(() => []),
  useLatestPassengerServiceResponse: jest.fn(() => null),
  useLatestPassengerServiceResponseStatus: jest.fn(() => null),
  useResetPassenger: jest.fn(() => jest.fn()),
  usePassengerDisabledFlag: jest.fn(() => false),
  usePassengerStore: jest.fn((selector?: any) => {
    const state = { setPassengerComposerDisabled: jest.fn() }
    return selector ? selector(state) : state
  })
}))

jest.mock('@/common/contexts/i18n-context', () => ({
  useI18n: jest.fn()
}))

jest.mock('@/modules/prime-booking/components/cart/stores/cartStore', () => ({
  useCartStore: jest.fn()
}))

jest.mock('@/common/store/globalStore', () => ({
  useGlobalStore: jest.fn()
}))

jest.mock('@/common/store/store/globalStore', () => ({
  useGlobalStore: { getState: jest.fn(() => ({ checkoutId: null })) },
  usePassengers: jest.fn(() => [])
}))

jest.mock('@/shared/services/order-confirmation/checkoutConfirmService', () => ({
  checkoutConfirm: jest.fn()
}))

jest.mock('@/shared/services/payment/paymentProcessingService', () => ({
  processPaymentConfirmation: jest.fn()
}))

jest.mock('@/shared/services/retrieveCart/retrieveCartService', () => ({
  retrieveCartService: {
    fetchCartInformation: jest.fn()
  }
}))

jest.mock('@/modules/prime-booking/components/cart/utils/cartPassengerPriceBreakdownDto', () => ({
  mapRetrieveCartResponseToPassengerPriceBreakdown: jest.fn(() => [])
}))

jest.mock('@/modules/prime-booking/components/cart/utils/cartValidationUtils', () => ({
  canProceed: jest.fn(() => true),
  getButtonText: jest.fn(() => 'Proceed to Order Confirmation')
}))

import { useI18n } from '@/common/contexts/i18n-context'
import { useCartStore } from '@/modules/prime-booking/components/cart/stores/cartStore'
import { useGlobalStore } from '@/common/store/globalStore'
import { useGlobalStore as useNewGlobalStore, usePassengers } from '@/common/store/store/globalStore'
import { checkoutConfirm } from '@/shared/services/order-confirmation/checkoutConfirmService'
import { retrieveCartService } from '@/shared/services/retrieveCart/retrieveCartService'
import { canProceed, getButtonText } from '@/modules/prime-booking/components/cart/utils/cartValidationUtils'
import { useFareSummary } from '@/modules/prime-booking/components/cart/components/FareSummary/hooks/useFareSummary'

const mockGlobalStoreReturn = {
  checkoutData: null,
  collapsibleSections: { payment: false },
  bookingStep: 'seats',
  setBookingStep: jest.fn(),
  setOrderId: jest.fn(),
  setCollapsibleSections: jest.fn(),
  isPaymentDetailsConfirmed: false,
  isPaymentFormValid: false,
  setPaymentDetailsConfirmed: jest.fn(),
  setOrderDetails: jest.fn(),
  setRetrieveOrderDetails: jest.fn(),
  setCartOpen: jest.fn(),
  clearCart: jest.fn(),
  setLastSearchPassengers: jest.fn(),
  setEditingPassengerKey: jest.fn(),
  setCartItemBeingChanged: jest.fn(),
  setBoundBeingEdited: jest.fn(),
  orderDetails: null,
  locale: 'en',
  setBoundsOrderConfig: jest.fn()
}

describe('useFareSummary', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (useI18n as jest.Mock).mockReturnValue({ getHomeLabel: jest.fn((key: string, fallback: string) => fallback) });
    (useCartStore as jest.Mock).mockReturnValue({ isProcessing: false, setIsProcessing: jest.fn() });
    (useGlobalStore as jest.Mock).mockReturnValue(mockGlobalStoreReturn);
    (usePassengers as jest.Mock).mockReturnValue([]);
    (useNewGlobalStore as any).getState.mockReturnValue({ checkoutId: null })
  })

  describe('Initial State', () => {
    it('should return all required properties', () => {
      const { result } = renderHook(() => useFareSummary())

      expect(result.current).toHaveProperty('showPriceBreakdown')
      expect(result.current).toHaveProperty('setShowPriceBreakdown')
      expect(result.current).toHaveProperty('apiCartData')
      expect(result.current).toHaveProperty('isLoadingCartData')
      expect(result.current).toHaveProperty('cartDataError')
      expect(result.current).toHaveProperty('showToaster')
      expect(result.current).toHaveProperty('checkoutError')
      expect(result.current).toHaveProperty('isProcessing')
      expect(result.current).toHaveProperty('locale')
      expect(result.current).toHaveProperty('isProceedEnabled')
      expect(result.current).toHaveProperty('buttonText')
      expect(result.current).toHaveProperty('handleToasterClose')
      expect(result.current).toHaveProperty('handlePriceBreakdown')
      expect(result.current).toHaveProperty('handleProceed')
    })

    it('should have correct initial values', () => {
      const { result } = renderHook(() => useFareSummary())

      expect(result.current.showPriceBreakdown).toBe(false)
      expect(result.current.apiCartData).toBeNull()
      expect(result.current.isLoadingCartData).toBe(false)
      expect(result.current.cartDataError).toBeUndefined()
      expect(result.current.showToaster).toBe(false)
      expect(result.current.checkoutError).toBeNull()
      expect(result.current.isProcessing).toBe(false)
      expect(result.current.locale).toBe('en')
    })

    it('should return isProceedEnabled from canProceed', () => {
      (canProceed as jest.Mock).mockReturnValue(true)
      const { result } = renderHook(() => useFareSummary())
      expect(result.current.isProceedEnabled).toBe(true)
    })

    it('should return buttonText from getButtonText', () => {
      (getButtonText as jest.Mock).mockReturnValue('Pay Now')
      const { result } = renderHook(() => useFareSummary())
      expect(result.current.buttonText).toBe('Pay Now')
    })
  })

  describe('setShowPriceBreakdown', () => {
    it('should toggle showPriceBreakdown to true', () => {
      const { result } = renderHook(() => useFareSummary())

      act(() => { result.current.setShowPriceBreakdown(true) })
      expect(result.current.showPriceBreakdown).toBe(true)
    })

    it('should toggle showPriceBreakdown to false', () => {
      const { result } = renderHook(() => useFareSummary())

      act(() => { result.current.setShowPriceBreakdown(true) })
      act(() => { result.current.setShowPriceBreakdown(false) })
      expect(result.current.showPriceBreakdown).toBe(false)
    })
  })

  describe('handleToasterClose', () => {
    it('should hide toaster and clear checkout error', async () => {
      (checkoutConfirm as jest.Mock).mockRejectedValue(new Error('checkout failed'))
      const mockSetIsProcessing = jest.fn();
      (useCartStore as jest.Mock).mockReturnValue({ isProcessing: false, setIsProcessing: mockSetIsProcessing })

      const { result } = renderHook(() => useFareSummary())

      await act(async () => { await result.current.handleProceed() })
      act(() => { result.current.handleToasterClose() })

      expect(result.current.showToaster).toBe(false)
      expect(result.current.checkoutError).toBeNull()
    })
  })

  describe('handlePriceBreakdown', () => {
    it('should set showPriceBreakdown to true', async () => {
      const { result } = renderHook(() => useFareSummary())

      await act(async () => { await result.current.handlePriceBreakdown() })

      expect(result.current.showPriceBreakdown).toBe(true)
    })

    it('should set cartDataError when checkoutId is missing', async () => {
      (useNewGlobalStore as any).getState.mockReturnValue({ checkoutId: null })
      const { result } = renderHook(() => useFareSummary())

      await act(async () => { await result.current.handlePriceBreakdown() })

      expect(result.current.cartDataError).toContain('Checkout ID is missing')
    })

    it('should fetch cart data when checkoutId exists', async () => {
      (useNewGlobalStore as any).getState.mockReturnValue({ checkoutId: 'checkout-123' });
      (retrieveCartService.fetchCartInformation as jest.Mock).mockResolvedValue({ response: {} })

      const { result } = renderHook(() => useFareSummary())

      await act(async () => { await result.current.handlePriceBreakdown() })

      expect(retrieveCartService.fetchCartInformation).toHaveBeenCalledWith('checkout-123')
      expect(result.current.isLoadingCartData).toBe(false)
    })

    it('should set cartDataError when fetch fails', async () => {
      (useNewGlobalStore as any).getState.mockReturnValue({ checkoutId: 'checkout-123' });
      (retrieveCartService.fetchCartInformation as jest.Mock).mockRejectedValue(new Error('Network error'))

      const { result } = renderHook(() => useFareSummary())

      await act(async () => { await result.current.handlePriceBreakdown() })

      expect(result.current.cartDataError).toBe('Network error')
      expect(result.current.isLoadingCartData).toBe(false)
    })

    it('should set generic error when fetch fails with non-Error', async () => {
      (useNewGlobalStore as any).getState.mockReturnValue({ checkoutId: 'checkout-123' });
      (retrieveCartService.fetchCartInformation as jest.Mock).mockRejectedValue('unknown error')

      const { result } = renderHook(() => useFareSummary())

      await act(async () => { await result.current.handlePriceBreakdown() })

      expect(result.current.cartDataError).toBe('Failed to load cart data')
    })
  })

  describe('handleProceed', () => {
    it('should call checkoutConfirm and set processing on success', async () => {
      (checkoutConfirm as jest.Mock).mockResolvedValue(undefined)
      const mockSetIsProcessing = jest.fn();
      (useCartStore as jest.Mock).mockReturnValue({ isProcessing: false, setIsProcessing: mockSetIsProcessing })

      const { result } = renderHook(() => useFareSummary())

      await act(async () => { await result.current.handleProceed() })

      expect(checkoutConfirm).toHaveBeenCalled()
      expect(mockSetIsProcessing).toHaveBeenCalledWith(true)
      expect(mockSetIsProcessing).toHaveBeenCalledWith(false)
    })

    it('should set generic checkoutError on failure', async () => {
      (checkoutConfirm as jest.Mock).mockRejectedValue(new Error('Something went wrong'))
      const mockSetIsProcessing = jest.fn();
      (useCartStore as jest.Mock).mockReturnValue({ isProcessing: false, setIsProcessing: mockSetIsProcessing })

      const { result } = renderHook(() => useFareSummary())

      await act(async () => { await result.current.handleProceed() })

      expect(result.current.checkoutError).toBe('Something went wrong')
    })

    it('should set timeout error for timeout errors', async () => {
      (checkoutConfirm as jest.Mock).mockRejectedValue(new Error('Request timeout occurred'))
      const mockSetIsProcessing = jest.fn();
      (useCartStore as jest.Mock).mockReturnValue({ isProcessing: false, setIsProcessing: mockSetIsProcessing })

      const { result } = renderHook(() => useFareSummary())

      await act(async () => { await result.current.handleProceed() })

      expect(result.current.checkoutError).toContain('timed out')
    })

    it('should set connection error for 503 errors', async () => {
      (checkoutConfirm as jest.Mock).mockRejectedValue(new Error('503 service unavailable'))
      const mockSetIsProcessing = jest.fn();
      (useCartStore as jest.Mock).mockReturnValue({ isProcessing: false, setIsProcessing: mockSetIsProcessing })

      const { result } = renderHook(() => useFareSummary())

      await act(async () => { await result.current.handleProceed() })

      expect(result.current.checkoutError).toContain('Unable to connect')
    })

    it('should set auth error for 401 errors', async () => {
      (checkoutConfirm as jest.Mock).mockRejectedValue(new Error('401 Authentication failed'))
      const mockSetIsProcessing = jest.fn();
      (useCartStore as jest.Mock).mockReturnValue({ isProcessing: false, setIsProcessing: mockSetIsProcessing })

      const { result } = renderHook(() => useFareSummary())

      await act(async () => { await result.current.handleProceed() })

      expect(result.current.checkoutError).toContain('Authentication failed')
    })

    it('should set payment error for payment errors', async () => {
      (checkoutConfirm as jest.Mock).mockRejectedValue(new Error('payment processing failed'))
      const mockSetIsProcessing = jest.fn();
      (useCartStore as jest.Mock).mockReturnValue({ isProcessing: false, setIsProcessing: mockSetIsProcessing })

      const { result } = renderHook(() => useFareSummary())

      await act(async () => { await result.current.handleProceed() })

      expect(result.current.checkoutError).toContain('Payment processing failed')
    })

    it('should show toaster when checkoutError is set', async () => {
      (checkoutConfirm as jest.Mock).mockRejectedValue(new Error('error'))
      const mockSetIsProcessing = jest.fn();
      (useCartStore as jest.Mock).mockReturnValue({ isProcessing: false, setIsProcessing: mockSetIsProcessing })

      const { result } = renderHook(() => useFareSummary())

      await act(async () => { await result.current.handleProceed() })

      expect(result.current.showToaster).toBe(true)
    })

    it('should set default error message for non-Error rejections', async () => {
      (checkoutConfirm as jest.Mock).mockRejectedValue('unknown')
      const mockSetIsProcessing = jest.fn();
      (useCartStore as jest.Mock).mockReturnValue({ isProcessing: false, setIsProcessing: mockSetIsProcessing })

      const { result } = renderHook(() => useFareSummary())

      await act(async () => { await result.current.handleProceed() })

      expect(result.current.checkoutError).toContain('An error occurred')
    })
  })
})
