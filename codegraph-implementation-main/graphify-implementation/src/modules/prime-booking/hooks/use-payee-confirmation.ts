/**
 * usePayeeConfirmation Hook
 * Handles the confirmation flow when user clicks "Confirm" in PayeeDetails panel
 */
import { useCallback, useState } from 'react'
import { useGlobalStore } from '@/common/store/globalStore'
import { useGlobalStore as useNewGlobalStore } from '@/common/store/store/globalStore'
import { usePaymentStore } from '@/modules/prime-booking/components/payment-link/stores/paymentStore'
import { processPayeeConfirmation } from '@/shared/services/payment/paymentFlowService'
import type { PayeeFormData } from '@/common/components/PayeeDetails/types'

export function usePayeeConfirmation() {
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const {
    orderDetails,
    setRetrieveOrderDetails,
    setBookingStep,
    setCollapsibleSections,
    setCartOpen,
    clearCart,
    setLastSearchPassengers,
    setEditingPassengerKey,
    setCartItemBeingChanged,
    setBoundBeingEdited,
    setBoundsOrderConfig
  } = useGlobalStore()

  const { orderId } = usePaymentStore()

  const handlePayeeConfirm = useCallback(
    async (payeeData: PayeeFormData) => {
      if (!orderId) {
        setError('No order ID available. Please try again.')
        return
      }

      const orderCreatedAt = orderDetails?.creationDateTime
      if (!orderCreatedAt) {
        setError('Order creation time not available. Please try again.')
        return
      }

      try {
        setIsProcessing(true)
        useNewGlobalStore.getState().setUiLocked(true)
        setError(null)

        await processPayeeConfirmation(
          payeeData,
          orderId,
          orderCreatedAt, // Pass creationDateTime from order details
          setRetrieveOrderDetails,
          setBookingStep,
          setCollapsibleSections,
          setCartOpen,
          clearCart,
          setLastSearchPassengers,
          setEditingPassengerKey,
          setCartItemBeingChanged,
          setBoundBeingEdited,
          setBoundsOrderConfig
        )
      } catch (err) {
        let errorMessage = 'Failed to process payment. Please try again.'
        if (err instanceof Error) {
          errorMessage = err.message
        }
        setError(errorMessage)
        throw err
      } finally {
        setIsProcessing(false)
        useNewGlobalStore.getState().setUiLocked(false)
      }
    },
    [
      orderId,
      orderDetails?.creationDateTime,
      setRetrieveOrderDetails,
      setBookingStep,
      setCollapsibleSections,
      setCartOpen,
      clearCart,
      setLastSearchPassengers,
      setEditingPassengerKey,
      setCartItemBeingChanged,
      setBoundBeingEdited,
      setBoundsOrderConfig
    ]
  )

  return {
    handlePayeeConfirm,
    isProcessing,
    error
  }
}
