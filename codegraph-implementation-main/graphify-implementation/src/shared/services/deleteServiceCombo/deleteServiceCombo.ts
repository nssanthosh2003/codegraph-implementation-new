import { DeleteServicesComboInput, DeleteServicesComboResponse } from './api.models';
import { DELETE_SERVICE_COMBO } from './queries';
import { BaseGraphQLService } from '../../servicesUtils/base/BaseGraphQLService';
import { ServiceEndpoint } from '../../servicesUtils/config/endpoints';
import { ApolloError } from '@apollo/client';
import type { ApiRawResponse } from '@/common/store/globalStore';

class DeleteServiceCombo extends BaseGraphQLService {

    protected endpoint = ServiceEndpoint.DELETE_SERVICE_COMBO;

    async deleteServiceCombo(input: DeleteServicesComboInput): Promise<DeleteServicesComboResponse> {
        try {

            const result = await this.mutate(
                DELETE_SERVICE_COMBO,
                {
                    input: input
                },
                {
                    errorPolicy: 'all'
                }
            );

            return result.deleteServiceCombo as DeleteServicesComboResponse;

        } catch (error) {
            if (error instanceof ApolloError) {
                const networkError = error.networkError as any;
                const serverMessage =
                    networkError?.result?.error?.message ||
                    networkError?.result?.error?.[0]?.message ||
                    networkError?.result?.error?.[0]?.code ||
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

            throw error;
        }
    }
}

export const deleteServiceCombo = new DeleteServiceCombo();