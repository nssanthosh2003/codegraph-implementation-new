import { FALLBACK_VALUES } from '../constants/tooltipConstants'

/**
 * Aircraft utilities for flight display
 * Handles aircraft name mapping and formatting from API response data
 */

/**
 * Get aircraft name from dataLists
 * @param aircraftCode - The aircraft code (e.g., "359", "32N")
 * @param dataLists - The API response dataLists object
 * @returns Full aircraft name or the code as fallback
 */
export function getAircraftName(aircraftCode: string, dataLists?: any): string {
  if (!aircraftCode) return FALLBACK_VALUES.UNKNOWN_AIRCRAFT;
  
  // Try to get from API dataLists first
  if (dataLists?.aircraft?.[aircraftCode]?.name) {
    return dataLists.aircraft[aircraftCode].name;
  }
  
  // Return the code as fallback
  return aircraftCode;
}

/**
 * Get formatted aircraft display with airline code prefix
 * @param airlineCode - The airline code (e.g., "AY", "AI")  
 * @param flightNumber - The flight number (e.g., "122", "2468")
 * @param aircraftCode - The aircraft code (e.g., "359", "32N")
 * @param dataLists - The API response dataLists object
 * @returns Formatted string like "AY 122 - AIRBUS A350-900"
 */
export function getFormattedAircraftDisplay(
  airlineCode: string, 
  flightNumber: string, 
  aircraftCode: string, 
  dataLists?: any
): string {
  const aircraftName = getAircraftName(aircraftCode, dataLists);
  const flightCode = `${airlineCode} ${flightNumber}`;
  
  if (aircraftName && aircraftName !== aircraftCode) {
    return `${flightCode} - ${aircraftName}`;
  }
  
  return `${flightCode} - ${aircraftCode}`;
}

/**
 * Create aircraft name getter function with dataLists context
 * @param dataLists - The API response dataLists object
 * @returns Function to get aircraft names with the dataLists context
 */
export function createAircraftNameGetter(dataLists?: any) {
  return (aircraftCode: string) => getAircraftName(aircraftCode, dataLists);
}