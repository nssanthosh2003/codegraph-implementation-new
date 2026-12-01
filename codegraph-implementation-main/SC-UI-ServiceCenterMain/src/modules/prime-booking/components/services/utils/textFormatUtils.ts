/**
 * Text formatting utilities for service names and messages
 */

/**
 * Formats text to capitalize the first letter of each word
 * Converts "UNACCOMPANIED MINOR FEE" to "Unaccompanied Minor Fee"
 * @param text - The text to format
 * @returns Formatted text with proper capitalization
 */
export function formatServiceName(text: string): string {
  if (!text) return ''
  
  return text
    .toLowerCase()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

export interface FlightData {
  [flightId: string]: {
    operatingAirlineCode: string
  }
}

export interface AirlineData {
  [airlineCode: string]: {
    name: string
  }
}

/**
 * Builds a comma-separated string of unique operating airline names from flight segments
 */
export function getOperatedByString(
  segments: { flightId: string }[],
  flights: FlightData,
  airlines: AirlineData
): string {
  const uniqueAirlines = new Set<string>()
  segments.forEach(seg => {
    const flight = flights[seg.flightId]
    if (flight) uniqueAirlines.add(flight.operatingAirlineCode)
  })
  return Array.from(uniqueAirlines)
    .map(code => airlines[code]?.name || code)
    .join(', ')
}

/**
 * Formats airline name for display
 * @param airlineName - The airline name to format
 * @returns Formatted airline name
 */
export function formatAirlineName(airlineName: string): string {
  if (!airlineName) return ''
  
  return airlineName
    .split(' ')
    .map(word => 
      word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
    )
    .join(' ')
}