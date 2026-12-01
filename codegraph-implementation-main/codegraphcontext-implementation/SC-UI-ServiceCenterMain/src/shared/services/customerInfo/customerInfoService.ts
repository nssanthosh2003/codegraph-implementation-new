import { GET_CUSTOMER_INFO } from "./queries";
import { CustomerSearchInput, CustomerInfoResponse } from "./api.models";
import { BaseGraphQLService } from '../../servicesUtils/base/BaseGraphQLService';
import { ServiceEndpoint } from '../../servicesUtils/config/endpoints'


export class customerInfo extends BaseGraphQLService {
    protected endpoint = ServiceEndpoint.SALESFORCE_CUSTOMER_INFO;
    static async GET_CUSTOMER_INFO(
        token:string
    ):Promise<CustomerInfoResponse>{
        try{
            const service = new customerInfo()
            const input:CustomerSearchInput = {
                token
            }
            const result = await service.query<{getCustomerInfo:CustomerInfoResponse}>(
                GET_CUSTOMER_INFO,
                {input},
                {fetchPolicy:'no-cache'}
            )
            return result.getCustomerInfo
        }
        catch(error){
            const errorMessage = error instanceof Error? error.message :'unable to get customer infomation'
            throw new Error(errorMessage)
        }
    }
}