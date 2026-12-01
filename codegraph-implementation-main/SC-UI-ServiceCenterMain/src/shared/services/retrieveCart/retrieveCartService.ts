import { BaseGraphQLService } from "../../servicesUtils/base/BaseGraphQLService";
import { ServiceEndpoint } from '../../servicesUtils/config/endpoints';
import { Response } from "./api.models";
import { RETRIEVE_CART_QUERY } from "./queries";
import { ApolloError } from '@apollo/client';
import type { ApiRawResponse } from '@/common/store/globalStore';

class RetrieveCartService extends BaseGraphQLService {

    private API_URL = "/api/retrieve-cart";
    protected endpoint = ServiceEndpoint.RETRIEVE_CART;

    async initiateRequest(request: string): Promise<Response> {
        try {
            const checkoutId = this.buildRequest(request);
            const result = await this.query(
                RETRIEVE_CART_QUERY,
                { checkoutId: checkoutId },
                { fetchPolicy: 'no-cache' }
            );
            if (result.errors) {
                throw new Error(`GraphQL error: ${result.errors[0].message}`)
            }
            return result.retrieveCart;
        } catch (error) {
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

    async fetchCartInformation(checkoutId: string): Promise<Response> {
        if (!checkoutId) {
            throw new Error('Checkout ID is required');
        }
        const cartResponse = await this.initiateRequest(checkoutId);
        if (!cartResponse) {
            throw new Error('No response received from cart service');
        }
        return cartResponse;
    }

    buildRequest(request: string): string {
        return request;
    }
}

export const retrieveCartService = new RetrieveCartService();