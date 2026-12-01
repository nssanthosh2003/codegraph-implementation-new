/**
 * usePayeeConfirmation Hook Tests
 * Test suite for payee confirmation flow
 */
import { renderHook, act, waitFor } from '@testing-library/react'
import { usePayeeConfirmation } from '@/modules/prime-booking/hooks/use-payee-confirmation'
import { useGlobalStore } from '@/common/store/globalStore'
import { usePaymentStore } from '@/modules/prime-booking/components/payment-link/stores/paymentStore'
import { processPayeeConfirmation } from '@/shared/services/payment/paymentFlowService'
import type { PayeeFormData } from '@/common/components/PayeeDetails/types'

// Mock dependencies
jest.mock('@/common/store/globalStore')
jest.mock('@/modules/prime-booking/components/payment-link/stores/paymentStore')
jest.mock('@/shared/services/payment/paymentFlowService')

describe('usePayeeConfirmation', () => {
  const mockSetRetrieveOrderDetails = jest.fn()
  const mockSetBookingStep = jest.fn()
  const mockSetCollapsibleSections = jest.fn()
  const mockSetCartOpen = jest.fn()
  const mockClearCart = jest.fn()
  const mockSetLastSearchPassengers = jest.fn()
  const mockSetEditingPassengerKey = jest.fn()
  const mockSetCartItemBeingChanged = jest.fn()
  const mockSetBoundBeingEdited = jest.fn()
  const mockSetBoundsOrderConfig = jest.fn()

  const validPayeeData: PayeeFormData = {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john@example.com',
    contactNumber: '+1234567890',
    language: 'en',
    country: 'US',
    officeId: 'NYC-01',
    remarks: 'Test payment remarks'
  }

  beforeEach(() => {
    jest.clearAllMocks()

    // Mock useGlobalStore
    ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
      orderDetails: {
        creationDateTime: '2026-05-19T10:00:00Z'
      },
      setRetrieveOrderDetails: mockSetRetrieveOrderDetails,
      setBookingStep: mockSetBookingStep,
      setCollapsibleSections: mockSetCollapsibleSections,
      setCartOpen: mockSetCartOpen,
      clearCart: mockClearCart,
      setLastSearchPassengers: mockSetLastSearchPassengers,
      setEditingPassengerKey: mockSetEditingPassengerKey,
      setCartItemBeingChanged: mockSetCartItemBeingChanged,
      setBoundBeingEdited: mockSetBoundBeingEdited,
      setBoundsOrderConfig: mockSetBoundsOrderConfig
    })

    // Mock usePaymentStore
    ;(usePaymentStore as unknown as jest.Mock).mockReturnValue({
      orderId: 'ORD-12345'
    })

    // Mock processPayeeConfirmation
    ;(processPayeeConfirmation as jest.Mock).mockResolvedValue(undefined)
  })

  describe('Initial State', () => {
    it('initializes with isProcessing false', () => {
      const { result } = renderHook(() => usePayeeConfirmation())

      expect(result.current.isProcessing).toBe(false)
    })

    it('initializes with null error', () => {
      const { result } = renderHook(() => usePayeeConfirmation())

      expect(result.current.error).toBeNull()
    })

    it('provides handlePayeeConfirm function', () => {
      const { result } = renderHook(() => usePayeeConfirmation())

      expect(typeof result.current.handlePayeeConfirm).toBe('function')
    })
  })

  describe('Successful Confirmation', () => {
    it('calls processPayeeConfirmation with correct arguments', async () => {
      const { result } = renderHook(() => usePayeeConfirmation())

      await act(async () => {
        await result.current.handlePayeeConfirm(validPayeeData)
      })

      expect(processPayeeConfirmation).toHaveBeenCalledWith(
        validPayeeData,
        'ORD-12345',
        '2026-05-19T10:00:00Z',
        mockSetRetrieveOrderDetails,
        mockSetBookingStep,
        mockSetCollapsibleSections,
        mockSetCartOpen,
        mockClearCart,
        mockSetLastSearchPassengers,
        mockSetEditingPassengerKey,
        mockSetCartItemBeingChanged,
        mockSetBoundBeingEdited,
        mockSetBoundsOrderConfig
      )
    })

    it('sets isProcessing to true during processing', async () => {
      let resolveProcessing: () => void
      const processingPromise = new Promise<void>((resolve) => {
        resolveProcessing = resolve
      })
      ;(processPayeeConfirmation as jest.Mock).mockReturnValue(processingPromise)

      const { result } = renderHook(() => usePayeeConfirmation())

      let processingStatus = false

      act(() => {
        result.current.handlePayeeConfirm(validPayeeData).then(() => {})
      })

      await waitFor(() => {
        processingStatus = result.current.isProcessing
        expect(processingStatus).toBe(true)
      })

      act(() => {
        resolveProcessing!()
      })

      await waitFor(() => {
        expect(result.current.isProcessing).toBe(false)
      })
    })

    it('sets isProcessing to false after completion', async () => {
      const { result } = renderHook(() => usePayeeConfirmation())

      await act(async () => {
        await result.current.handlePayeeConfirm(validPayeeData)
      })

      expect(result.current.isProcessing).toBe(false)
    })

    it('clears error on successful confirmation', async () => {
      const { result } = renderHook(() => usePayeeConfirmation())

      // Set an error first
      ;(processPayeeConfirmation as jest.Mock).mockRejectedValueOnce(new Error('Test error'))

      await act(async () => {
        try {
          await result.current.handlePayeeConfirm(validPayeeData)
        } catch {}
      })

      expect(result.current.error).toBe('Test error')

      // Now succeed
      ;(processPayeeConfirmation as jest.Mock).mockResolvedValue(undefined)

      await act(async () => {
        await result.current.handlePayeeConfirm(validPayeeData)
      })

      expect(result.current.error).toBeNull()
    })
  })

  describe('Error Handling', () => {
    it('returns error when orderId is missing', async () => {
      ;(usePaymentStore as unknown as jest.Mock).mockReturnValue({
        orderId: null
      })

      const { result } = renderHook(() => usePayeeConfirmation())

      await act(async () => {
        await result.current.handlePayeeConfirm(validPayeeData)
      })

      expect(result.current.error).toBe('No order ID available. Please try again.')
      expect(processPayeeConfirmation).not.toHaveBeenCalled()
    })

    it('returns error when creationDateTime is missing', async () => {
      ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
        orderDetails: null,
        setRetrieveOrderDetails: mockSetRetrieveOrderDetails,
        setBookingStep: mockSetBookingStep,
        setCollapsibleSections: mockSetCollapsibleSections,
        setCartOpen: mockSetCartOpen,
        clearCart: mockClearCart,
        setLastSearchPassengers: mockSetLastSearchPassengers,
        setEditingPassengerKey: mockSetEditingPassengerKey,
        setCartItemBeingChanged: mockSetCartItemBeingChanged,
        setBoundBeingEdited: mockSetBoundBeingEdited,
        setBoundsOrderConfig: mockSetBoundsOrderConfig
      })

      const { result } = renderHook(() => usePayeeConfirmation())

      await act(async () => {
        await result.current.handlePayeeConfirm(validPayeeData)
      })

      expect(result.current.error).toBe('Order creation time not available. Please try again.')
      expect(processPayeeConfirmation).not.toHaveBeenCalled()
    })

    it('sets error message when processPayeeConfirmation fails', async () => {
      const testError = new Error('Payment processing failed')
      ;(processPayeeConfirmation as jest.Mock).mockRejectedValue(testError)

      const { result } = renderHook(() => usePayeeConfirmation())

      await act(async () => {
        try {
          await result.current.handlePayeeConfirm(validPayeeData)
        } catch (err) {
          expect(err).toBe(testError)
        }
      })

      expect(result.current.error).toBe('Payment processing failed')
    })

    it('sets generic error message for non-Error exceptions', async () => {
      ;(processPayeeConfirmation as jest.Mock).mockRejectedValue('String error')

      const { result } = renderHook(() => usePayeeConfirmation())

      await act(async () => {
        try {
          await result.current.handlePayeeConfirm(validPayeeData)
        } catch {}
      })

      expect(result.current.error).toBe('Failed to process payment. Please try again.')
    })

    it('rethrows error after handling', async () => {
      const testError = new Error('Test error')
      ;(processPayeeConfirmation as jest.Mock).mockRejectedValue(testError)

      const { result } = renderHook(() => usePayeeConfirmation())

      await expect(
        act(async () => {
          await result.current.handlePayeeConfirm(validPayeeData)
        })
      ).rejects.toThrow('Test error')
    })

    it('sets isProcessing to false even after error', async () => {
      ;(processPayeeConfirmation as jest.Mock).mockRejectedValue(new Error('Test error'))

      const { result } = renderHook(() => usePayeeConfirmation())

      await act(async () => {
        try {
          await result.current.handlePayeeConfirm(validPayeeData)
        } catch {}
      })

      expect(result.current.isProcessing).toBe(false)
    })
  })

  describe('Multiple Calls', () => {
    it('handles consecutive successful calls', async () => {
      const { result } = renderHook(() => usePayeeConfirmation())

      await act(async () => {
        await result.current.handlePayeeConfirm(validPayeeData)
      })

      expect(processPayeeConfirmation).toHaveBeenCalledTimes(1)

      await act(async () => {
        await result.current.handlePayeeConfirm(validPayeeData)
      })

      expect(processPayeeConfirmation).toHaveBeenCalledTimes(2)
    })

    it('handles error followed by success', async () => {
      const { result } = renderHook(() => usePayeeConfirmation())

      // First call fails
      ;(processPayeeConfirmation as jest.Mock).mockRejectedValueOnce(new Error('First error'))

      await act(async () => {
        try {
          await result.current.handlePayeeConfirm(validPayeeData)
        } catch {}
      })

      expect(result.current.error).toBe('First error')

      // Second call succeeds
      ;(processPayeeConfirmation as jest.Mock).mockResolvedValue(undefined)

      await act(async () => {
        await result.current.handlePayeeConfirm(validPayeeData)
      })

      expect(result.current.error).toBeNull()
    })
  })

  describe('State Dependencies', () => {
    it('updates callback when orderId changes', async () => {
      const { rerender } = renderHook(() => usePayeeConfirmation())

      ;(usePaymentStore as unknown as jest.Mock).mockReturnValue({
        orderId: 'ORD-67890'
      })

      rerender()

      const { result } = renderHook(() => usePayeeConfirmation())

      await act(async () => {
        await result.current.handlePayeeConfirm(validPayeeData)
      })

      expect(processPayeeConfirmation).toHaveBeenCalledWith(
        validPayeeData,
        'ORD-67890',
        expect.any(String),
        expect.any(Function),
        expect.any(Function),
        expect.any(Function),
        expect.any(Function),
        expect.any(Function),
        expect.any(Function),
        expect.any(Function),
        expect.any(Function),
        expect.any(Function),
        expect.any(Function)
      )
    })

    it('updates callback when creationDateTime changes', async () => {
      const { rerender } = renderHook(() => usePayeeConfirmation())

      ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
        orderDetails: {
          creationDateTime: '2026-05-20T12:00:00Z'
        },
        setRetrieveOrderDetails: mockSetRetrieveOrderDetails,
        setBookingStep: mockSetBookingStep,
        setCollapsibleSections: mockSetCollapsibleSections,
        setCartOpen: mockSetCartOpen,
        clearCart: mockClearCart,
        setLastSearchPassengers: mockSetLastSearchPassengers,
        setEditingPassengerKey: mockSetEditingPassengerKey,
        setCartItemBeingChanged: mockSetCartItemBeingChanged,
        setBoundBeingEdited: mockSetBoundBeingEdited,
        setBoundsOrderConfig: mockSetBoundsOrderConfig
      })

      rerender()

      const { result } = renderHook(() => usePayeeConfirmation())

      await act(async () => {
        await result.current.handlePayeeConfirm(validPayeeData)
      })

      expect(processPayeeConfirmation).toHaveBeenCalledWith(
        validPayeeData,
        expect.any(String),
        '2026-05-20T12:00:00Z',
        expect.any(Function),
        expect.any(Function),
        expect.any(Function),
        expect.any(Function),
        expect.any(Function),
        expect.any(Function),
        expect.any(Function),
        expect.any(Function),
        expect.any(Function),
        expect.any(Function)
      )
    })
  })

  describe('Edge Cases', () => {
    it('handles empty orderId string', async () => {
      ;(usePaymentStore as unknown as jest.Mock).mockReturnValue({
        orderId: ''
      })

      const { result } = renderHook(() => usePayeeConfirmation())

      await act(async () => {
        await result.current.handlePayeeConfirm(validPayeeData)
      })

      expect(result.current.error).toBe('No order ID available. Please try again.')
    })

    it('handles undefined orderDetails', async () => {
      ;(useGlobalStore as unknown as jest.Mock).mockReturnValue({
        orderDetails: undefined,
        setRetrieveOrderDetails: mockSetRetrieveOrderDetails,
        setBookingStep: mockSetBookingStep,
        setCollapsibleSections: mockSetCollapsibleSections,
        setCartOpen: mockSetCartOpen,
        clearCart: mockClearCart,
        setLastSearchPassengers: mockSetLastSearchPassengers,
        setEditingPassengerKey: mockSetEditingPassengerKey,
        setCartItemBeingChanged: mockSetCartItemBeingChanged,
        setBoundBeingEdited: mockSetBoundBeingEdited,
        setBoundsOrderConfig: mockSetBoundsOrderConfig
      })

      const { result } = renderHook(() => usePayeeConfirmation())

      await act(async () => {
        await result.current.handlePayeeConfirm(validPayeeData)
      })

      expect(result.current.error).toBe('Order creation time not available. Please try again.')
    })

    it('handles empty payee data', async () => {
      const emptyPayeeData: PayeeFormData = {
        firstName: '',
        lastName: '',
        email: '',
        contactNumber: '',
        language: '',
        country: '',
        officeId: '',
        remarks: ''
      }

      const { result } = renderHook(() => usePayeeConfirmation())

      await act(async () => {
        await result.current.handlePayeeConfirm(emptyPayeeData)
      })

      expect(processPayeeConfirmation).toHaveBeenCalledWith(
        emptyPayeeData,
        expect.any(String),
        expect.any(String),
        expect.any(Function),
        expect.any(Function),
        expect.any(Function),
        expect.any(Function),
        expect.any(Function),
        expect.any(Function),
        expect.any(Function),
        expect.any(Function),
        expect.any(Function),
        expect.any(Function)
      )
    })
  })
})
