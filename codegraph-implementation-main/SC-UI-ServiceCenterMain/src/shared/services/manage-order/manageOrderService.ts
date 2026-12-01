// import { MANAGE_ORDER_QUERY_STRING } from './queries'
// import { ManageOrderRetrieveData } from './types'
// import { addTraceIdToHeaders } from '@/common/utils/traceUtils'

// /**
//  * Client-side function to retrieve order details via the manage-order-retrieve API route.
//  * Independent of the order-retrieve service used in the booking confirmation flow.
//  *
//  * @param orderId - The PNR / order ID entered by the agent
//  * @returns The raw { response, warnings } data from the API
//  */
// export async function manageOrderRetrieveClient(orderId: string): Promise<ManageOrderRetrieveData> {
//   const retrieveResponse = await fetch('/api/manage-order-retrieve', {
//     method: 'POST',
//     headers: addTraceIdToHeaders({ 'Content-Type': 'application/json' }),
//     body: JSON.stringify({
//       query: MANAGE_ORDER_QUERY_STRING,
//       variables: { orderID: orderId.trim() }
//     }),
//   })

//   if (!retrieveResponse.ok) {
//     throw new Error(`Manage Order Retrieve API Error: ${retrieveResponse.status} ${retrieveResponse.statusText}`)
//   }

//   const result = await retrieveResponse.json()

//   if (result.errors?.length) {
//     throw new Error(result.errors[0].message)
//   }

//   const retrieveData = result?.data?.retrieveOrder
//   if (!retrieveData) {
//     throw new Error('Manage order retrieve API returned no data')
//   }

//   return retrieveData as ManageOrderRetrieveData
// }
import { ServiceEndpoint } from '../../servicesUtils/config/endpoints'
import { addTraceIdToHeaders } from '@/common/utils/traceUtils'
 import { MANAGE_ORDER_QUERY_STRING } from './queries'
import { OrderResponse } from './types'
import { BaseGraphQLService } from '@/shared/servicesUtils/base/BaseGraphQLService';
import { ApolloError } from '@apollo/client';
import { OrderRetrieveApiResponse, OrderRetrieveRequest } from '../order-retrieve';
import { ApiRawResponse } from '@/common/store/globalStore';
/**
 * Client-side function to retrieve order details via the API route
 * @param orderId - The order ID to retrieve
 * @param lastName - Optional last name for additional validation (can be null)
 * @returns The retrieve order response data
 */
export async function retrieveOrderClient(orderId: string, lastName?: string | null): Promise<any> {
  return manageOrderService.initiateRequest(orderId, lastName || "")
}


class ManageOrderService extends BaseGraphQLService {
    protected endpoint = ServiceEndpoint.MANAGE_ORDER;

    async initiateRequest(orderId: string, lastName: string): Promise<OrderRetrieveApiResponse> {
        try {
            
            const result = await this.mutate(
                MANAGE_ORDER_QUERY_STRING,
                { input: { orderId: orderId, lastName: lastName } }
            );

            if (result.errors) {
                console.error('GraphQL errors:', result.errors)
                throw new Error(`GraphQL error: ${result.errors[0].message}`)
            }

          
            return result.retrieveOrder;
        } catch (error) {
            if (error instanceof ApolloError) {
                const networkError = error.networkError as any;
                const serverMessage =
                    networkError?.result?.error?.message ||
                    networkError?.result?.error?.[0]?.message ||
                    networkError?.bodyText ||
                    error.message;
                console.error('Server error message:', serverMessage);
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
            console.error('Order Retrieve API error:', error)
            throw error;
        }
    }

    buildRequest(request: OrderRetrieveRequest): OrderRetrieveRequest {
        return request;
    }
}

export const manageOrderService = new ManageOrderService();

