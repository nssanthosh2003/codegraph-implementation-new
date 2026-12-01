/**
 * Payment Link API Models - Type Definitions
 * @module shared/services/payment-link/api.models
 */

/**
 * Payment Status Types
 */
export type PaymentStatus = 
  | 'PAID' 
  | 'ERROR' 
  | 'CANCELLED' 
  | 'EMAIL_SENT' 
  | 'CHECKOUT_CREATED' 
  | 'INITIALIZING'
  | 'LINK_OPENED'

/**
 * Customer Contact Details
 */
export interface CustomerContactDetails {
  firstName: string
  lastName: string
  email: string
  phoneNumber?: string
}

/**
 * Agent Details
 */
export interface AgentDetails {
  id: string
  name: string
  email?: string
}

/**
 * Event History Item (for timeline)
 */
export interface EventHistoryItem {
  status: PaymentStatus
  timestamp: number
}

/**
 * Item-level payment detail
 */
export interface ItemPayment {
  amount: number
  itemId: string
  paymentId: string
  surcharge: number
}

/**
 * Payment transaction detail
 */
export interface PaymentDetail {
  amount: number
  approvalCode: string
  cardVendor: string
  currency: string
  paymentId: string
  paymentType: string
  referenceNumber: string
  surchargedAmount: number
}

/**
 * Payment info block returned by getPaymentStatus
 */
export interface PaymentInfo {
  itemPayments?: ItemPayment[]
  payments?: PaymentDetail[]
}

/**
 * Payment Status Item (from GetPaymentStatus response)
 */
export interface PaymentStatusItem {
  id: string
  orderId: string
  status: PaymentStatus
  paymentLink?: string
  expires: number
  locale?: string
  country?: string
  documentIssuanceOfficeId?: string
  customerContactDetails: CustomerContactDetails
  agentDetails?: AgentDetails
  eventHistory?: EventHistoryItem[]
  comment?: string
  paymentInfo?: PaymentInfo
}

/**
 * Create Payment Link Request Input
 */
export interface CreatePaymentLinkInput {
  orderId: string
  passengerLastName: string
  orderCreatedAt: number
  customerContactDetails: Omit<CustomerContactDetails, 'phoneNumber'>
  agentDetails: Omit<AgentDetails, 'email'>
  comment?: string
  locale: string
  country: string
  documentIssuanceOfficeId: string
}

/**
 * Create Payment Link Response
 */
export interface CreatePaymentLinkResponse {
  createPaymentLink: {
    id: string
    orderId: string
    locale: string
    country: string
    comment: string
    customerContactDetails: CustomerContactDetails
    agentDetails: AgentDetails
    status: PaymentStatus
    expires: number
    documentIssuanceOfficeId: string
    deliveryChannel: string
    eventHistory: EventHistoryItem[]
    paymentLink: string
  }
}

/**
 * Get Payment Status Response
 */
export interface GetPaymentStatusResponse {
  getPaymentStatus: {
    paymentStatuses: PaymentStatusItem[]
  }
}

/**
 * Resend Payment Link Request Input
 */
export interface ResendPaymentLinkInput {
  paymentLinkId: string
  orderId: string
  orderCreatedAt: number
  customerContactDetails: CustomerContactDetails
  agentDetails: Omit<AgentDetails, 'email'>
  comment?: string
  locale: string
  country: string
  documentIssuanceOfficeId: string
}

/**
 * Resend Payment Link Response
 */
export interface ResendPaymentLinkResponse {
  resendPaymentLink: {
    id: string
    orderId: string
    paymentLink: string
    status: PaymentStatus
    expires: number
    customerContactDetails: Omit<CustomerContactDetails, 'phoneNumber'>
    agentDetails: Omit<AgentDetails, 'email'>
    comment: string
  }
}
