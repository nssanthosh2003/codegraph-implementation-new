import { Response } from '@/shared/services/ancillary/api.models';
import { GET_SERVICES_CATALOGUE_BY_ORDER_ID, ADD_POST_ORDER_SERVICES } from './queries';
import { PostOrderAddServiceInput } from './api.models';
import { BaseGraphQLService } from '../../servicesUtils/base/BaseGraphQLService';
import { ServiceEndpoint } from '../../servicesUtils/config/endpoints';
import { getApolloClient } from '@/common/lib/apollo-client-manager';
import { ApolloError } from '@apollo/client';
import { OrderMetadata, ServiceQueryParams } from './api.services.models'

class PostOrderServiceService extends BaseGraphQLService {

  protected endpoint = ServiceEndpoint.POST_ORDER_SERVICES;

  async getServicesCatalogueByOrderId(orderId: string, params?: ServiceQueryParams, orderMeta?: OrderMetadata): Promise<Response> {
    try {
      const result = await this.query(
        GET_SERVICES_CATALOGUE_BY_ORDER_ID,
        { orderId, params, orderMeta },
        { errorPolicy: 'all', fetchPolicy: 'no-cache' }
      );

      if (!result.getServicesCatalogueByOrderId) {
        throw new Error('No service catalogue data returned from API');
      }

      return result.getServicesCatalogueByOrderId as Response;
    } catch (error) {
      if (error instanceof ApolloError) {
        const networkError = error.networkError as any;
        const serverMessage =
          networkError?.result?.error?.[0]?.message ||
          networkError?.result?.error?.[0]?.code ||
          networkError?.bodyText ||
          error.message;
        throw new Error(serverMessage);
      }
      throw error;
    }
  }

  async addPostOrderServices(input: PostOrderAddServiceInput): Promise<any> {
    try {
      // Add service mutation uses its own dedicated route → /api/post-order-add-service
      // → ADD_SEAT_AND_SERVICES_API_URL (/seat/services)
      const addServiceClient = getApolloClient(ServiceEndpoint.POST_ORDER_ADD_SERVICE);
      const result = await addServiceClient.mutate({
        mutation: ADD_POST_ORDER_SERVICES,
        variables: { input },
        errorPolicy: 'all',
      });

      // Handle both nested and non-nested response structures
      // Some endpoints return: { data: { addPostOrderServices: {...} } }
      // Others return: { data: { data: { addPostOrderServices: {...} } } }
      const responseData = result.data?.data || result.data;

      if (!responseData?.addPostOrderServices) {
        throw new Error('No data returned from addPostOrderServices mutation');
      }

      return responseData.addPostOrderServices;
    } catch (error) {
      if (error instanceof ApolloError) {
        const networkError = error.networkError as any;
        const serverMessage =
          networkError?.result?.error?.[0]?.message ||
          networkError?.result?.error?.[0]?.code ||
          networkError?.bodyText ||
          error.message;
        throw new Error(serverMessage);
      }
      throw error;
    }
  }
}

export const postOrderServiceService = new PostOrderServiceService();
