import {
  PostOrderSeatInput,
  AddPostOrderSeatPayload,
  AddPostOrderSeatMutationResponse,
} from './api.models';
import { ADD_POST_ORDER_SEAT } from './queries';
import { BaseGraphQLService } from '../../servicesUtils/base/BaseGraphQLService';
import { ServiceEndpoint } from '../../servicesUtils/config/endpoints';

export class PostOrderSeatService extends BaseGraphQLService {
  protected endpoint = ServiceEndpoint.POST_ORDER_SEAT;
  static async addSeat(input: PostOrderSeatInput): Promise<AddPostOrderSeatPayload> {
    try {
      const service = new PostOrderSeatService();
      const data: AddPostOrderSeatMutationResponse = await service.mutate(
        ADD_POST_ORDER_SEAT,
        { input },
        { errorPolicy: 'all' }
      );
      return data.addPostOrderSeats;
    } catch (error) {
      throw error;
    }
  }
}
