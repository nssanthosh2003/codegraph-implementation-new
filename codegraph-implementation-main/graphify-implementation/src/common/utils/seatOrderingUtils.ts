import { AddedSeat } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/types/seatMapping.types';
import { useGlobalStore } from '@/common/store/store/globalStore';
import { Connection, FlightsData } from '@/common/models/flights.models';

/**
 * Interface for flight route information needed for sorting
 */
interface FlightRouteInfo {
  flightId: string;
  departureCode: string;
  arrivalCode: string;
}

/**
 * Get flight route information from global store connections and flight data
 * @returns Array of flight route information for sorting
 */
function getFlightRouteData(): FlightRouteInfo[] {
  const { connections, flightData } = useGlobalStore.getState();
  const routeInfo: FlightRouteInfo[] = [];

  if (!connections || connections.length === 0) {
    console.warn('No connections available for flight ordering');
    return [];
  }

  if (!flightData || flightData.length === 0) {
    console.warn('No flight data available for flight ordering');
    return [];
  }

  // Extract flight route information from flight data
  flightData.forEach((flight: FlightsData) => {
    flight.flightSegments?.forEach(segment => {
      routeInfo.push({
        flightId: segment.flightId.toString(),
        departureCode: segment.departure,
        arrivalCode: segment.arrival
      });
    });
  });

  return routeInfo;
}

/**
 * Get the origin and destination codes for the overall journey
 * @returns Object with origin and destination codes, or null if not available
 */
function getJourneyOriginDestination(): { origin: string; destination: string } | null {
  const { connections } = useGlobalStore.getState();
  
  if (!connections || connections.length === 0) {
    return null;
  }

  // For multi-connection journeys, get overall origin and destination
  const firstConnection = connections[0];
  const lastConnection = connections[connections.length - 1];
  
  return {
    origin: firstConnection.depatureLocationCode,
    destination: lastConnection.arrivalLocationCode
  };
}

/**
 * Sort confirmed seats by flight route progression (adapted from sortFlightsByRoute)
 * Ensures seats maintain original flight segment order (e.g., LHR-HEL, HEL-DEL, DEL-MAA)
 * even when individual segments are processed out of order
 * 
 * @param confirmedSeats Array of confirmed seats to sort
 * @returns Sorted array of confirmed seats in flight route order
 */
export function sortConfirmedSeatsByRoute(confirmedSeats: AddedSeat[]): AddedSeat[] {
  if (!confirmedSeats || confirmedSeats.length <= 1) {
    return confirmedSeats || [];
  }

  try {
    const flightRouteData = getFlightRouteData();
    const journeyInfo = getJourneyOriginDestination();
    
    // If we don't have route data, return original order as fallback
    if (flightRouteData.length === 0 || !journeyInfo) {
      console.warn('Flight route data not available, preserving original seat order');
      return confirmedSeats;
    }

    // Create a map of flight route info for quick lookup
    const flightRouteMap = new Map<string, FlightRouteInfo>();
    flightRouteData.forEach(route => {
      flightRouteMap.set(route.flightId, route);
    });

    // Filter confirmed seats that have matching route information
    const seatsWithRouteInfo = confirmedSeats.filter(seat => 
      flightRouteMap.has(seat.flightID)
    );

    // If no matching route info, return original order
    if (seatsWithRouteInfo.length === 0) {
      console.warn('No matching route information found for confirmed seats, preserving original order');
      return confirmedSeats;
    }

    // Sort flights using the same logic as sortFlightsByRoute
    const sortedSeats: AddedSeat[] = [];
    let currentLocation = journeyInfo.origin;
    const remainingSeats = [...seatsWithRouteInfo];
    const allRoutesSorted = Array.from(flightRouteMap.values());

    // Build the chain by walking every route segment in order
    // so that ALL missing legs (e.g. both LHR-HEL and HEL-LHR on a round-trip)
    // receive a noSelection placeholder, not just the first one.
    while (remainingSeats.length > 0 || currentLocation !== journeyInfo.destination) {
      const nextSeatIndex = remainingSeats.findIndex(seat => {
        const routeInfo = flightRouteMap.get(seat.flightID);
        return routeInfo && routeInfo.departureCode === currentLocation;
      });

      if (nextSeatIndex !== -1) {
        // Real seat found for this leg — use it
        const nextSeat = remainingSeats.splice(nextSeatIndex, 1)[0];
        sortedSeats.push(nextSeat);
        const routeInfo = flightRouteMap.get(nextSeat.flightID);
        if (routeInfo) {
          currentLocation = routeInfo.arrivalCode;
        }
      } else {
        // No real seat for this leg — find the route segment and insert a placeholder
        const nextRoute = allRoutesSorted.find(
          route =>
            route.departureCode === currentLocation &&
            !sortedSeats.some(seat => seat.flightID === route.flightId)
        );
        if (nextRoute) {
          sortedSeats.push({
            flightID: nextRoute.flightId,
            seat: [],
            noSelection: false,
            operationAirline: ''
          });
          currentLocation = nextRoute.arrivalCode;
        } else {
          // No route segment found from current location — add remaining seats and stop
          console.warn(`Could not find next flight departing from ${currentLocation}, adding remaining seats in original order`);
          remainingSeats.forEach(seat => sortedSeats.push(seat));
          break;
        }
      }

      // Safety: if we've reached the final destination and no seats remain, stop
      if (remainingSeats.length === 0 && currentLocation === journeyInfo.destination) {
        break;
      }
    }

    // Add any seats that don't have route information at the end
    const seatsWithoutRouteInfo = confirmedSeats.filter(seat => 
      !flightRouteMap.has(seat.flightID)
    );
    
    if (seatsWithoutRouteInfo.length > 0) {
      console.warn(`${seatsWithoutRouteInfo.length} seats without route information added at end`);
      sortedSeats.push(...seatsWithoutRouteInfo);
    }

    return sortedSeats;

  } catch (error) {
    console.error('Error sorting confirmed seats by route:', error);
    // Return original order as fallback on any error
    return confirmedSeats;
  }
}

