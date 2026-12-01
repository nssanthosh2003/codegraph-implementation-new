import { CancellationAndRefundInput, CancellationRefundResponse } from './api.models'
import { GET_REFUND } from './queries'
import { BaseGraphQLService } from '../../servicesUtils/base/BaseGraphQLService'
import { ServiceEndpoint } from '../../servicesUtils/config/endpoints'

export class RefundService extends BaseGraphQLService {
    protected endpoint = ServiceEndpoint.REFUND

    static async cancellationAndRefund(
        orderId: string,
        lastName: string,
        refundProposalIds: string[]
    ): Promise<CancellationRefundResponse> {
        try {
            const service = new RefundService()
            const input: CancellationAndRefundInput = { orderId, lastName, refundProposalIds }
            const result = await service.mutate<{ CancellationAndRefund: CancellationRefundResponse }>(
                GET_REFUND,
                { input }
            )
            return result.CancellationAndRefund
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'unable to process refund'
            throw new Error(errorMessage)
        }
    }
}
