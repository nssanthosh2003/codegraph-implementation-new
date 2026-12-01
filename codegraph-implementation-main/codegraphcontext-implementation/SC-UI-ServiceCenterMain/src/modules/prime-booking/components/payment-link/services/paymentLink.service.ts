/**
 * Payment Link Service
 * Handles all payment link related API calls
 * 
 * ⚠️ MIGRATION NOTE: This module service now delegates to shared services
 * @see src/shared/services/payment-link for the centralized implementation
 */
import {
  PaymentLinkCreateService,
  PaymentLinkStatusService,
  PaymentLinkResendService
} from '@/shared/services/payment-link'
import type {
  GetPaymentStatusResponse,
  CreatePaymentLinkInput,
  CreatePaymentLinkResponse,
  ResendPaymentLinkInput,
  ResendPaymentLinkResponse,
  PaymentStatusItem
} from '../types'

/**
 * Fetches payment statuses for a given order ID
 * Delegates to shared PaymentLinkStatusService
 */
export async function getPaymentStatus(orderId: string, orderCreatedAt: number): Promise<PaymentStatusItem[]> {
  try {
    return await PaymentLinkStatusService.getPaymentStatus(orderId, orderCreatedAt)
  } catch (error) {
    console.error('Error fetching payment status:', error)
    throw error
  }
}

/**
 * Creates a new payment link for an order
 * Delegates to shared PaymentLinkCreateService
 */
export async function createPaymentLink(
  input: CreatePaymentLinkInput
): Promise<CreatePaymentLinkResponse['createPaymentLink']> {
  return PaymentLinkCreateService.createPaymentLink(input)
}

/**
 * Resends a payment link with updated details
 * Delegates to shared PaymentLinkResendService
 */
export async function resendPaymentLink(
  input: ResendPaymentLinkInput
): Promise<ResendPaymentLinkResponse['resendPaymentLink']> {
  return PaymentLinkResendService.resendPaymentLink(input)
}

// Export as a service object for easier mocking in tests
export const paymentLinkService = {
  getPaymentStatus,
  createPaymentLink,
  resendPaymentLink
}
