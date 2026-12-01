import { RefundEligiblitiesInput, EligiblitiesResponse, RetriveEligiblitiesResponse } from './api.models'
import {GET_REFUND_ELIGIBILITES} from './queries'
import { BaseGraphQLService } from '../../servicesUtils/base/BaseGraphQLService'
import { ServiceEndpoint } from '../../servicesUtils/config/endpoints'


export class RefundEligibilites extends BaseGraphQLService {
    protected endpoint = ServiceEndpoint.REFUND_ELIGIBILITIES
    static async getRefundEligibilities(
        targetAction: string,
        orderId: string,
        lastName: string,
        isEligible: boolean
    ): Promise<RetriveEligiblitiesResponse> {
        try {
            const service = new RefundEligibilites()
            const input: RefundEligiblitiesInput = {
                orderId,
                lastName,
                isEligible,
                targetAction: [targetAction]
            }
            const result = await service.query<{ RetriveOrderRefundEligiblities: RetriveEligiblitiesResponse }>(
                GET_REFUND_ELIGIBILITES,
                { input },
                { fetchPolicy: 'no-cache' }
            )
            return result.RetriveOrderRefundEligiblities
        }
        catch(error){
            const errorMessange = error instanceof Error? error.message :"unable to get refund eligiblites"
            throw new Error(errorMessange)
        }
    }
}  