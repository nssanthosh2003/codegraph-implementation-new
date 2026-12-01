/**
 * Utility functions for OverviewTab component
 * Contains date formatting, passenger counting, and display formatting logic
 * 
 */

import type { PassengerTypes } from '@/shared/services/searchPanel/api.models';

export type PassengerType = string;

export interface PassengerInfo {
  type: PassengerType;
  [key: string]: any;
}

export interface PassengerTypeCount {
  code: string;
  label: string;
  count: number;
}

// Search panel names carry the code suffix, e.g. "Adult (ADT)"
const CODE_SUFFIX_PATTERN = /\s*\([^)]*\)\s*$/;

// Order API returns CNN for children while the search panel configures CHD
const PASSENGER_CODE_ALIASES: Record<string, string> = {
  CNN: 'CHD',
};

const IRREGULAR_PLURALS: Record<string, string> = {
  child: 'Children',
  youth: 'Youth',
};

/**
 * Pluralize the leading word of a passenger label (e.g. "Infant with Seat" -> "Infants with Seat")
 */
export function pluralizePassengerLabel(label: string, count: number): string {
  if (count <= 1) return label;
  const [first, ...rest] = label.split(' ');
  const plural = IRREGULAR_PLURALS[first.toLowerCase()] ?? (/s$/i.test(first) ? first : `${first}s`);
  return [plural, ...rest].join(' ');
}

export interface FlightSegment {
  departureDateTime: string;
  arrivalDateTime: string;
  flight?: {
    airlineCode: string;
    flightNumber: string;
    id: string;
  };
  departureAirportCode: string;
  arrivalCode: string;
}

export interface ConnectionInfo {
  originCode: string;
  destinationCode: string;
  flightTab: FlightSegment[];
}

/**
 * Format date for route display (long format)
 */
export function formatRouteDate(dateString: string): string {
  const date = new Date(dateString);
  const weekday = date.toLocaleDateString('en-GB', { weekday: 'long' });
  const day = date.toLocaleDateString('en-GB', { day: '2-digit' });
  const month = date.toLocaleDateString('en-GB', { month: 'long' });
  return `${weekday}, ${day} ${month}`;
}

/**
 * Format date for bound display (short format)
 */
export function formatBoundDate(dateString: string): string {
  const date = new Date(dateString);
  const weekday = date.toLocaleDateString('en-GB', { weekday: 'long' });
  const day = date.toLocaleDateString('en-GB', { day: '2-digit' });
  const month = date.toLocaleDateString('en-GB', { month: 'long' });
  return `${weekday}, ${day} ${month}`;
 
}

/**
 * Format time display
 */
export function formatTime(dateString: string): string {
  return new Date(dateString).toLocaleTimeString('en-GB', { 
    hour: '2-digit', 
    minute: '2-digit', 
    hour12: false 
  });
}

/**
 * Count passengers by type, labelled and ordered by the search panel passenger types
 */
export function getPassengerCounts(
  passengers: Record<string, PassengerInfo>,
  passengerTypes: PassengerTypes[] = [],
  preserveInputOrder = false,
): PassengerTypeCount[] {
  const configuredCodes = new Set(passengerTypes.map(pt => pt?.code));
  const configuredLabels = new Map(
    passengerTypes
      .filter(pt => pt?.code)
      .map(pt => [pt.code, pt.name?.replace(CODE_SUFFIX_PATTERN, '').trim() || pt.code]),
  );
  const countsByCode = new Map<string, number>();
  const counts: PassengerTypeCount[] = [];
  const countsByLabel = new Map<string, PassengerTypeCount>();
  const add = (code: string, label: string, count = 1) => {
    const existing = countsByLabel.get(label);
    if (existing) {
      existing.count += count;
    } else {
      const entry = { code, label, count };
      countsByLabel.set(label, entry);
      counts.push(entry);
    }
  };

  Object.values(passengers ?? {}).forEach(({ type }) => {
    if (!type) return;
    const code = configuredCodes.has(type) ? type : PASSENGER_CODE_ALIASES[type] ?? type;

    if (preserveInputOrder) {
      add(code, configuredLabels.get(code) ?? code);
      return;
    }

    countsByCode.set(code, (countsByCode.get(code) ?? 0) + 1);
  });

  if (preserveInputOrder) return counts;

  passengerTypes.forEach(pt => {
    const count = pt?.code ? countsByCode.get(pt.code) : undefined;
    if (!pt?.code || !count) return;
    add(pt.code, configuredLabels.get(pt.code) ?? pt.code, count);
    countsByCode.delete(pt.code);
  });
  countsByCode.forEach((count, code) => add(code, code, count));

  return counts;
}

