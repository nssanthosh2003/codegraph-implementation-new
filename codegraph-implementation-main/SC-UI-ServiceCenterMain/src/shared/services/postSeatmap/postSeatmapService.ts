import { PostSeatMapResponse, GetSeatMapByOrderIdQueryResponse } from './api.models'
import { GET_SEAT_MAP_BY_ORDER_ID } from './queries'
import { BaseGraphQLService } from '../../servicesUtils/base/BaseGraphQLService'
import { ServiceEndpoint } from '../../servicesUtils/config/endpoints'

export class PostSeatmapService extends BaseGraphQLService {
  protected endpoint = ServiceEndpoint.POST_SEAT_MAP

  static async fetchSeatMapByOrderId(
    orderId: string,
    flightId: string,
    lastName: string
  ): Promise<PostSeatMapResponse> {
    try {
      const service = new PostSeatmapService()
      const data: GetSeatMapByOrderIdQueryResponse = await service.query(
        GET_SEAT_MAP_BY_ORDER_ID,
        {
          orderId,
          flightId,
          params: {
            lastName
          }
        },
        {
          fetchPolicy: 'no-cache'
        }
      )

      return data.getSeatMapByOrderId
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unable to process seatmap by order id'
      throw new Error(errorMessage)
    }
  }
}
