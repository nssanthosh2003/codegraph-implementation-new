/**
 * Seat pricing calculation utilities
 */

export interface SeatData {
  seatNumber: string;
  price: number;
  flightId?: string;
}

export interface PassengerSelections {
  seatPrice?: number;
  meals?: Array<{ name: string; price: number; legIndex?: number }>;
  wifi?: Array<{ name: string; price: number; legIndex?: number }>;
  others?: Array<{ name: string; price: number; legIndex?: number }>;
  bundles?: Array<{ name: string; price: number; legIndex?: number }>;
}

/**
 * Utility function to calculate total price from all selected seats
 */
export function calculateTotalPrice(selectedSeats: Record<string, Record<string, SeatData>>): number {
  let total = 0;
 
  Object.values(selectedSeats).forEach(passengerSeats => {
    Object.values(passengerSeats).forEach(seatData => {
      total += seatData.price || 0;
    });
  });
 
  return total;
}

/**
 * Calculate passenger price including seats and services
 */
export function getPassengerPrice(
  passengerId: string,
  activeBound: number,
  selectedSeats: Record<string, Record<string, SeatData>>,
  getPassengerSelection: (passengerId: string) => PassengerSelections | null,
  calculateServicePrice: (selections: PassengerSelections) => number
): number {
  // Get seat price for current bound only
  let seatPrice = 0;

  // Calculate seat price only for current bound
  Object.entries(selectedSeats[passengerId] || {}).forEach(([legId, seatInfo]) => {
    // Extract bound index from legId
    const boundMatch = legId.match(/^leg(\d+)/);
    const seatBoundIndex = boundMatch ? parseInt(boundMatch[1]) : 1;

    if (seatBoundIndex === activeBound + 1) {
      seatPrice += seatInfo.price;
    }
  });

  // Get service price from seat service store using new calculation function
  const passengerSelections = getPassengerSelection(passengerId);

  let servicePrice = 0;
  if (passengerSelections) {
    // Update the passenger selection with seat price for complete calculation
    const updatedSelections = { ...passengerSelections, seatPrice };
    servicePrice = calculateServicePrice(updatedSelections) - seatPrice; // Subtract seat price to avoid double counting
  }

  return seatPrice + servicePrice;
}