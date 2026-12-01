/**
 * Service delta decision utilities
 * Handles delta flow decision logic and comparison functions
 * File size: <300 lines, Functions: <50 lines each
 */

/**
 * Compare current UI selections with previous API response to determine if delta flow is needed.
 * @param currentUISelections - Services currently selected in UI
 * @param previousAPIResponse - Previous API response  
 * @returns boolean indicating if delta flow should be executed
 */
export function shouldExecuteDeltaFlow(
  currentUISelections: any[],
  previousAPIResponse: any
): boolean {
  // If no previous API response, no delta needed
  if (!previousAPIResponse) {
    return false;
  }
  
  const previousServiceIds = extractPreviousServiceIds(previousAPIResponse);
  
  // If no previous services were stored, no delta needed
  if (previousServiceIds.length === 0) {
    return false;
  }
  
  const currentServiceIds = currentUISelections.map(s => s.id || s.serviceId).filter(Boolean);
  
  return compareServiceSelections(previousServiceIds, currentServiceIds);
}

/**
 * Compare previous and current service selections
 * @param previousServiceIds - Array of previous service IDs
 * @param currentServiceIds - Array of current service IDs  
 * @returns boolean indicating if delta flow is needed
 */
export function compareServiceSelections(
  previousServiceIds: string[],
  currentServiceIds: string[]
): boolean {
  const previousSet = new Set(previousServiceIds);
  const currentSet = new Set(currentServiceIds);
  
  const hasChanged = 
    previousServiceIds.length !== currentServiceIds.length ||
    !previousServiceIds.every(id => currentSet.has(id)) ||
    !currentServiceIds.every(id => previousSet.has(id));
  
  const needsDeltaFlow = hasChanged && previousServiceIds.length > 0;
  
  return needsDeltaFlow;
}

/**
 * Extract previous service IDs (legacy function for compatibility)
 * @param storedAPIResponse - The stored response from previous API calls
 * @returns Array of service IDs that need to be deleted
 */
function extractPreviousServiceIds(storedAPIResponse: any): string[] {
  // Import the function from service-filter-helpers to avoid duplication
  const { extractServicesFromResponse, getServiceId } = require('./service-filter-helpers');
  
  const services = extractServicesFromResponse(storedAPIResponse);
  return services.map((service: any) => getServiceId(service)).filter(Boolean) as string[];
}