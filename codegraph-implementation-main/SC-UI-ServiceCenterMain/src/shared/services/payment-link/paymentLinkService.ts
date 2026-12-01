/**
 * Payment Link Services
 * Handles all payment link related GraphQL operations
 * @module shared/services/payment-link/paymentLinkService
 */
import { BaseGraphQLService } from '../../servicesUtils/base/BaseGraphQLService'
import { ServiceEndpoint } from '../../servicesUtils/config/endpoints'
import {
  CREATE_PAYMENT_LINK,
  GET_PAYMENT_STATUS,
  RESEND_PAYMENT_LINK
} from './queries'
import type {
  CreatePaymentLinkInput,
  CreatePaymentLinkResponse,
  GetPaymentStatusResponse,
  ResendPaymentLinkInput,
  ResendPaymentLinkResponse,
  PaymentStatusItem
} from './api.models'

/**
 * Payment Link Create Service
 * Handles creating new payment links for orders
 */
export class PaymentLinkCreateService extends BaseGraphQLService {
  protected endpoint = ServiceEndpoint.PAYMENT_LINK_CREATE

  /**
   * Create a new payment link for an order
   * @param input - Payment link creation input
   * @returns Created payment link details
   */
  static async createPaymentLink(
    input: CreatePaymentLinkInput
  ): Promise<CreatePaymentLinkResponse['createPaymentLink']> {
    try {
      const service = new PaymentLinkCreateService()
      const data: CreatePaymentLinkResponse = await service.mutate(
        CREATE_PAYMENT_LINK,
        { input },
        { errorPolicy: 'all' }
      )

      return data.createPaymentLink
    } catch (error) {
      console.error('PaymentLinkCreateService - createPaymentLink error:', error)
      throw error
    }
  }
}

/**
 * Payment Link Status Service
 * Handles fetching payment status for orders
 */
export class PaymentLinkStatusService extends BaseGraphQLService {
  protected endpoint = ServiceEndpoint.PAYMENT_LINK_STATUS

  /**
   * Get payment status for an order
   * @param orderId - Order ID to fetch status for
   * @param orderCreatedAt - Order creation timestamp (epoch seconds)
   * @returns Array of payment status items
   */
  static async getPaymentStatus(
    orderId: string,
    orderCreatedAt: number
  ): Promise<PaymentStatusItem[]> {
    try {
      const service = new PaymentLinkStatusService()
      const data: GetPaymentStatusResponse = await service.query(
        GET_PAYMENT_STATUS,
        { orderId, orderCreatedAt },
        { fetchPolicy: 'network-only' }
      )

      return data.getPaymentStatus?.paymentStatuses || []
    } catch (error) {
      console.error('PaymentLinkStatusService - getPaymentStatus error:', error)
      throw error
    }
  }
}

/**
 * Payment Link Resend Service
 * Handles resending payment links with updated details
 */
export class PaymentLinkResendService extends BaseGraphQLService {
  protected endpoint = ServiceEndpoint.PAYMENT_LINK_RESEND

  /**
   * Resend a payment link with updated details
   * @param input - Resend payment link input
   * @returns Updated payment link details
   */
  static async resendPaymentLink(
    input: ResendPaymentLinkInput
  ): Promise<ResendPaymentLinkResponse['resendPaymentLink']> {
    try {
      const service = new PaymentLinkResendService()
      const data: ResendPaymentLinkResponse = await service.mutate(
        RESEND_PAYMENT_LINK,
        { input },
        { errorPolicy: 'all' }
      )

      return data.resendPaymentLink
    } catch (error) {
      console.error('PaymentLinkResendService - resendPaymentLink error:', error)
      throw error
    }
  }
}
