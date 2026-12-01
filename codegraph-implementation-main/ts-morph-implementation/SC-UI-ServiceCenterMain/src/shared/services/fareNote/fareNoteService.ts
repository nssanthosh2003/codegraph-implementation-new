import { ApolloError } from '@apollo/client';
import { BaseGraphQLService } from '../../servicesUtils/base/BaseGraphQLService';
import { ServiceEndpoint } from '../../servicesUtils/config/endpoints';
import { FARE_NOTE_QUERY } from './queries';
import type { FareNoteInput, FareNoteResult } from './api.models';

class FareNoteService extends BaseGraphQLService {
  protected endpoint = ServiceEndpoint.FARE_NOTE;

  async getFareNote(input: FareNoteInput): Promise<FareNoteResult> {
    try {  
      const result = await this.query(
        FARE_NOTE_QUERY,
        { checkoutId: input.checkoutId, params: input.params },
        { fetchPolicy: 'no-cache' }
      );
      return result.fareNote;
    } catch (error) {
      if (error instanceof ApolloError) {
        const networkError = error.networkError as any;
        const serverMessage =
          networkError?.result?.error?.message ||
          networkError?.result?.errors?.[0]?.message ||
          networkError?.bodyText ||
          error.message;
        const errWithHeaders = new Error(serverMessage) as Error & { headers?: Record<string, string> };
        const headers: Record<string, string> = {};
        if (networkError?.response?.headers) {
          const responseHeaders = networkError.response.headers;
          ['ama-request-id', 'ama-request-date', 'x-trace-id'].forEach(key => {
            const value = responseHeaders.get?.(key) || responseHeaders[key];
            if (value) headers[key] = value;
          });
        }
        if (Object.keys(headers).length > 0) errWithHeaders.headers = headers;
        throw errWithHeaders;
      }
      throw error;
    }
  }
}

export const fareNoteService = new FareNoteService();
