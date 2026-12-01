/**
 * Checks if any flight in the flights data has isSecureFlight flag set to true
 * @param flightsData - Object containing flight data with flight IDs as keys
 * @returns true if any flight has isSecureFlight: true, false otherwise
 */
export function hasSecureFlight(flightsData: Record<string, any>): boolean {
  // Handle edge cases
  if (!flightsData || typeof flightsData !== 'object') {
    return false;
  }
  
  // Get all flight entries
  const flightEntries = Object.values(flightsData);
  
  // Check if any flight has isSecureFlight set to true
  return flightEntries.some((flight: any) => flight?.isSecureFlight === true);
}