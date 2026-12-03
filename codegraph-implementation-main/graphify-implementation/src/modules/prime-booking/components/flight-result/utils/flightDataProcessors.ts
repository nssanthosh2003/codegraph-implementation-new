// Flight data processing utility functions
// Functions for processing and transforming flight data, names, and cabin information

import { formatTime, formatDate } from './flightFormatters'

/**
 * Capitalize operator names with proper title case
 */
export const capitalizeOperatorName = (name: string): string => {
  if (!name || typeof name !== 'string') return ''
  
  // Remove extra spaces and split into words
  const trimmedName = name.trim()
  
  return trimmedName
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ')
}

/**
 * Capitalize first letter and after spaces for model values
 */
export const capitalizeModelValue = (value: string): string => {
  if (!value || typeof value !== 'string') return ''
  
  const trimmed = value.trim()
  
  // Handle camelCase preservation for cabin types like 'ecoPremium'
  if (trimmed.includes('eco') && trimmed.toLowerCase() === 'ecopremium') {
    return 'ecoPremium'
  }
  
  // Handle space-separated words
  if (trimmed.includes(' ')) {
    return trimmed
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ')
  }
  
  // For single words, just capitalize first letter, preserving the rest
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1)
}

/**
 * Get cabin display names from FlightFilters
 */
export const getCabinDisplayNames = (dataLists: any): string[] => {
  if (dataLists?.filters?.cabin && Array.isArray(dataLists.filters.cabin)) {
    return dataLists.filters.cabin
      .filter((cabin: string) => cabin && cabin.trim() !== '')
      .map((cabin: string) => capitalizeModelValue(cabin.trim())) // Capitalize in model values
  }
  
  return []
}

/**
 * Get airline name from API response with fallback
 */
export const getAirlineName = (code: string, dataLists?: any) => {
  // First try to get from FlightOperators model (processed data with capitalization)
  const operatorsFromStore = JSON.parse(localStorage.getItem('flightOperators') || '{}')
  const connectionKey = localStorage.getItem('currentConnectionKey') || 'default'
  
  if (operatorsFromStore[connectionKey] && operatorsFromStore[connectionKey][code]) {
    return operatorsFromStore[connectionKey][code] // Already capitalized in model
  }
  
  // Fallback to dataLists.airline (correct field name from API response)
  if (dataLists?.airline && dataLists.airline[code]) {
    const airlineData = dataLists.airline[code]
    const rawOperatorName = airlineData.name || airlineData
    return capitalizeOperatorName(rawOperatorName) // Capitalize raw data
  }
  
  // Ultimate fallback
  return code
}

/**
 * Get aircraft name from store/dataLists
 */
export const getAircraftNameFromStore = (aircraftCode: string, dataLists?: any) => {
  // First try processed FlightNames model from localStorage
  const flightNamesFromStore = JSON.parse(localStorage.getItem('flightNames') || '{}')
  const connectionKey = localStorage.getItem('currentConnectionKey') || 'default'
  
  if (flightNamesFromStore[connectionKey] && flightNamesFromStore[connectionKey][aircraftCode]) {
    return flightNamesFromStore[connectionKey][aircraftCode] // Already capitalized
  }
  
  // Fallback to raw dataLists.equipments
  if (dataLists?.equipments && dataLists.equipments[aircraftCode]) {
    const rawAircraftName = dataLists.equipments[aircraftCode]
    return capitalizeOperatorName(rawAircraftName) // Capitalize raw data
  }
  
  // Ultimate fallback
  return aircraftCode
}

/**
 * Transform flight data for FlightCard component
 */
