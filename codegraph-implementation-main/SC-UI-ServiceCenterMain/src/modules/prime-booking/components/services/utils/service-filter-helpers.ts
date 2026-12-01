/**
 * Helper utilities for service filtering operations  
 * Supports active tab filtering functionality
 * File size: <300 lines, Functions: <50 lines each
 */

/**
 * Extracts services array from various API response formats
 * @param apiResponse - API response in any supported format
 * @returns Array of service objects or empty array
 */
export function extractServicesFromResponse(apiResponse: any): any[] {
  if (!apiResponse) return [];
  
  // Try multiple possible response structures
  if (apiResponse.data?.services && Array.isArray(apiResponse.data.services)) {
    return apiResponse.data.services;
  }
  
  if (apiResponse.services && Array.isArray(apiResponse.services)) {
    return apiResponse.services;
  }
  
  if (Array.isArray(apiResponse.data)) {
    return apiResponse.data;
  }
  
  if (Array.isArray(apiResponse)) {
    return apiResponse;
  }
  
  return [];
}

/**
 * Gets service type from service object with fallback logic
 * @param service - Service object from API response
 * @returns Service type string or 'unknown'
 */
export function getServiceType(service: any): string {
  if (!service) return 'unknown';
  
  // Try different possible type field names
  const typeFields = ['type', 'serviceType', 'unitType', 'category'];
  
  for (const field of typeFields) {
    if (service[field]) {
      return String(service[field]).toLowerCase();
    }
  }
  
  // Fallback: try to infer from name or description
  const nameDesc = (service.name || service.description || '').toLowerCase();
  
  if (nameDesc.includes('wifi') || nameDesc.includes('internet')) {
    return 'wifi';
  }
  
  if (nameDesc.includes('meal') || nameDesc.includes('food')) {
    return 'meals';
  }
  
  return 'unknown';
}

/**
 * Gets service ID from service object with multiple fallbacks
 * @param service - Service object from API response  
 * @returns Service ID string or null
 */
export function getServiceId(service: any): string | null {
  if (!service) return null;
  
  // Try different possible ID field names
  const idFields = ['id', 'serviceId', 'skuId', 'itemId'];
  
  for (const field of idFields) {
    if (service[field]) {
      return String(service[field]);
    }
  }
  
  return null;
}

/**
 * Checks if service type matches any of the target types
 * @param serviceType - Service type to check
 * @param targetTypes - Array of target service types
 * @returns Boolean indicating match
 */
export function isServiceTypeMatch(serviceType: string, targetTypes: string[]): boolean {
  const normalizedServiceType = serviceType.toLowerCase().trim();
  
  return targetTypes.some(targetType => {
    const normalizedTarget = targetType.toLowerCase().trim();
    return normalizedServiceType === normalizedTarget || 
           normalizedServiceType.includes(normalizedTarget) ||
           normalizedTarget.includes(normalizedServiceType);
  });
}