/**
 * Sort a single array of seat objects by flight route order
 * Utility function for use in individual processing steps
 * 
 * @param seats Array of seat objects with flightID property
 * @returns Sorted array in flight route order
 */
export function sortSeatObjectsByRoute<T extends { flightID: string }>(seats: T[]): T[] {
  if (!seats || seats.length <= 1) {
    return seats || [];
  }

  try {
    const flightRouteData = getFlightRouteData();
    const journeyInfo = getJourneyOriginDestination();
    
    if (flightRouteData.length === 0 || !journeyInfo) {
      return seats;
    }

    const flightRouteMap = new Map<string, FlightRouteInfo>();
    flightRouteData.forEach(route => {
      flightRouteMap.set(route.flightId, route);
    });

    const sortedSeats: T[] = [];
    let currentLocation = journeyInfo.origin;
    const remainingSeats = [...seats];

    while (remainingSeats.length > 0) {
      const nextSeatIndex = remainingSeats.findIndex(seat => {
        const routeInfo = flightRouteMap.get(seat.flightID);
        return routeInfo && routeInfo.departureCode === currentLocation;
      });
      
      if (nextSeatIndex !== -1) {
        const nextSeat = remainingSeats.splice(nextSeatIndex, 1)[0];
        sortedSeats.push(nextSeat);
        
        const routeInfo = flightRouteMap.get(nextSeat.flightID);
        if (routeInfo) {
          currentLocation = routeInfo.arrivalCode;
        }
      } else {
        remainingSeats.forEach(seat => sortedSeats.push(seat));
        break;
      }
    }

    return sortedSeats;

  } catch (error) {
    console.error('Error sorting seat objects by route:', error);
    return seats;
  }
}

/**
 * Validate that confirmed seats are in correct flight route order
 * Utility function for testing and debugging
 * 
 * @param confirmedSeats Array of confirmed seats to validate
 * @returns Boolean indicating if seats are in correct order
 */
export function validateSeatOrder(confirmedSeats: AddedSeat[]): boolean {
  if (!confirmedSeats || confirmedSeats.length <= 1) {
    return true;
  }

  try {
    const sortedSeats = sortConfirmedSeatsByRoute(confirmedSeats);
    
    // Compare original vs sorted order by flight IDs
    const originalOrder = confirmedSeats.map(seat => seat.flightID);
    const sortedOrder = sortedSeats.map(seat => seat.flightID);
    
    const isCorrectOrder = originalOrder.every((flightId, index) => 
      flightId === sortedOrder[index]
    );

    if (!isCorrectOrder) {
      console.warn('Seat order validation failed:', {
        original: originalOrder,
        expected: sortedOrder
      });
    }

    return isCorrectOrder;

  } catch (error) {
    console.error('Error validating seat order:', error);
    return false;
  }
}