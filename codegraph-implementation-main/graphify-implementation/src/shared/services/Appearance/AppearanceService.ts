import { BaseRestService } from '../../servicesUtils/base/BaseRestService'
import { ServiceEndpoint } from '../../servicesUtils/config/endpoints'
import { SearchDetails } from './api.models'

class AppearanceService extends BaseRestService {

	protected readonly endpoint = ServiceEndpoint.APPEARANCE;

	async getActiveAppearance(): Promise<any> {
		try {
			const result = await this.fetchGet<{ data: { getSearchPanelData: { data: SearchDetails } } }>()

			return result
		} catch (error) {
			console.error('Search panel API error:', error)
			throw error
		}
	}
}

export const appearanceService = new AppearanceService();