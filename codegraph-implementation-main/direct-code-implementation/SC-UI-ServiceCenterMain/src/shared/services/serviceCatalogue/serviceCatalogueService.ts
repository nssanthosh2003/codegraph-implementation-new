import { Response } from '@/shared/services/ancillary/api.models';
import { GET_SERVICES_CATALOGUE } from './queries';
import { BaseGraphQLService } from '../../servicesUtils/base/BaseGraphQLService';
import { ServiceEndpoint } from '../../servicesUtils/config/endpoints';
import { ApolloError } from '@apollo/client';
import type { ApiRawResponse } from '@/common/store/globalStore';

class ServiceCatalogueService extends BaseGraphQLService {

	protected endpoint = ServiceEndpoint.SERVICES;

	async getServicesCatalogue(checkoutId: string): Promise<Response> {
		try {
			const result = await this.query(
				GET_SERVICES_CATALOGUE,
				{
					checkoutId: checkoutId
				},
				{
					errorPolicy: 'all',
					fetchPolicy: 'no-cache'  // ← Bypass cache to avoid normalization issues
				}
			);

			console.log('✅ Service Catalogue GraphQL Result:', result);

			if (!result.getServicesCatalogue) {
				throw new Error('No service catalogue data returned from API')
			}

			return result.getServicesCatalogue as Response;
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

export const serviceCatalogueService = new ServiceCatalogueService();