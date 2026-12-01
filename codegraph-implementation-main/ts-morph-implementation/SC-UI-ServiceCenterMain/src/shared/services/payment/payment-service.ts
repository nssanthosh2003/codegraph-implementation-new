// Payment service - to be implemented 
// Note: When implementing, use ServerTokenService only in server-side contexts
// import { ServerTokenService } from '../token/serverTokenService';
import { addTraceIdToHeaders } from '../../../common/utils/traceUtils';

export interface PaymentRequest {
  orderId: string;
  amount: string;
  currency: string;
  paymentMethod: string;
  cardDetails?: {
    cardNumber: string;
    expiryMonth: string;
    expiryYear: string;
    cvv: string;
    cardholderName: string;
  };
}

export interface PaymentResponse {
  success: boolean;
  transactionId?: string;
  paymentStatus: string;
  message: string;
  orderId: string;
}

export class PaymentService {
  private static readonly API_URL = '/api/payment-process';

  static async processPayment(paymentData: PaymentRequest): Promise<PaymentResponse> {
    try {
      
      const response = await fetch(this.API_URL, {
        method: 'POST',
        headers: addTraceIdToHeaders({
          'Content-Type': 'application/json',
        }),
        body: JSON.stringify(paymentData)
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Payment processing error:', response.status, errorText);
        throw new Error(`Payment processing failed: ${response.status}`);
      }

      const result = await response.json();

      return result;
    } catch (error) {
      console.error('Error processing payment:', error);
      throw error;
    }
  }

  static async getPaymentStatus(orderId: string): Promise<{ status: string; transactionId?: string }> {
    try {
      const response = await fetch(`/api/payment-status?orderId=${orderId}`, {
        method: 'GET',
        headers: addTraceIdToHeaders({
          'Content-Type': 'application/json',
        })
      });

      if (!response.ok) {
        throw new Error(`Failed to get payment status: ${response.status}`);
      }

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Error getting payment status:', error);
      throw error;
    }
  }
}
