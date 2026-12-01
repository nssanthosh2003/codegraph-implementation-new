/**
 * Dynamic Service Categories
 * 
 * Configuration-driven service categorization logic.
 * Replaces hardcoded categorization with flexible rule-based system.
 */

import { SERVICE_CATEGORY_CONFIG, STATUS_CODE_CONFIG } from './mappingConfig';

/**
 * Dynamically extracts service category based on configuration rules
 * @param service - Service object from API
 * @returns Categorized service type
 */
export function extractServiceCategory(service: any): string {
  // First, check if categoryType is directly provided by API
  if (service.categoryType) {
    return service.categoryType;
  }

  // Check parameters for category code
  if (service.parameters && Array.isArray(service.parameters)) {
    const categoryParam = service.parameters.find(
      (param: any) => param.code === 'category' || param.code === 'categoryType'
    );
    if (categoryParam?.value) {
      return categoryParam.value;
    }
  }

  // Use description-based categorization with configuration rules
  const serviceName = (service.description || service.name || '').toLowerCase();
  
  for (const rule of SERVICE_CATEGORY_CONFIG.rules) {
    if (rule.keywords.some(keyword => serviceName.includes(keyword))) {
      return rule.category;
    }
  }

  return SERVICE_CATEGORY_CONFIG.defaultCategory;
}

/**
 * Resolves status code to human-readable format using configuration
 * @param statusCode - Raw status code from API
 * @param dataList - Optional data lists for additional lookups
 * @returns Human-readable status string
 */
export function resolveServiceStatus(statusCode: string, dataList?: any): string {
  if (!statusCode) return 'Unknown';

  // First check configuration mapping
  const configuredStatus = STATUS_CODE_CONFIG[statusCode.toUpperCase()];
  if (configuredStatus) {
    return configuredStatus;
  }

  // Check dataList.bookingStatus for status mapping
  if (dataList?.bookingStatus?.[statusCode]) {
    return dataList.bookingStatus[statusCode].name || dataList.bookingStatus[statusCode];
  }

  // Fallback to dataList lookup if available
  if (dataList?.serviceStatus?.[statusCode]) {
    return dataList.serviceStatus[statusCode];
  }

  // Final fallback: return formatted status code
  return statusCode.charAt(0).toUpperCase() + statusCode.slice(1).toLowerCase();
}

/**
 * Gets currency decimal places based on configuration
 * @param currencyCode - Currency code (USD, EUR, etc.)
 * @returns Number of decimal places for currency
 */
export function getCurrencyDecimalPlaces(currencyCode: string): number {
  return SERVICE_CATEGORY_CONFIG.defaultCategory === 'Extras' 
    ? 2  // Default decimal places
    : (SERVICE_CATEGORY_CONFIG as any).decimalPlaces?.[currencyCode] || 2;
}