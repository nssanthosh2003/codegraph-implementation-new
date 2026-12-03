import { UPDATE_SEAT_DETAILS } from "./queries"
import { UpdateSeatInput, UpdateSeatResponse } from "./api.models"
import { BaseGraphQLService } from '../../servicesUtils/base/BaseGraphQLService';
import { ServiceEndpoint } from '../../servicesUtils/config/endpoints';
import { ApolloError } from '@apollo/client';
import type { ApiRawResponse } from '@/common/store/globalStore';

export class UpdateSeatService extends BaseGraphQLService {
    protected endpoint = ServiceEndpoint.UPDATE_SEAT;

    static async updateSeatDetails(input: UpdateSeatInput): Promise<UpdateSeatResponse> {
        try {
            const service = new UpdateSeatService();
            const data = await service.mutate(
                UPDATE_SEAT_DETAILS,
                { input },
                { errorPolicy: 'all' }
            );
            if (!data.updateSeat) {
                throw new Error('No data returned from update seat API')
            }
            return data.updateSeat;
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