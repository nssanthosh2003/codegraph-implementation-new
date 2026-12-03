import { CartItem } from './types'
import { INITIATE_CHECKOUT_MUTATION } from './queries'
import { BaseGraphQLService } from '../../servicesUtils/base/BaseGraphQLService'
import { ServiceEndpoint } from '../../servicesUtils/config/endpoints'
import { CheckoutRequest, CheckoutResponse, Response } from './api.types'
import { ApolloError } from '@apollo/client'
import type { ApiRawResponse } from '@/common/store/globalStore'

class InitiateCheckoutService extends BaseGraphQLService {
  private readonly API_URL = '/api/checkout-initiate'
  protected endpoint = ServiceEndpoint.CHECKOUT_INITIATE;

  async initiateRequest(skuIds: string[]): Promise<Response> {
    try {
      const request: CheckoutRequest = this.buildRequest(skuIds);
      const result = await this.mutate(
        INITIATE_CHECKOUT_MUTATION,
        { CheckoutRequest: request }
      )
      if (result.errors) {
        console.error('GraphQL errors:', result.errors)
        throw new Error(`GraphQL error: ${result.errors[0].message}`)
      }
      return result.InitateCheckout;
    } catch (error) {
      console.error('Initiate checkout API error:', error)
      if (error instanceof ApolloError) {
        const networkError = error.networkError as any;
        const serverMessage =
          networkError?.result?.error?.message ||
          networkError?.result?.error?.[0]?.message ||
          networkError?.result?.errors?.[0]?.message ||
          networkError?.bodyText ||
          error.message;
        const errWithHeaders = new Error(serverMessage) as Error & { headers?: Record<string, string>; rawResponse?: ApiRawResponse };
        const headers: Record<string, string> = {};
        if (networkError?.response?.headers) {
          const responseHeaders = networkError.response.headers;
          ['ama-request-id', 'ama-request-date', 'x-trace-id'].forEach(key => {
            const value = responseHeaders.get?.(key) || responseHeaders[key];
            if (value) headers[key] = value;
          });
        }
        if (Object.keys(headers).length > 0) errWithHeaders.headers = headers;
        if (networkError?.result) errWithHeaders.rawResponse = networkError.result;
        throw errWithHeaders;
      }
      throw error
    }
  }

  buildRequest(request: string[]): CheckoutRequest {
    return {
      skuIds: request,
      airlineId: "AY",
      agentId: "1234567890"
    }
  }
}

export const initiateCheckoutService = new InitiateCheckoutService();