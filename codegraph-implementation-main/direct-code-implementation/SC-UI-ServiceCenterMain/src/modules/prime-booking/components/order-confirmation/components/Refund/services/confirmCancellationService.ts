import { RefundService } from '@/shared/services/refund';
import type { CancellationRefundResponse } from '@/shared/services/refund/api.models';
import type { EligiblitiesResponse } from '@/shared/services/refundEligibilites/api.models';

export interface ConfirmCancellationParams {
  eligibilitiesData: EligiblitiesResponse;
  lastName: string;
}

export async function confirmCancellation(
  params: ConfirmCancellationParams
): Promise<CancellationRefundResponse> {
  const { eligibilitiesData, lastName } = params;

  const orderId = eligibilitiesData.orderId;
  const refundProposalIds = eligibilitiesData.refundProposalReferences?.map(
    (ref) => ref.refundProposalId
  ) ?? [];

  return RefundService.cancellationAndRefund(orderId, lastName, refundProposalIds);
}
