/**
 * Internationalization Service - REST API implementation using Apollo Client
 * Handles i18n labels and content management via REST endpoints
 */

import { BaseRestService } from '../../servicesUtils/base/BaseRestService'
import { ServiceEndpoint } from '../../servicesUtils/config/endpoints'
import { HomeLabels } from '../../types/home-labels'
import { addTraceIdToHeaders } from '../../../common/utils/traceUtils'

export interface LabelData {
  key: string
  value: string
  locale: string
  category?: string
  lastModified?: string
}

export interface LabelsResponse {
  labels: HomeLabels | LabelData[]
  locale: string
  totalCount?: number
  lastUpdated?: string
}

/**
 * Internationalization Service using Apollo Client REST
 * Enhanced version that uses unified Apollo Client architecture
 */
export class InternationalizationService extends BaseRestService {
  protected readonly endpoint = ServiceEndpoint.CMS_HOME_LABELS
  
  private labelsCache: Map<string, HomeLabels> = new Map()
  private cacheExpiry: Map<string, number> = new Map()
  private readonly CACHE_DURATION = 5 * 60 * 1000 // 5 minutes

  /**
   * Fetch home labels for specific locale using Apollo Client REST
   */
  async fetchHomeLabels(locale: string = 'en'): Promise<HomeLabels | null> {
    const cacheKey = `home-${locale}`
    
    // Check cache first
    if (this.isCacheValid(cacheKey)) {
      return this.labelsCache.get(cacheKey)!
    }

    try {
      const response = await this.get<HomeLabels>(
        'getHomeLabels',
        { locale },
        {
          path: `/api/cms/home-labels/${locale}`,
          skipAuth: true,
          headers: addTraceIdToHeaders({
            'Content-Type': 'application/json',
          })
        }
      )

      this.updateCache(cacheKey, response)
      return response
    } catch (error) {
      console.error(`Failed to fetch home labels for locale ${locale}:`, error)
      return null
    }
  }

  /**
   * Fetch priority labels for specific locale using Apollo Client REST
   */
  async fetchPriorityLabels(locale: string = 'en'): Promise<HomeLabels | null> {
    const cacheKey = `priority-${locale}`
    
    if (this.isCacheValid(cacheKey)) {
      return this.labelsCache.get(cacheKey)!
    }

    try {
      const response = await this.get<HomeLabels>(
        'getPriorityLabels',
        { locale },
        {
          path: '/api/cms/priority-labels',
          skipAuth: true,
          headers: addTraceIdToHeaders({
            'Content-Type': 'application/json',
          })
        }
      )

      this.updateCache(cacheKey, response)
      return response
    } catch (error) {
      console.error(`Failed to fetch priority labels for locale ${locale}:`, error)
      return null
    }
  }

  /**
   * Fetch combined labels (home + priority) for specific locale using Apollo Client REST
   */
  async fetchCombinedLabels(locale: string = 'en'): Promise<HomeLabels | null> {
    const cacheKey = `combined-${locale}`
    
    if (this.isCacheValid(cacheKey)) {
      return this.labelsCache.get(cacheKey)!
    }

    try {
      const response = await this.get<HomeLabels>(
        'getCombinedLabels',
        { locale },
        {
          path: `/api/cms/combined-labels/${locale}`,
          skipAuth: true,
          headers: addTraceIdToHeaders({
            'Content-Type': 'application/json',
          })
        }
      )

      this.updateCache(cacheKey, response)
      return response
    } catch (error) {
      console.warn(`Combined labels endpoint failed, falling back to separate requests: ${error}`)
      // Fallback: combine home and priority labels
      return this.fetchCombinedFallback(locale)
    }
  }

  /**
   * Clear labels cache
   */
  clearCache(locale?: string): void {
    if (locale) {
      const keys = Array.from(this.labelsCache.keys()).filter(key => key.includes(locale))
      keys.forEach(key => {
        this.labelsCache.delete(key)
        this.cacheExpiry.delete(key)
      })
    } else {
      this.labelsCache.clear()
      this.cacheExpiry.clear()
    }
  }

  /**
   * Fallback method to combine labels from separate endpoints
   */
  private async fetchCombinedFallback(locale: string): Promise<HomeLabels | null> {
    try {
      const [homeLabels, priorityLabels] = await Promise.allSettled([
        this.fetchHomeLabels(locale),
        this.fetchPriorityLabels(locale)
      ])

      const homeData = homeLabels.status === 'fulfilled' ? homeLabels.value : null
      const priorityData = priorityLabels.status === 'fulfilled' ? priorityLabels.value : null

      // Merge the labels (priority labels override home labels)
      const combinedLabels = {
        ...(homeData || {}),
        ...(priorityData || {})
      } as HomeLabels

      const cacheKey = `combined-${locale}`
      this.updateCache(cacheKey, combinedLabels)

      return combinedLabels
    } catch (error) {
      console.error(`Failed to fetch combined labels fallback for ${locale}:`, error)
      return null
    }
  }

  /**
   * Check if cache entry is valid
   */
  private isCacheValid(cacheKey: string): boolean {
    return this.labelsCache.has(cacheKey) && 
           this.cacheExpiry.has(cacheKey) && 
           Date.now() < this.cacheExpiry.get(cacheKey)!
  }

  /**
   * Update cache with new data
   */
  private updateCache(cacheKey: string, data: HomeLabels): void {
    this.labelsCache.set(cacheKey, data)
    this.cacheExpiry.set(cacheKey, Date.now() + this.CACHE_DURATION)
  }

  /**
   * Override default path for CMS endpoints
   */
  protected getDefaultPath(): string {
    return '/api/cms'
  }
}

// Export singleton instance
export const internationalizationService = new InternationalizationService()

// Legacy compatibility functions - maintain existing API
export const fetchHomeLabels = (locale?: string) => internationalizationService.fetchHomeLabels(locale)
export const fetchPriorityLabels = (locale?: string) => internationalizationService.fetchPriorityLabels(locale)
export const fetchCombinedLabels = (locale?: string) => internationalizationService.fetchCombinedLabels(locale)

