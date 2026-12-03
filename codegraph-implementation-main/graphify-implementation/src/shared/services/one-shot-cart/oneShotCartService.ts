import { BaseGraphQLService } from '../../servicesUtils/base/BaseGraphQLService';
import { ServiceEndpoint } from '../../servicesUtils/config/endpoints';
import { CreateCart, CreateCartResponse } from "./api.models";
import { ONE_SHOT_CART_QUERY } from "./queries";
import { ApolloError } from "@apollo/client";
import type { ApiRawResponse } from '@/common/store/globalStore';

class OneShotCartService extends BaseGraphQLService {

    private API_URL = "/api/one-shot-cart";
    protected endpoint = ServiceEndpoint.ONE_SHOT_CART;

    async initiateRequest(request: CreateCart): Promise<CreateCartResponse> {
        try {

            const builtRequest = this.buildRequest(request);


            const result = await this.mutate(
                ONE_SHOT_CART_QUERY,
                { input: request }
            );

            if (result.errors) {
                console.error('GraphQL errors:', result.errors)
                throw new Error(`GraphQL error: ${result.errors[0].message}`)
            }

          
            return result.createCart;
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
            console.error('One Shot Cart API error:', error)
            throw error;
        }
    }

    buildRequest(request: CreateCart): CreateCart {
        return request;
    }
}

export const oneShotCartService = new OneShotCartService();