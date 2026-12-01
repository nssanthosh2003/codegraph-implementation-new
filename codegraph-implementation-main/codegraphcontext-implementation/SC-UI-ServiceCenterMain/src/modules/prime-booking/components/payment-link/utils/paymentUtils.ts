/**
 * Payment Link Utility Functions
 * Helper functions for payment link module
 */
import type { PaymentStatus, PassengerTabItem } from '../types'
import type { OrderConfirmation } from '@/modules/prime-booking/components/order-confirmation/models/orderConfirmation-model'
import type { CreatePaymentLinkInput, ResendPaymentLinkInput } from '@/shared/services/payment-link'
import type { PayeeFormData } from '@/common/components/PayeeDetails/types'

/**
 * Builds a ResendPaymentLinkInput from payee form data and the target payment
 */
export function buildResendPaymentInput(
  payeeData: PayeeFormData,
  payment: { id: string; orderId: string; agentDetails: { id: string; name: string; email?: string } },
  orderCreatedAt: number
): ResendPaymentLinkInput {
  return {
    paymentLinkId: payment.id,
    orderId: payment.orderId,
    orderCreatedAt,
    customerContactDetails: {
      firstName: payeeData.firstName || '',
      lastName: payeeData.lastName || '',
      email: payeeData.email
    },
    agentDetails: {
      id: payment.agentDetails.id,
      name: payment.agentDetails.name
    },
    comment: payeeData.remarks || '',
    locale: `${payeeData.language}-${payeeData.country}` || '',
    country: payeeData.country || '',
    documentIssuanceOfficeId: payeeData.officeId
  }
}

/**
 * Builds a CreatePaymentLinkInput from payee form data
 */
export function buildCreatePaymentInput(
  payeeData: PayeeFormData,
  orderId: string,
  orderCreatedAt: number,
  agentDetails: { id: string; name: string }
): CreatePaymentLinkInput {
  return {
    orderId,
    passengerLastName: payeeData.lastName,
    orderCreatedAt,
    customerContactDetails: {
      firstName: payeeData.firstName || '',
      lastName: payeeData.lastName || '',
      email: payeeData.email
    },
    agentDetails,
    comment: payeeData.remarks || '',
    locale: `${payeeData.language}-${payeeData.country}` || '',
    country: payeeData.country || '',
    documentIssuanceOfficeId: payeeData.officeId
  }
}

/**
 * Status configuration for badges and display
 * Colors should match design system tokens:
 * - success: #3A662E (themeVars.color.success)
 * - primary: #1976D2 (themeVars.color.primary1)
 * - error: #DC2626 (themeVars.color.error)
 * Note: CSS files should use themeVars instead of these runtime values
 */
export const STATUS_CONFIG: Record<PaymentStatus, {
  label: string
  color: string
  bgColor: string
  dotColor: string
}> = {
  PAID: {
    label: 'Paid',
    color: '#3A662E',
    bgColor: '#E8F5E9',
    dotColor: '#3A662E'
  },
  EMAIL_SENT: {
    label: 'Email Sent',
    color: '#3A662E',
    bgColor: '#E8F5E9',
    dotColor: '#3A662E'
  },
  CHECKOUT_CREATED: {
    label: 'Checkout Created',
    color: '#3A662E',
    bgColor: '#E8F5E9',
    dotColor: '#3A662E'
  },
  LINK_OPENED: {
    label: 'Link Opened',
    color: '#1976D2',
    bgColor: '#E3F2FD',
    dotColor: '#1976D2'
  },
  INITIALIZING: {
    label: 'Initializing',
    color: '#3A662E',
    bgColor: '#E8F5E9',
    dotColor: '#3A662E'
  },
  ERROR: {
    label: 'Error',
    color: '#DC2626',
    bgColor: '#FEE2E2',
    dotColor: '#DC2626'
  },
  CANCELLED: {
    label: 'Cancelled',
    color: '#DC2626',
    bgColor: '#FEE2E2',
    dotColor: '#DC2626'
  }
}

/**
 * Formats a timestamp to a human-readable date string
 * Format: "14 April 2026, 20:02"
 */
export function formatTimestamp(timestamp: number): string {
  if(timestamp==0)return"N/A"
  const date = new Date(timestamp)
  
  const day = date.getDate()
  const month = date.toLocaleString('en-US', { month: 'short' })
  const year = date.getFullYear()
  const hours = date.getHours().toString().padStart(2, '0')
  const minutes = date.getMinutes().toString().padStart(2, '0')
  
  return `${day} ${month} ${year}, ${hours}:${minutes}`
}

/**
 * Formats a full name from first and last name
 */
