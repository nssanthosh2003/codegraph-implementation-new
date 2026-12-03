/**
 * Data Resolver Utilities
 * 
 * Centralized data lookup and resolution functions.
 * Handles all dataList lookups and reference resolution.
 */

/**
 * Resolves location name from location code using dataList
 * @param locationCode - Airport/location code (e.g., "HEL", "LHR")
 * @param dataList - Data lists containing location mappings
 * @returns Resolved location name or fallback
 */
export function resolveLocationName(locationCode: string, dataList: any): string {
  if (!locationCode || !dataList?.location) return '';
  
  const location = dataList.location[locationCode];
  if (!location) return '';
  
  // Priority: cityName > cityCode lookup > locationCode
  if (location.cityName) {
    return location.cityName;
  }
  
  if (location.cityCode && location.cityCode !== locationCode) {
    const cityLocation = dataList.location[location.cityCode];
    if (cityLocation?.cityName) {
      return cityLocation.cityName;
    }
  }
  
  return locationCode;
}

/**
 * Resolves airport name from location code
 * @param locationCode - Airport code
 * @param dataList - Data lists containing location mappings
 * @returns Resolved airport name or empty string
 */
export function resolveAirportName(locationCode: string, dataList: any): string {
  if (!locationCode || !dataList?.location) return '';
  
  const location = dataList.location[locationCode];
  return location?.airportName || '';
}

/**
 * Resolves city code from location code
 * @param locationCode - Location code
 * @param dataList - Data lists containing location mappings
 * @returns City code or original location code
 */
export function resolveCityCode(locationCode: string, dataList: any): string {
  if (!locationCode || !dataList?.location) return '';
  
  const location = dataList.location[locationCode];
  return location?.cityCode || locationCode;
}

/**
 * Resolves country name from location code
 * @param locationCode - Location code
 * @param dataList - Data lists containing location and country mappings
 * @returns Country name or empty string
 */
export function resolveCountryName(locationCode: string, dataList: any): string {
  if (!locationCode || !dataList?.location) return '';
  
  const location = dataList.location[locationCode];
  if (!location?.countryCode) return '';
  
  return dataList.country?.[location.countryCode] || '';
}

/**
 * Resolves aircraft name from aircraft code
 * @param aircraftCode - Aircraft code
 * @param dataList - Data lists containing aircraft mappings
 * @returns Formatted aircraft name
 */
export function resolveAircraftName(aircraftCode: string, dataList: any): string {
  if (!aircraftCode || !dataList?.aircraft) return aircraftCode || '';
  
  return dataList.aircraft[aircraftCode] || aircraftCode;
}

/**
 * Resolves airline name from airline code
 * @param airlineCode - Airline code
 * @param dataList - Data lists containing airline mappings  
 * @returns Formatted airline name
 */
export function resolveAirlineName(airlineCode: string, dataList: any): string {
  if (!airlineCode || !dataList?.airline) return airlineCode || '';
  
  return dataList.airline[airlineCode] || airlineCode;
}

/**
 * Generic resolver for any dataList lookup
 * @param code - Code to lookup
 * @param dataListType - Type of dataList (airline, aircraft, location, etc.)
 * @param dataList - Complete dataList object
 * @param fallback - Fallback value if not found
 * @returns Resolved value or fallback
 */
export function resolveGeneric(
  code: string, 
  dataListType: string, 
  dataList: any, 
  fallback: string = ''
): string {
  if (!code || !dataList?.[dataListType]) return fallback;
  
  return dataList[dataListType][code] || fallback;
}

/**
 * Resolves multiple location properties at once
 * @param locationCode - Location code to resolve
 * @param dataList - Data lists
 * @returns Object with all resolved location properties
 */
export function resolveLocationDetails(locationCode: string, dataList: any) {
  return {
    locationName: resolveLocationName(locationCode, dataList),
    airportName: resolveAirportName(locationCode, dataList),
    cityCode: resolveCityCode(locationCode, dataList),
    countryName: resolveCountryName(locationCode, dataList)
  };
}