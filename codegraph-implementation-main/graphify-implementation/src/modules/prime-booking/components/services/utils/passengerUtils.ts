import { useSeatServiceStore } from '../store/seat-service-store';
import { createCartDisplayString, getServiceTabName } from './cart-service-utils';
/**
 * Passenger-related utility functions
 */

export interface Passenger {
  id: string;
  type: string;
  title?: string;
  firstName?: string;
  lastName?: string;
}

export interface PassengerService {
  name: string;
  unitType: string;
  price: number;
  legIndex?: number;
}

export interface PassengerSelections {
  meals?: Array<{ name: string; price: number; legIndex?: number; [key: string]: any }>;
  wifi?: Array<{ name: string; price: number; legIndex?: number; [key: string]: any }>;
  others?: Array<{ name: string; price: number; legIndex?: number; [key: string]: any }>;
  bundles?: Array<{ name: string; price: number; legIndex?: number; [key: string]: any }>;
  baggage?: Array<{ name: string; price: number; legIndex?: number; [key: string]: any }>;
}

/**
 * Get passengers with smart selection priority
 */
export function getEligiblePassengers(
  passengers: Passenger[],
  flightLevelServices: Record<string, any>
): Passenger[] {
  // First, separate passengers by type and service availability
  const passengersWithServices: Passenger[] = [];
  const passengersWithoutServices: Passenger[] = [];
  
  passengers.forEach(passenger => {
    // Check if passenger has any services available in the flight level services store
    const passengerServices = flightLevelServices[passenger.id];
    const hasServices = passengerServices?.connections?.some((connection: any) => 
      Object.values(connection.flightSegments || {}).some((segment: any) => 
        Object.keys(segment.services || {}).length > 0
      )
    );
    
    if (hasServices) {
      passengersWithServices.push(passenger);
    } else {
      passengersWithoutServices.push(passenger);
    }
  });
  
  // Priority order:
  // 1. ADT (Adult) with services
  // 2. CHD (Child) with services  
  // 3. INS (Infant with seat) with services
  // 4. ADT without services
  // 5. CHD without services
  // 6. INS without services
  // 7. INF (Infant) - usually has no services
  
  const sortByPriority = (passengerList: Passenger[]) => {
    return passengerList.sort((a, b) => {
      const typePriority = { 'ADT': 1, 'CHD': 2, 'INS': 3, 'INF': 4 };
      return (typePriority[a.type as keyof typeof typePriority] || 5) - 
             (typePriority[b.type as keyof typeof typePriority] || 5);
    });
  };
  
  // Return passengers with services first, then passengers without services
  return [...sortByPriority(passengersWithServices), ...sortByPriority(passengersWithoutServices)];
}

/**
 * Get all selected seats for a passenger across all segments
 */
export function hasSelectedSeat(
  passengerId: string,
  seatMapSelectedSeats: Record<string, Record<string, any>>
): string | null {
  const passengerSeats = seatMapSelectedSeats[passengerId];
  if (passengerSeats) {
    // Collect all seat numbers for this passenger
    const allSeatNumbers: string[] = [];
    
    Object.values(passengerSeats).forEach((seatInfo: any) => {
      if (seatInfo?.seatNumber) {
        allSeatNumbers.push(seatInfo.seatNumber);
      }
    });
    
    // Return comma-separated seat numbers or null if no seats
    return allSeatNumbers.length > 0 ? allSeatNumbers.join(', ') : null;
  }
  return null;
}

/**
 * Get passenger's seat number for current active segment
 */
export function getPassengerSeatNumber(
  passengerId: string,
  seatMapSelectedSeats: Record<string, Record<string, any>>,
  flightLegs: any[],
  activeBound: number,
  activeSegmentIndex: number
): string | null {
  const passengerSeats = seatMapSelectedSeats[passengerId];
  if (passengerSeats) {
    // Get current flight leg based on active segment and bound
    const currentFlightLeg = flightLegs[activeSegmentIndex];
    const currentFlightId = currentFlightLeg?.flightId || `flight${activeBound + 1}-${activeSegmentIndex}`;
    
    // Check if passenger has a seat for the current active segment
    const seatInfo = passengerSeats[currentFlightId];
    return seatInfo?.seatNumber || null;
  }
  return null;
}

/**
 * Get passenger service display text with count summary format (e.g., "1x Seat,2x Meal,1x Extras")
 * Shows max 3 service types, with +N for additional types
 */
