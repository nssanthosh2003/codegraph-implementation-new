import type { FlightLeg } from '../lib/types';

/**
 * Ensure FlightLeg has displayText property populated
 * @param flightLeg - FlightLeg object
 * @returns FlightLeg with displayText guaranteed to be set
 */
export function ensureDisplayText(flightLeg: FlightLeg): FlightLeg {
  if (!flightLeg.displayText) {
    return {
      ...flightLeg,
      displayText: `${flightLeg.origin}-${flightLeg.destination}`
    };
  }
  return flightLeg;
}

/**
 * Build full route display text from multiple flight legs
 * @param flightLegs - Array of FlightLeg objects
 * @returns Full route string (e.g., "DEL - HEL - JFK - LHR")
 */
export function buildFullRoute(flightLegs: FlightLeg[]): string {
  if (!flightLegs || flightLegs.length === 0) return '';
  
  const routeParts: string[] = [];
  flightLegs.forEach((leg, index) => {
    if (index === 0) {
      routeParts.push(leg.origin);
    }
    routeParts.push(leg.destination);
  });
  
  return routeParts.join(' - ');
}
