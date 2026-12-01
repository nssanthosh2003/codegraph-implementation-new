/**
 * Utility functions for filtering services by active tab
 * Handles tab-aware service filtering for delta flow operations
 * File size: <300 lines, Functions: <50 lines each
 */
import { 
  extractServicesFromResponse, 
  getServiceType, 
  getServiceId, 
  isServiceTypeMatch 
} from './service-filter-helpers';

export interface ServiceFilterConfig {
  enableLogging?: boolean;
  strictMatching?: boolean;
}

/**
 * Maps UI tab names to API service types for filtering
 * @param activeTab - The current active tab name
 * @returns Corresponding service type for API filtering
 */
export function mapTabToServiceType(activeTab: string): string[] {
  const mapping: Record<string, string[]> = {
    wifi: ['wifi', 'internet', 'connectivity'],
    meals: ['meals', 'meal', 'food', 'beverage'],
    others: ['extras', 'other', 'additional', 'ancillary']
  };
  
  const normalizedTab = activeTab.toLowerCase().trim();
  return mapping[normalizedTab] || ['unknown'];
}

/**
 * Extracts service IDs that match the active tab's service type
 * @param storedAPIResponse - Previous API response containing all services
 * @param activeTab - Current active tab to filter by
 * @param config - Optional configuration for filtering behavior
 * @returns Array of service IDs that belong to the active tab only
 */
export function extractActiveTabServiceIds(
  storedAPIResponse: any,
  activeTab: string,
  config?: ServiceFilterConfig
): string[] {
  if (!storedAPIResponse || !activeTab) {
    return [];
  }
  
  const targetServiceTypes = mapTabToServiceType(activeTab);
  const serviceIds: string[] = [];
  
  try {
    const services = extractServicesFromResponse(storedAPIResponse);
    
    services.forEach((service) => {
      const serviceType = getServiceType(service);
      const serviceId = getServiceId(service);
      
      if (serviceId && isServiceTypeMatch(serviceType, targetServiceTypes)) {
        serviceIds.push(String(serviceId));
      }
    });
    
    return serviceIds;
    
  } catch (error) {
    return [];
  }
}