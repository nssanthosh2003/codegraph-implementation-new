/**
 * Calculation functions for OverviewTab component  
 * Contains services calculations, price calculations, and data processing logic
 */

import type { FlightSegment } from './overviewUtils';

export interface ServiceInfo {
  flightIds?: string[];
  [key: string]: any;
}

export interface OrderConfirmation {
  servicesTab?: {
    services: ServiceInfo[];
  };
  fareSummary: {
    total: number;
    currencyCode: string;
  };
  passenger: Record<string, any>;
  overviewTab: {
    connections: any[];
  };
}

export interface LayoverData {
  flightKey: string;
  layoverDisplay: string;
}

interface LayoverSegmentData {
  layoverDetails?: string;
  arrivalLocationName?: string;
  arrivalAirportName?: string;
  arrivalCode?: string;
}

/**
 * Calculate services count for a specific flight segment
 */
export function calculateSegmentServicesCount(
  segment: FlightSegment,
  orderConfirmation: OrderConfirmation
): number {
  const allServices = orderConfirmation?.servicesTab?.services || [];
  const flightId = segment.flight?.id;
  
  if (!flightId) return 0;
  
  return allServices.filter((service: ServiceInfo) => 
    service.flightIds?.includes(flightId)
  ).length;
}

/**
 * Process all flight data for layover calculations
 * This prepares data for hooks that need consistent calling
 */
export function processAllFlightData(
  connections: any[] = [],
  layoverCalculationHook: Function
): LayoverData[] {
  if (!Array.isArray(connections)) return [];
  return connections.flatMap((connection: any, connectionIndex: number) => 
    (connection?.flightTab || []).map((segment: any, flightIndex: number) => {
      const flightKey = `${connectionIndex}-${flightIndex}`;
      
      // Call the hook for every flight (maintaining hook call consistency)
      const layoverDisplay = layoverCalculationHook({
        segmentFlight: segment.flight,
        flights: connection.flightTab,
        flightIndex,
        dataLists: {} 
      });
      
      return { flightKey, layoverDisplay };
    })
  );
}

/**
 * Create layover lookup object from processed flight data
 */
export function createLayoverLookup(allFlightData: LayoverData[]): Record<string, string> {
  return allFlightData.reduce((acc, { flightKey, layoverDisplay }) => {
    acc[flightKey] = layoverDisplay;
    return acc;
  }, {} as Record<string, string>);
}

/**
 * Build layover display text with location fallback from segment data.
 */
export function buildLayoverDisplayText(
  calculatedLayover: string,
  segment: LayoverSegmentData
): string {
  const sourceText = calculatedLayover || segment.layoverDetails || '';
  if (!sourceText) return '';

  if (/layover\s+in/i.test(sourceText)) {
    return sourceText;
  }

  const normalizedDuration = normalizeLayoverDuration(sourceText);
  const locationText =
    segment.arrivalLocationName ||
    segment.arrivalAirportName ||
    segment.arrivalCode ||
    '';
  const formattedLocationText = formatLocationForLayover(locationText);

  if (!formattedLocationText) {
    return `${normalizedDuration} Layover`;
  }

  return `${normalizedDuration} Layover in ${formattedLocationText}`;
}

function normalizeLayoverDuration(durationText: string): string {
  const trimmedDuration = durationText.trim();

  const hourMinuteMatch = trimmedDuration.match(/^(\d+)h\s*(\d+)m$/i);
  if (hourMinuteMatch) {
    const hours = Number(hourMinuteMatch[1]);
    const minutes = Number(hourMinuteMatch[2]);

    if (minutes === 0) {
      return `${hours} hr`;
    }

    return `${hours}h ${minutes}m`;
  }

  const hoursOnlyMatch = trimmedDuration.match(/^(\d+)\s*hrs?$/i);
  if (hoursOnlyMatch) {
    return `${hoursOnlyMatch[1]} hr`;
  }

  return trimmedDuration;
}

function formatLocationForLayover(locationText: string): string {
  return locationText
    .toLowerCase()
    .split(' ')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Toggle expansion state helper
 */
export function toggleExpansionState(
  currentState: Record<number, boolean>,
  connectionIndex: number
): Record<number, boolean> {
  return {
    ...currentState,
    [connectionIndex]: !currentState[connectionIndex]
  };
}