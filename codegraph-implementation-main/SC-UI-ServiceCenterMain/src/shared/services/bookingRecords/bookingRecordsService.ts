import { BookingUpdateInput, UpdateBookingRecordLocatorResponse, UpdateBookingRecordLocatorMutationResponse } from './api.model';
import { UPDATE_BOOKING_RECORD_LOCATOR } from './queries';
import { BaseGraphQLService } from '../../servicesUtils/base/BaseGraphQLService';
import { ServiceEndpoint } from '../../servicesUtils/config/endpoints';
import { ApolloError } from '@apollo/client';
import type { ApiRawResponse } from '@/common/store/globalStore';

export class BookingRecordsService extends BaseGraphQLService {
  protected endpoint = ServiceEndpoint.BOOKING_RECORDS;

  static async updateBookingRecordLocator(input: BookingUpdateInput): Promise<UpdateBookingRecordLocatorResponse> {
    try {
      const service = new BookingRecordsService();
      const data: UpdateBookingRecordLocatorMutationResponse = await service.mutate(
        UPDATE_BOOKING_RECORD_LOCATOR,
        { input },
        { errorPolicy: 'all' }
      );
      return data.updateBookingRecordLocator;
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
