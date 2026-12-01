import { useMemo } from 'react'

interface BookingStep {
  key: string
  titleKey: string
  completed: boolean
  locked: boolean
  isOrderConfirmation?: boolean
}

interface UseBookingStepsProps {
  hasOrderConfirmation: boolean
  cartItemsLength: number
  isPaxComplete: boolean
  paymentComplete: boolean
  isOrderComplete: boolean
  locale: string
}

export function useBookingSteps({
  hasOrderConfirmation,
  cartItemsLength,
  isPaxComplete,
  paymentComplete,
  isOrderComplete,
  locale
}: UseBookingStepsProps): BookingStep[] {
  return useMemo(() => {
    const steps: BookingStep[] = [
      {
        key: 'passengers',
        titleKey: 'passengerDetailsTitle',
        completed: isPaxComplete,
        locked: cartItemsLength === 0
      },
      {
        key: 'payment',
        titleKey: 'paymentTitle',
        completed: paymentComplete,
        locked: !isPaxComplete
      }
    ]

    // Add order confirmation step if needed
    if (hasOrderConfirmation) {
      steps.push({
        key: 'order-confirmation',
        titleKey: 'orderConfirmationTitle',
        completed: isOrderComplete,
        locked: !paymentComplete,
        isOrderConfirmation: true
      })
    }

    return steps
  }, [
    hasOrderConfirmation,
    cartItemsLength,
    isPaxComplete,
    paymentComplete,
    isOrderComplete
  ])
}