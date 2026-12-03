import { postOrderServiceService } from './postOrderServiceService';
import { PostOrderAddServiceInput } from './api.models';

export type AddPostOrderServiceResponse = {
  data: Array<{
    id: string;
    descriptions: Array<{
      type: string;
      content: string;
    }>;
    flightIds: string[];
    travelerId: string;
    quantity: number;
  }>;
  dataLists: any;
};

/**
 * High-level service function to add services to a post order
 * @param input PostOrderAddServiceInput containing orderId and traveller services
 * @returns AddPostOrderServiceResponse with added service details
 */
export async function addPostOrderService(
  input: PostOrderAddServiceInput
): Promise<AddPostOrderServiceResponse> {
  try {
    const normalizedOrderId = (input.orderId ?? '').toString().trim();
    const normalizedLastName = (input.lastName ?? '').toString().trim();

    if (!normalizedOrderId) {
      throw new Error('Order ID is required');
    }

    if (!normalizedLastName) {
      throw new Error('Last name is required for post-order service update.');
    }

    if (!input.clientFactToken) {
      console.warn('⚠️ Warning: clientFactToken not provided - service addition may fail');
    }

    if (!input.traveller || input.traveller.length === 0) {
      throw new Error('At least one traveller with services is required');
    }

    const normalizedInput: PostOrderAddServiceInput = {
      ...input,
      orderId: normalizedOrderId,
      lastName: normalizedLastName,
    };

    const response = await postOrderServiceService.addPostOrderServices(normalizedInput);

    if (!response) {
      throw new Error('No response from add services API');
    }

    return response as AddPostOrderServiceResponse;
  } catch (error) {
    console.error('Error adding post order services:', error);
    throw error;
  }
}
