import { ServicesInput, ServicesResponse } from './api.models';
import { ADD_SERVICE } from './queries';
import { BaseGraphQLService } from '../../servicesUtils/base/BaseGraphQLService';
import { ServiceEndpoint } from '../../servicesUtils/config/endpoints';
import { ApolloError } from '@apollo/client';
import type { ApiRawResponse } from '@/common/store/globalStore';

class AddServiceService extends BaseGraphQLService {

	protected endpoint = ServiceEndpoint.ADD_SERVICE;

	async addService(input: ServicesInput): Promise<ServicesResponse> {
		try {
			console.log('🚀 === ADD SERVICE API CALL INITIATED ===');
			console.log('📋 Request Input:', JSON.stringify(input, null, 2));
			console.log('🔗 Endpoint:', this.endpoint);
			console.log('⏰ Call Time:', new Date().toISOString());

			const result = await this.mutate(
				ADD_SERVICE,
				{
					input: input
				},
				{
					errorPolicy: 'all'
				}
			);

			if (!result.addService) {
				console.error('❌ No data returned from addService mutation');
				throw new Error('No data returned from add service API')
			}

			console.log('🎉 === ADD SERVICE API CALL SUCCESS ===');
			console.log('📊 Response Data:', JSON.stringify(result, null, 2));
			console.log('⏰ Success Time:', new Date().toISOString());

			return result.addService as ServicesResponse;

		} catch (error) {
			console.error('❌ === ADD SERVICE API CALL FAILED ===');
			console.error('💥 Error Details:', error);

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

export const addServiceService = new AddServiceService();