export function formatCustomerName(firstName: string, lastName: string): string {
  return `${firstName} ${lastName}`.trim()
}

/**
 * Truncates a payment link for display
 */
export function truncatePaymentLink(link: string, maxLength: number = 20): string {
  if (link.length <= maxLength) return link
  return `${link.substring(0, maxLength)}...`
}

/**
 * Generic utility to truncate text with specified character limit
 * @param text - Text to truncate
 * @param maxLength - Maximum number of characters to display
 * @param suffix - Suffix to append when truncated (default: '...')
 * @returns Truncated text with suffix if text exceeds maxLength
 */
export function truncateText(text: string, maxLength: number = 50, suffix: string = '...'): string {
  if (!text || text.length <= maxLength) return text
  return `${text.substring(0, maxLength)}${suffix}`
}

/**
 * Checks if a payment status allows resend action
 */
export function canResendPayment(status: PaymentStatus): boolean {
  return ['EMAIL_SENT', 'INITIALIZING', 'CHECKOUT_CREATED', 'LINK_OPENED'].includes(status)
}

/**
 * Filters payment items to return payment objects for statuses not equal to "ERROR"
 * @param paymentStatuses - Array of payment status items
 * @returns Array of payment objects for non-ERROR statuses
 */
export function getNonErrorPayment<T extends { status: PaymentStatus; paymentLink?: string }>(paymentStatuses: T[]): T[] {
  return paymentStatuses.filter(payment => payment.status !== 'ERROR' && payment.paymentLink)
}

/**
 * Checks if a payment link is expired
 */
export function isPaymentExpired(expires: number): boolean {
  return Date.now() > expires
}

/**
 * Gets the display label for a status
 */
export function getStatusLabel(status: PaymentStatus): string {
  return STATUS_CONFIG[status]?.label || status
}

/**
 * Sorts payment statuses by timestamp (newest first)
 */
export function sortPaymentsByDate(
  payments: { expires: number }[]
): typeof payments {
  return [...payments].sort((a, b) => b.expires - a.expires)
}

/**
 * Formats item ID from uppercase with hyphens to title case
 * Example: "PT3-FLIGHTS" → "PT3-Flights"
 * @param itemId - Item ID to format
 * @returns Formatted item ID with proper casing
 */
export function formatItemId(itemId: string): string {
  if (!itemId) return itemId
  
  return itemId
    .split('-')
    .map((part, index) => {
      // Keep first part (e.g., "PT3") as is
      if (index === 0) return part
      // Capitalize first letter, lowercase the rest
      return part.charAt(0).toUpperCase() + part.slice(1).toLowerCase()
    })
    .join('-')
}

/**
 * Formats payment type from SCREAMING_SNAKE_CASE to Title Case
 * Example: "CREDIT_CARD" → "Credit Card"
 * @param paymentType - Payment type to format
 * @returns Formatted payment type in title case
 */
export function formatPaymentType(paymentType: string): string {
  if (!paymentType) return paymentType
  
  return paymentType
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ')
}

/**
 * Creates passenger tabs from order confirmation data
 * Filters for adult passengers and formats them for PayeeDetails component
 * @param orderConfirmation - Order confirmation data containing passenger records
 * @returns Array of passenger tab items for adult passengers
 */
export function createPassengerTabsFromOrder(
  orderConfirmation: OrderConfirmation | null | undefined
): PassengerTabItem[] {
  if (!orderConfirmation?.passenger) {
    return []
  }

  // Convert passenger record to array and filter for adults only
  return Object.entries(orderConfirmation.passenger)
    .filter(([_, passenger]) => passenger.type === 'ADT')
    .map(([id, passenger]) => ({
      id,
      firstName: passenger.firstName || '',
      lastName: passenger.lastName || '',
      displayName: formatPassengerDisplayName(
        passenger.title,
        passenger.firstName,
        passenger.lastName
      ),
      isOther: false,
    }))
}

/**
 * Formats passenger display name for tab
 * Example: "Mr" + "John" + "Doe" → "Mr. John Doe"
 * @param title - Passenger title (Mr, Mrs, Ms, etc.)
 * @param firstName - Passenger first name
 * @param lastName - Passenger last name
 * @returns Formatted display name
 */
function formatPassengerDisplayName(
  title?: string,
  firstName?: string,
  lastName?: string
): string {
  const parts: string[] = []

  if (title) {
    parts.push(`${title}`)
  }
  if (firstName) {
    parts.push(firstName)
  }
  if (lastName) {
    parts.push(lastName)
  }

  return parts.join(' ').trim() || 'Passenger'
}
