/**
 * Payment Flow Service
 * Handles the split payment flow:
 * Phase 1: "Proceed to Pay" → Order Confirmation API → Open PayeeDetails panel
 * Phase 2: "Confirm" in PayeeDetails → Payment Link + Order Retrieve → Redirect to Order Confirmation
 */

import { useGlobalStore } from '@/common/store/globalStore'
import { useGlobalStore as useCheckoutStore } from '@/common/store/store/globalStore'
import { usePaymentStore } from '@/modules/prime-booking/components/payment-link/stores/paymentStore'
import { ORDER_CONFIRMATION_QUERY } from '@/shared/services/order-confirmation/queries'
import { retrieveOrderClient } from '@/shared/services/order-retrieve'
import { createPaymentLink } from '@/modules/prime-booking/components/payment-link/services/paymentLink.service'
import type { PayeeFormData } from '@/common/components/PayeeDetails/types'
import type { CreatePaymentLinkInput } from '@/modules/prime-booking/components/payment-link/types'
import { orderConfirmService } from '../order-confirmation/orderConfirmService'
import { orderRetrieveService } from '../order-retrieve/orderRetrieveService'

/**
 * Default agent details used across payment flows
 * Centralized constant to avoid hardcoding in multiple places
 */
export const PAYMENT_AGENT_DETAILS = {
  id: 'test123',
  name: 'testagent'
}

/**
 * Phase 1: Proceed to Pay
 * Calls Order Confirmation API and opens the PayeeDetails panel
 */
export async function confirmCheckoutAndOpenPayeeDetails(
  setOrderId: (id: string) => void,
  setOrderDetails: (details: any) => void,
  setCollapsibleSections: (sections: any) => void
): Promise<{ orderId: string; paymentTimeLimit?: string; creationDateTime?: string }> {
  const { collapsibleSections } = useGlobalStore.getState()
  const { checkoutId } = useCheckoutStore.getState()
  const { setOrderId: setPaymentOrderId } = usePaymentStore.getState()

  if (!checkoutId) {
    throw new Error('No checkout ID available')
  }

  
  const orderData = await orderConfirmService.initiateRequest(checkoutId);
  const orderDetailsId = orderData?.id

  if (!orderDetailsId) {
    throw new Error('Order confirmed but no order ID found in response')
  }

  // Extract timing data from order response
  const paymentTimeLimit = orderData?.paymentTimeLimit
  const creationDateTime = orderData?.creationDateTime
  const expirationDateTime = orderData?.expirationDateTime

  // NOTE: Do NOT update passenger store with order confirmation response data
  // Passenger data should remain unchanged during payment flow
  
  // Set order ID in both stores
  setPaymentOrderId(orderDetailsId)
  setOrderId(orderDetailsId)
  setOrderDetails({
    ...orderData,
    paymentTimeLimit,
    creationDateTime,
    expirationDateTime
  })

  // Open PayeeDetails panel by setting collapsibleSections
  setCollapsibleSections({
    ...collapsibleSections,
    seat: false,
    payeeDetails: true
  })

  return {
    orderId: orderDetailsId,
    paymentTimeLimit,
    creationDateTime
  }
}

/**
 * Converts ISO datetime string to epoch timestamp (seconds)
 */
function convertToEpoch(isoDateTime: string): number {
  return Math.floor(new Date(isoDateTime).getTime() / 1000)
}

/**
 * Phase 2: Confirm Payment Details
 * Called when user clicks "Confirm" in PayeeDetails panel
 * Calls Create Payment Link + Order Retrieve → Redirects to Order Confirmation
 * After successful Payment API call, clears passenger and service data
 */
export async function processPayeeConfirmation(
  payeeData: PayeeFormData,
  orderId: string,
  orderCreatedAt: string, // ISO datetime from order confirmation
  setRetrieveOrderDetails: (details: any) => void,
  setBookingStep: (step: string) => void,
  setCollapsibleSections: (sections: any) => void,
  setCartOpen: (open: boolean) => void,
  clearCart: () => void,
  setLastSearchPassengers: (passengers: any[]) => void,
  setEditingPassengerKey: (key: any) => void,
  setCartItemBeingChanged: (item: any) => void,
  setBoundBeingEdited: (bound: any) => void,
  setBoundsOrderConfig: (bounds: any[]) => void,
  // Clearing callbacks - called after Payment API succeeds
  clearPassengers?: () => void,
  clearServices?: () => void,
  clearConfirmedSeat?: () => void,
  resetServiceCatalogue?: () => void
): Promise<void> {
  const { collapsibleSections, bounds } = useGlobalStore.getState()

  if (!orderId) {
    throw new Error('No order ID available for payment confirmation')
  }

  // Step 1: Create Payment Link with payee data and orderCreatedAt
  const paymentLinkInput: CreatePaymentLinkInput = {
    orderId,
    passengerLastName: payeeData.lastName,
    orderCreatedAt: convertToEpoch(orderCreatedAt), // Convert to epoch
    customerContactDetails: {
      firstName: payeeData.firstName,
      lastName: payeeData.lastName,
      email: payeeData.email
    },
    agentDetails: PAYMENT_AGENT_DETAILS,
    comment: payeeData.remarks ,
    locale: payeeData.language && payeeData.country
      ? `${payeeData.language.split('-')[0].toLowerCase()}-${payeeData.country.toUpperCase()}`
      : payeeData.language || 'en-GB',
    country: payeeData.country ,
    documentIssuanceOfficeId: payeeData.officeId 
  }

  await createPaymentLink(paymentLinkInput)

  // Step 2: Retrieve Order Details after the create call succeeds
  const retrieveData = await orderRetrieveService.initiateRequest(orderId, payeeData.lastName)
  useCheckoutStore.getState().setRetrieveOrderDetails(retrieveData)
  // NOTE: Do NOT update passenger store with payment confirmation response data
  // Passenger data should remain unchanged during payment confirmation

  setRetrieveOrderDetails(retrieveData)

  // 🗑️ Step 2.5: Clear passenger and service data AFTER Payment API calls succeed
  if (clearPassengers) clearPassengers()
  if (clearServices) clearServices()
  if (clearConfirmedSeat) clearConfirmedSeat()
  if (resetServiceCatalogue) resetServiceCatalogue()

  // Step 3: Redirect to Order Confirmation
  setBookingStep('orderConfirmation')
  setCollapsibleSections({
    ...collapsibleSections,
    payeeDetails: false,
    payment: false,
    orderConfirmation: true
  })
  setCartOpen(false)
  setBoundsOrderConfig(bounds)
  clearCart()
  setLastSearchPassengers([])
  setEditingPassengerKey(null)
  setCartItemBeingChanged(null)
  setBoundBeingEdited(null)
}

export const paymentFlowService = {
  confirmCheckoutAndOpenPayeeDetails,
  processPayeeConfirmation
}