/**
 * Format passenger count display
 */
export function formatPassengerCount(counts: PassengerTypeCount[]): string {
  return counts
    .filter(({ count }) => count > 0)
    .map(({ label, count }) => `${count} ${pluralizePassengerLabel(label, count)}`)
    .join(', ');
}

function getPassengerCountsInApiOrder(
  passengers: Record<string, PassengerInfo>,
  passengerTypes: PassengerTypes[] = [],
): PassengerTypeCount[] {
  return getPassengerCounts(passengers, passengerTypes, true);
}

/**
 * Format flight numbers for display
 */
export function formatFlightNumbers(flights: FlightSegment[]): string {
  return flights
    .map(segment => 
      segment.flight ? `${segment.flight.airlineCode}${segment.flight.flightNumber}` : ''
    )
    .filter(Boolean)
    .join(', ');
}

/**
 * Get date range display for multiple connections
 */
export function getDateRangeDisplay(connections: ConnectionInfo[]): string {
  const allSegments = connections.flatMap(conn => conn.flightTab);
  const firstSegment = allSegments[0];
  const lastSegment = allSegments[allSegments.length - 1];
  
  if (!firstSegment?.departureDateTime || !lastSegment?.arrivalDateTime) {
    return '';
  }
  
  const departureDate = formatRouteDate(firstSegment.departureDateTime);
  const arrivalDate = formatRouteDate(lastSegment.arrivalDateTime);
  
  // Check if it's a round-trip (multiple connections with origin matching final destination)
  const firstConnection = connections[0];
  const lastConnection = connections[connections.length - 1];
  const isRoundTrip = connections.length > 1 && 
    firstConnection.originCode === lastConnection.destinationCode;
  
  // For one-way trips, only show one date
  // For round-trip, show the date range
  if (!isRoundTrip && departureDate === arrivalDate) {
    return departureDate;
  }
  
  return `${departureDate} - ${arrivalDate}`;
}

/**
 * Generate complete flight details display
 */
export function generateFlightDetailsDisplay(
  connections: ConnectionInfo[],
  passengers: Record<string, PassengerInfo>,
  passengerTypes: PassengerTypes[] = []
): string {
  const dateRange = getDateRangeDisplay(connections);
  const totalConnections = connections.length;
  const passengerDisplay = formatPassengerCount(getPassengerCountsInApiOrder(passengers, passengerTypes));
  
  return `${dateRange} • ${totalConnections} Bound${totalConnections > 1 ? 's' : ''} • ${passengerDisplay}`;
}

/**
 * Generate bound details display
 */
export function generateBoundDetailsDisplay(
  connection: ConnectionInfo,
  passengers: Record<string, PassengerInfo>,
  passengerTypes: PassengerTypes[] = []
): string {
  const firstSegment = connection.flightTab[0];
  if (!firstSegment?.departureDateTime) return '';
  
  const boundDate = formatBoundDate(firstSegment.departureDateTime);
  const flightNumbers = formatFlightNumbers(connection.flightTab);
  const passengerDisplay = formatPassengerCount(getPassengerCountsInApiOrder(passengers, passengerTypes));
  
  return `${boundDate} • ${flightNumbers} • ${passengerDisplay}`;
}