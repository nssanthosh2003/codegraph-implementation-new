import { SeatMapInput, SeatMapResponse, GetSeatMapQueryResponse } from './api.models'
import { GET_SEAT_MAP } from './queries'
import { BaseGraphQLService } from '../../servicesUtils/base/BaseGraphQLService'
import { ServiceEndpoint } from '../../servicesUtils/config/endpoints'
import { ApolloError } from '@apollo/client'
import type { ApiRawResponse } from '@/common/store/globalStore'


export class SeatMapService extends BaseGraphQLService {
  private static readonly API_URL = '/api/seat-map'
  protected endpoint = ServiceEndpoint.SEAT_MAP;

  static async fetchSeatMap(
    checkoutId: string,
    flightId: string
  ): Promise<SeatMapResponse> {
    try {
      const { useSeatMapStore } = await import('@/modules/prime-booking/components/services/store/seatmapsStore')
      useSeatMapStore.getState().setLoading(true)

      const service = new SeatMapService()
      const data: GetSeatMapQueryResponse = await service.query(
        GET_SEAT_MAP,
        { input: { checkoutId, flightId } },
        { fetchPolicy: 'no-cache' }
      )
      const seatMapResponse = data.getSeatMap
      const freshCopy = JSON.parse(JSON.stringify(seatMapResponse));
      useSeatMapStore.getState().setSeatMapData(freshCopy)
      return seatMapResponse
    } catch (error) {
      const { useSeatMapStore } = await import('@/modules/prime-booking/components/services/store/seatmapsStore')
      if (error instanceof ApolloError) {
        const networkError = error.networkError as any;
        const serverMessage =
          networkError?.result?.error?.message ||
          networkError?.result?.error?.[0]?.message ||
          networkError?.result?.errors?.[0]?.message ||
          networkError?.bodyText ||
          error.message;
        useSeatMapStore.getState().setError(serverMessage)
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
      const errorMessage = error instanceof Error ? error.message : 'Unable to process seatmap'
      useSeatMapStore.getState().setError(errorMessage)
      throw error
    }
  }
}

