import { PassengersRequest, PassengersResponse, UpdatePassengerInformationResponse } from './types';
import { PATCH_PASSENGER_INFORMATION, UPDATE_PASSENGER_INFORMATION } from './queries';
import { BaseGraphQLService } from '../../servicesUtils/base/BaseGraphQLService';
import { ServiceEndpoint } from '../../servicesUtils/config/endpoints';
import { headers } from 'next/headers';
import { AddPassengerInput, AddPassengerResponse } from './api.models';
import { ApolloError } from '@apollo/client';
import type { ApiRawResponse } from '@/common/store/globalStore';

export class PassengerService extends BaseGraphQLService {
  
  private readonly API_URL = "/api/passengers"
  protected endpoint = ServiceEndpoint.PASSENGERS;

  async initiateRequest(request: AddPassengerInput, isPatch: boolean): Promise<AddPassengerResponse> {
    try {

      const builtRequest = this.buildRequest(request);

      const result = await this.mutate(
        isPatch ? PATCH_PASSENGER_INFORMATION : UPDATE_PASSENGER_INFORMATION,
        {
          passengerInput: builtRequest
        }
      )

      return (isPatch ? result.patchPassengerInformation : result.updatePassengerInformation) as AddPassengerResponse;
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
      console.error('Error updating passenger information:', error)
      throw error
    }
  }

  buildRequest(request: AddPassengerInput): AddPassengerInput {
    return request;
  }
}

export class PassengersService extends BaseGraphQLService {
  private static readonly API_URL = process.env.PASSENGER_API_URL || "/api/passengers"
  protected endpoint = ServiceEndpoint.PASSENGERS;

  static async updatePassengerInformation(
    request: PassengersRequest
  ): Promise<PassengersResponse> {
    try {
      const service = new PassengersService();
      const variables = {
        passengerInput: request.passengerInput
      }

      const data = await service.mutate(
        UPDATE_PASSENGER_INFORMATION,
        variables
      );

      return data as PassengersResponse
    } catch (error) {
      if (error instanceof ApolloError) {
        const networkError = error.networkError as any;
        const serverMessage =
          networkError?.result?.error?.message ||
          networkError?.result?.error?.[0]?.message ||
          networkError?.result?.error?.[0]?.passengerErrors?.[0]?.errors?.[0]?.message ||
          networkError?.bodyText ||
          error.message;
        console.error('Server error message:', serverMessage);
        const errWithHeaders = new Error(serverMessage) as Error & { headers?: Record<string, string>; rawResponse?: import('@/common/store/globalStore').ApiRawResponse };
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
      console.error('Error updating passenger information:', error)
      throw error
    }
  }
}

export const passengerService = new PassengerService(); 