export const transformFlightDataForCard = (product: any, flightsData: any, dataLists: any) => {
  const productSegments = product.segments || []
  
  // Get the first and last segments for departure/arrival info
  const firstSegment = productSegments[0] || {}
  const lastSegment = productSegments[productSegments.length - 1] || firstSegment
  
  // Get flight data from flightsData using segment flight IDs
  const firstFlight = flightsData?.[firstSegment.flightId] || {}
  const lastFlight = flightsData?.[lastSegment.flightId] || firstFlight
  
  // Extract and format flight times and dates
  const departureDateTime = firstFlight?.departure?.dateTime || ''
  const arrivalDateTime = lastFlight?.arrival?.dateTime || ''
  
  // Import formatting functions here to use them
  // Note: These imports need to be at the top of the file
  
  // Extract airport codes
  const departureAirport = firstFlight?.departure?.locationCode || firstSegment.departureAirport || ''
  const arrivalAirport = lastFlight?.arrival?.locationCode || lastSegment.arrivalAirport || ''
  
  // Calculate stops (segments - 1)
  const stops = Math.max(0, productSegments.length - 1)
  
  // Get stopping stations (intermediate airports)
  // For multi-segment flights, the stopping stations are the arrival airports of all segments except the last one
  const stoppingStations = productSegments.length > 1 
    ? productSegments.slice(0, -1).map((segment: any) => {
        // Get the arrival airport of each segment (except the last)
        const flightData = flightsData?.[segment.flightId]
        const airportCode = flightData?.arrival?.locationCode || segment.arrivalAirport || ''
        return airportCode
      }).filter(Boolean)
    : []
  
  // Get airline info using the getAirlineName helper
  const firstFlightData = flightsData?.[firstSegment.flightId]
  const airlineCode = firstFlightData?.marketingAirlineCode || firstFlightData?.operatingAirlineCode
  const airlineName = getAirlineName(airlineCode, dataLists)
  
  // Collect all airlines from segments
  const airlines = [...new Set(productSegments.map((segment: any) => {
    const flightData = flightsData?.[segment.flightId]
    const code = flightData?.marketingAirlineCode || flightData?.operatingAirlineCode
    const airlineName = getAirlineName(code, dataLists)
    return airlineName ? capitalizeOperatorName(airlineName) : ''
  }).filter(Boolean))]
  
  // Collect all flight codes
  const airlineCodes = [...new Set(productSegments.map((segment: any) => {
    const flightData = flightsData?.[segment.flightId]
    const code = flightData?.marketingAirlineCode || flightData?.operatingAirlineCode
    const flightNum = flightData?.marketingFlightNumber || ''
    return code && flightNum ? `${code} ${flightNum}` : ''
  }).filter(Boolean))]
  
  // Get aircraft name using the helper function
  const aircraftCode = firstSegment.equipment
  const aircraftName = getAircraftNameFromStore(aircraftCode, dataLists)
  return {
    // Formatted times and dates
    departureTime: departureDateTime ? formatTime(departureDateTime) : '',
    departureDate: departureDateTime ? formatDate(departureDateTime) : '',
    arrivalTime: arrivalDateTime ? formatTime(arrivalDateTime) : '',
    arrivalDate: arrivalDateTime ? formatDate(arrivalDateTime) : '',
    
    // Airport information
    departureAirport,
    arrivalAirport,
    
    // Flight details
    duration: product.duration || 0,
    stops,
    stoppingStations,
    count: stops > 0 ? 1 : 0, // +1 indicator for stopovers
    
    // Airline information
    airlines,
    airlineCodes,
    
    // Raw segments for detailed display
    segments: productSegments.map((segment: any, index: number) => ({
      ...segment,
      segmentIndex: index
    })),
    
    // Legacy fields for backward compatibility
    airlineCode,
    airlineName,
    aircraftCode,
    aircraftName,
    currency: product.flightSKUs?.[0]?.prices?.unitPrices?.[0]?.prices?.curCode || 'GBP',
    price: product.flightSKUs?.[0]?.prices?.unitPrices?.[0]?.prices?.totalAmount || 0
  }
};

/**
 * Function to capitalize first letter of cabin names
 */
export const capitalizeCabinName = (cabinName: string): string => {
  if (!cabinName || typeof cabinName !== 'string') {
    return ''
  }
  
  const trimmedName = cabinName.trim()
  if (trimmedName.length === 0) {
    return ''
  }
  
  // Handle special cases and formatting
  const specialCases: Record<string, string> = {
    'economy': 'Economy',
    'business': 'Business',
    'first': 'First Class',
    'firstclass': 'First Class', 
    'first_class': 'First Class',
    'premium_economy': 'Premium Economy',
    'premiumeconomy': 'Premium Economy',
    'eco': 'Economy',
    'bus': 'Business',
    'fc': 'First Class'
  }
  
  const lowerCaseName = trimmedName.toLowerCase()
  
  // Check for special cases first
  if (specialCases[lowerCaseName]) {
    return specialCases[lowerCaseName]
  }
  
  // Default: capitalize first letter and handle word separators
  return trimmedName
    .split(/[_\s-]+/)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ')
}

/**
 * Function to count cabin types from FlightFilters model
 */
export const countCabinTypes = (dataLists: any): Record<string, number> => {
  if (!dataLists?.filters?.cabin || !Array.isArray(dataLists.filters.cabin)) {
    return {}
  }
  
  const cabinCounts: Record<string, number> = {}
  
  dataLists.filters.cabin.forEach((cabin: string) => {
    if (cabin && cabin.trim() !== '') {
      const cabinKey = cabin.toLowerCase().trim()
      cabinCounts[cabinKey] = (cabinCounts[cabinKey] || 0) + 1
    }
  })
  
  return cabinCounts
}

/**
 * Get available cabin types from flight data
 */
export const getAvailableCabinTypesFromFlights = (flightResults: any): string[] => {
  if (!flightResults?.connections) return []

  const availableTypes = new Set<string>()

  // Extract from flight connections
  flightResults.connections.forEach((connection: any) => {
    if (connection.flightProducts && Array.isArray(connection.flightProducts)) {
      connection.flightProducts.forEach((product: any) => {
        product.flightSKUs?.forEach((sku: any) => {
          if (sku.cabinClass === 'eco') availableTypes.add('economy')
          if (sku.cabinClass === 'business') availableTypes.add('business')
          if (sku.cabinClass === 'first') availableTypes.add('first')
        })
      })
    }
  })

  // Return in consistent order
  return ['economy', 'business', 'first'].filter(type => availableTypes.has(type))
}

/**
 * Get flight name from flight ID and search response
 */
export const getFlightName = (flightId: string, flightSearchResponse: any): string => {
  if (!flightId || !flightSearchResponse) return `Flight ${flightId || ''}`
  
  try {
    const flight = flightSearchResponse?.dataLists?.flights?.[flightId];
    if (flight && flight.aircraftCode) {
      const aircraftName = flightSearchResponse?.dataLists?.aircraft?.[flight.aircraftCode]?.name;
      return aircraftName || `Flight ${flightId}`;
    }
    return `Flight ${flightId}`;
  } catch (error) {
    console.warn('Error getting flight name:', error)
    return `Flight ${flightId || ''}`;
  }
}