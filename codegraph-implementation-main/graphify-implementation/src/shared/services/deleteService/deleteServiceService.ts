import { DeleteSeatServicesInput, DeleteSeatServicesResponse } from './api.models';
import { DELETE_SERVICE } from './queries';
import { BaseGraphQLService } from '../../servicesUtils/base/BaseGraphQLService';
import { ServiceEndpoint } from '../../servicesUtils/config/endpoints';
import { ApolloError } from '@apollo/client';
import type { ApiRawResponse } from '@/common/store/globalStore';

export class DeleteServiceService extends BaseGraphQLService {

	protected endpoint = ServiceEndpoint.DELETE_SERVICE;

	async deleteService(input: DeleteSeatServicesInput): Promise<DeleteSeatServicesResponse> {
		try {
			const result = await this.mutate(
				DELETE_SERVICE,
				{
					input: input
				},
				{
					errorPolicy: 'all'
				}
			);

			if (!result.deleteSeatServices) {
				throw new Error('No data returned from delete service API')
			}

			return result.deleteSeatServices as DeleteSeatServicesResponse;

		} catch (error) {
			if (error instanceof ApolloError) {
				const networkError = error.networkError as any;
				const serverMessage =
					networkError?.result?.error?.message ||
					networkError?.result?.error?.[0]?.message ||
					networkError?.result?.error?.[0]?.code ||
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

export const deleteServiceService = new DeleteServiceService();