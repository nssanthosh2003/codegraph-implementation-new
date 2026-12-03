import { BaseRestService } from '../../servicesUtils/base/BaseRestService'
import { ServiceEndpoint } from '../../servicesUtils/config/endpoints'
import { SearchDetails } from './api.models'

class SearchPanelService extends BaseRestService {
	
	protected readonly endpoint = ServiceEndpoint.SEARCH_PANEL;

	async initiateRequest(airlinecode: string): Promise<SearchDetails> {
		try {
			const result = await this.fetchGet<{ data: { getSearchPanelData: { data: SearchDetails } } }>()

			return result.data.getSearchPanelData.data
		} catch (error) {
			console.error('Search panel API error:', error)
			throw error
		}
	}
}

export const searchPanelService = new SearchPanelService();