export function getPassengerServiceDisplay(
  passengerId: string,
  seatMapSelectedSeats: Record<string, Record<string, any>>,
  flightLegs: any[],
  activeBoundIndex: number,
  activeSegmentIndex: number,
  activeBound: number,
  getPassengerSelection?: (passengerId: string) => PassengerSelections,
  createCartDisplayStringParam?: (selections: PassengerSelections) => string,
  activeTab?: string
): string {
  // Define tab order (same as UI tabs order)
  const tabOrder = ['seats', 'baggage', 'wifi', 'meals', 'extras', 'bundles'];
  const serviceCountsMap: { [key: string]: { count: number; label: string } } = {};
  
  // Count selected seats
  const selectedSeats = hasSelectedSeat(passengerId, seatMapSelectedSeats);
  if (selectedSeats) {
    const seatCount = selectedSeats.split(', ').length;
    serviceCountsMap['seats'] = { 
      count: seatCount, 
      label: `${seatCount}x Seat${seatCount > 1 ? 's' : ''}` 
    };
  }
  
  // Get current passenger selections
  const passengerSelections = useSeatServiceStore.getState().getPassengerSelection(passengerId);
  
  if (passengerSelections) {
    // Count meals
    if (passengerSelections.meals && passengerSelections.meals.length > 0) {
      const mealCount = passengerSelections.meals.length;
      serviceCountsMap['meals'] = { 
        count: mealCount, 
        label: `${mealCount}x Meal${mealCount > 1 ? 's' : ''}` 
      };
    }
    
    // Count WiFi
    if (passengerSelections.wifi && passengerSelections.wifi.length > 0) {
      const wifiCount = passengerSelections.wifi.length;
      serviceCountsMap['wifi'] = { 
        count: wifiCount, 
        label: `${wifiCount}x WiFi` 
      };
    }
    
    // Count extras (others)
    if (passengerSelections.others && passengerSelections.others.length > 0) {
      const otherCount = passengerSelections.others.length;
      serviceCountsMap['extras'] = { 
        count: otherCount, 
        label: `${otherCount}x Extra${otherCount > 1 ? 's' : ''}` 
      };
    }
    
    // Count baggage
    if (passengerSelections.baggage && passengerSelections.baggage.length > 0) {
      const baggageCount = passengerSelections.baggage.length;
      serviceCountsMap['baggage'] = { 
        count: baggageCount, 
        label: `${baggageCount}x Baggage` 
      };
    }
    
    // Count bundles
    if (passengerSelections.bundles && passengerSelections.bundles.length > 0) {
      const bundleCount = passengerSelections.bundles.length;
      serviceCountsMap['bundles'] = { 
        count: bundleCount, 
        label: `${bundleCount}x Bundle${bundleCount > 1 ? 's' : ''}` 
      };
    }
  }
  
  // Sort services by tab order
  const sortedServices = tabOrder
    .filter(tab => serviceCountsMap[tab])
    .map(tab => serviceCountsMap[tab].label);
  
  if (sortedServices.length === 0) {
    return "No services added";
  }
  
  // Show max 3 services, with +N for additional
  if (sortedServices.length <= 3) {
    return sortedServices.join(',');
  } else {
    const firstThree = sortedServices.slice(0, 3);
    const remaining = sortedServices.length - 3;
    return `${firstThree.join(',')} +${remaining}`;
  }
}

/**
 * Get detailed service breakdown for tooltip - updated to use cart utilities
 */
export function getServiceBreakdown(
  passengerId: string,
  getPassengerSelection: (passengerId: string) => PassengerSelections | null
): PassengerService[] {
  const passengerSelections = useSeatServiceStore.getState().getPassengerSelection(passengerId);
  
  if (!passengerSelections) return [];
  
  const allServices: PassengerService[] = [];
  
  // Add meals with proper tab names
  if (passengerSelections.meals && passengerSelections.meals.length > 0) {
    passengerSelections.meals.forEach(meal => {
      allServices.push({
        name: meal.name,
        unitType: getServiceTabName(meal, 'meals'),
        price: meal.price,
        legIndex: meal.legIndex
      });
    });
  }
  
  // Add WiFi with proper tab names
  if (passengerSelections.wifi && passengerSelections.wifi.length > 0) {
    passengerSelections.wifi.forEach(wifi => {
      allServices.push({
        name: wifi.name,
        unitType: getServiceTabName(wifi, 'wifi'),
        price: wifi.price,
        legIndex: wifi.legIndex
      });
    });
  }
  
  // Add other services with proper tab names
  if (passengerSelections.others && passengerSelections.others.length > 0) {
    passengerSelections.others.forEach(service => {
      allServices.push({
        name: service.name,
        unitType: getServiceTabName(service, 'others'),
        price: service.price,
        legIndex: service.legIndex
      });
    });
  }
  
  // Add bundles with proper tab names
  if (passengerSelections.bundles && passengerSelections.bundles.length > 0) {
    passengerSelections.bundles.forEach(bundle => {
      allServices.push({
        name: bundle.name,
        unitType: getServiceTabName(bundle, 'bundles'),
        price: bundle.price,
        legIndex: bundle.legIndex
      });
    });
  }
  
  return allServices;
}