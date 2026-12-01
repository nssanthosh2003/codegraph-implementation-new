/**
 * Flight Tooltip Data Helper Functions
 *
 * Helper utilities for extracting data from API dataLists
 * Used by flight-tooltip-mapper.ts for data transformation
 */

import {
  FlightSegmentTooltip,
  LayoverInfo,
} from "../models/FlightResultLists/flightTooltip.models";

/**
 * DataLists interfaces for helper functions
 */
interface DataLists {
  flights: Record<string, Flight>;
  location: Record<string, Location>;
  airline: Record<string, Airline>;
  country: Record<string, Country>;
  aircraft: Record<string, Aircraft>;
}

interface Location {
  cityName: string;
  countryCode: string;
  airportName?: string;
}

interface Airline {
  name: string;
}

interface Country {
  name: string;
}

interface Aircraft {
  name: string;
}

interface Flight {
  departure: { locationCode: string };
  arrival: { locationCode: string };
}

/**
 * Get airline name from airline code
 */
export function getAirlineName(
  airlineCode: string,
  dataLists: DataLists,
): string {
  return dataLists.airline[airlineCode]?.name || airlineCode;
}

/**
 * Get aircraft name from aircraft code
 */
export function getAircraftName(
  aircraftCode: string,
  dataLists: DataLists,
): string {
  return dataLists.aircraft[aircraftCode]?.name || aircraftCode;
}

/**
 * Get airport name from location code
 */
export function getAirportName(
  locationCode: string,
  dataLists: DataLists,
): string {
  return dataLists.location[locationCode]?.airportName || locationCode;
}

/**
 * Get city name from location code
 */
export function getCityName(
  locationCode: string,
  dataLists: DataLists,
): string {
  return dataLists.location[locationCode]?.cityName || locationCode;
}

/**
 * Get country name from location code
 */
export function getCountryName(
  locationCode: string,
  dataLists: DataLists,
): string {
  const location = dataLists.location[locationCode];
  if (!location?.countryCode) return "";

  return dataLists.country[location.countryCode]?.name || location.countryCode;
}

/**
 * Extract layover information between flight segments
 */
export function extractLayovers(
  segments: FlightSegmentTooltip[],
): LayoverInfo[] {
  const layovers: LayoverInfo[] = [];

  for (let i = 0; i < segments.length - 1; i++) {
    const currentSegment = segments[i];
    const nextSegment = segments[i + 1];

    // Check if arrival airport of current segment matches departure of next
    if (
      currentSegment.arrivalAirportCode === nextSegment.departureAirportCode
    ) {
      // Get city name from airport name (extract city from formats like "Helsinki Airport")
      const cityName = extractCityFromAirportName(
        currentSegment.arrivalAirportName,
      );

      layovers.push({
        city: cityName,
        airportCode: currentSegment.arrivalAirportCode,
        duration: calculateLayoverDuration(currentSegment, nextSegment),
      });
    }
  }

  return layovers;
}

/**
 * Extract city name from airport name
 * Examples: "Helsinki Airport" -> "Helsinki", "London Heathrow" -> "London"
 */
function extractCityFromAirportName(airportName: string): string {
  if (!airportName) return "";

  // Common patterns for airport names
  const cityPatterns = [
    /^([\w\s]+)\s+Airport$/i, // "Helsinki Airport" -> "Helsinki"
    /^([\w\s]+)\s+International$/i, // "Dublin International" -> "Dublin"
    /^([\w]+)\s+([\w\s]+)$/i, // "London Heathrow" -> "London"
    /^([\w\s]+)$/i, // Fallback to full name
  ];

  for (const pattern of cityPatterns) {
    const match = airportName.match(pattern);
    if (match) {
      return match[1].trim();
    }
  }

  return airportName; // Fallback to original name
}

/**
 * Calculate layover duration between two segments
 */
function calculateLayoverDuration(
  currentSegment: FlightSegmentTooltip,
  nextSegment: FlightSegmentTooltip,
): number {
  // This is a simplified calculation - in real implementation,
  // you would parse the actual arrival/departure times
  // For now, returning a placeholder value
  return 0; // TODO: Implement actual time difference calculation
}

/**
 * Validate flight tooltip data completeness
 */
export function validateTooltipData(segment: FlightSegmentTooltip): boolean {
  return !!(
    segment.departureAirportCode &&
    segment.arrivalAirportCode &&
    segment.flightNumber &&
    segment.departureTime &&
    segment.arrivalTime
  );
}

/**
 * Format flight duration from seconds to human-readable format
 */
export function formatFlightDuration(durationInSeconds: number): string {
  const hours = Math.floor(durationInSeconds / 3600);
  const minutes = Math.floor((durationInSeconds % 3600) / 60);

  if (hours === 0) {
    return `${minutes}m`;
  }

  return `${hours}h ${minutes}m`;
}
