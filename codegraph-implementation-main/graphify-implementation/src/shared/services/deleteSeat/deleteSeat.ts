import { DELETE_SEAT_MAP } from "./queries"
import { DeleteSeatMapInput, DeleteSeatMapResponse } from "./api.models"
import { BaseGraphQLService } from '../../servicesUtils/base/BaseGraphQLService';
import { ServiceEndpoint } from '../../servicesUtils/config/endpoints';
import { ApolloError } from '@apollo/client';
import type { ApiRawResponse } from '@/common/store/globalStore';

export class DeleteSeatService extends BaseGraphQLService {
    protected endpoint = ServiceEndpoint.DELETE_SEAT;

    static async deleteSeatMap(input: DeleteSeatMapInput): Promise<DeleteSeatMapResponse> {
        try {
            const service = new DeleteSeatService();
            const data = await service.mutate(
                DELETE_SEAT_MAP,
                { input },
                { errorPolicy: 'all' }
            );
            if (!data.deleteSeatMap) {
                throw new Error('No data returned from delete seat API')
            }
            return data.deleteSeatMap;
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
            throw error;
        }
    }
}