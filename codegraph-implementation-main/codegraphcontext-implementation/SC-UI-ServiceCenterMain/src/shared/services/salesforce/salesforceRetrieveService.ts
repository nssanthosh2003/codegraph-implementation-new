import { SalesforceCustomerData } from '@/common/store/store/globalStore'
import { BaseRestService } from '../../servicesUtils/base/BaseRestService'
import { ServiceEndpoint } from '../../servicesUtils/config/endpoints'

class SalesforceRetrieveService extends BaseRestService {
  protected readonly endpoint = ServiceEndpoint.SALESFORCE_RETRIEVE

  protected getDefaultPath(): string {
    return '/api/crm/salesforce/retrieve'
  }

  /**
   * Retrieves Salesforce customer data from the one-time cookie endpoint.
   * Returns null when no session data is available (204 No Content).
   */
  async retrieve(): Promise<SalesforceCustomerData | null> {
    try {
      return await this.get<SalesforceCustomerData>('salesforceRetrieve')
    } catch {
      // 204 No Content (no active Salesforce session) is a normal scenario — return null
      return null
    }
  }
}

export const salesforceRetrieveService = new SalesforceRetrieveService()

export async function fetchSalesforceCustomerData(): Promise<SalesforceCustomerData | null> {
  return salesforceRetrieveService.retrieve()
}
