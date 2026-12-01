/**
 * Payment Link Module
 * Public API exports for the payment link feature
 */

// Components
export { 
  PaymentHistory,
  PaymentHistoryRow,
  PaymentStatusBadge,
  EventTimeline
} from './components'

// Hooks
export { usePaymentHistory, usePaymentActions } from './hooks'

// Store
export { usePaymentStore } from './stores/paymentStore'

// Services
export { 
  paymentLinkService,
  getPaymentStatus,
  createPaymentLink,
  resendPaymentLink
} from './services'

// Types
export type {
  PaymentStatus,
  PaymentStatusItem,
  CustomerContactDetails,
  AgentDetails,
  EventHistoryItem,
  CreatePaymentLinkInput,
  ResendPaymentLinkInput,
  PaymentHistoryProps,
  PaymentHistoryRowProps,
  PaymentStatusBadgeProps,
  EventTimelineProps
} from './types'

// Utils
export {
  STATUS_CONFIG,
  formatTimestamp,
  formatCustomerName,
  truncatePaymentLink,
  canResendPayment,
  isPaymentExpired,
  getStatusLabel,
  sortPaymentsByDate
} from './utils/paymentUtils'
