import { useEffect, useState } from 'react'
import { getPaymentStatus } from '../services/paymentLink.service'
import type { PaymentStatusItem } from '../types'

/**
 * Fetches the latest payment statuses for an order once the given condition becomes true
 * (e.g. when the Payment tab is entered from the cart's "Proceed to Pay" flow)
 */
export function useExistingStatus(
  shouldFetch: boolean,
  orderId: string | undefined,
  orderCreatedAt: number | undefined
): { statuses: PaymentStatusItem[]; isLoading: boolean } {
  const [statuses, setStatuses] = useState<PaymentStatusItem[]>([])
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (!shouldFetch || !orderId || !orderCreatedAt) return
    setIsLoading(true)
    getPaymentStatus(orderId, orderCreatedAt)
      .then(setStatuses)
      .catch((error) => console.error('❌ [Payment Tab] Error fetching payment status:', error))
      .finally(() => setIsLoading(false))
  }, [shouldFetch, orderId, orderCreatedAt])

  return { statuses, isLoading }
}
