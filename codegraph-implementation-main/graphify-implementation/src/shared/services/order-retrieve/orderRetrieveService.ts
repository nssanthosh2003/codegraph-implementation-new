import {  RETRIEVE_ORDER_QUERY_STRING } from './queries'
import { OrderRetrieveRequest, OrderRetrieveApiResponse, OrderResponse, Warning } from './types'
import { BaseGraphQLService } from '../../servicesUtils/base/BaseGraphQLService'
import { ServiceEndpoint } from '../../servicesUtils/config/endpoints'
import { addTraceIdToHeaders } from '@/common/utils/traceUtils'
import { ApolloError } from '@apollo/client'
import { ApiRawResponse } from '@/common/store/globalStore'


class OrderRetrieveService extends BaseGraphQLService {

    private API_URL = "/api/order-retrieve";
    protected endpoint = ServiceEndpoint.ORDER_RETRIEVE;

    async initiateRequest(orderId: string, lastName: string): Promise<OrderRetrieveApiResponse> {
        try {


            const result = await this.mutate(
                RETRIEVE_ORDER_QUERY_STRING,
                { orderDetails: { orderId: orderId, lastName: lastName } }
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

export const orderRetrieveService = new OrderRetrieveService();

