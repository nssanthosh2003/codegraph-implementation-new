/**
 * Seat selection utility functions
 */

export interface SeatData {
  seatNumber: string;
  price: number;
  flightId?: string;
  departureLocationCode?: string;
  arrivalLocationCode?: string;
  seatVariant?: string;
  seatCharacteristics?: string[];
}

export interface FlightLeg {
  flightId: string;
  [key: string]: any;
}

/**
 * Utility function to check if passenger has confirmed seat on current flight
 */
export function checkPassengerHasConfirmedSeat(
  confirmedSeats: Record<string, Record<string, any>>,
  passengerId: string,
  currentFlightId: string
): boolean {
  console.log('🔍 === CHECKING CONFIRMED SEAT ===');
  console.log('👤 Passenger ID:', passengerId);
  console.log('✈️ Current Flight ID:', currentFlightId);
  console.log('💺 Confirmed seats:', confirmedSeats);
  
  const passengerConfirmedSeats = confirmedSeats[passengerId];
  const hasConfirmedSeat = passengerConfirmedSeats && passengerConfirmedSeats[currentFlightId];
  
  console.log('✅ Has confirmed seat:', !!hasConfirmedSeat);
  if (hasConfirmedSeat) {
    console.log('🪑 Confirmed seat details:', passengerConfirmedSeats[currentFlightId]);
  }
  
  return !!hasConfirmedSeat;
}

/**
 * Calculate seat count for each passenger for the current bound only
 */
export function getPassengerSeatCounts(
  passengerId: string,
  activeBound: number,
  flightLegs: FlightLeg[],
  getPassengerSeatCountForBound: (passengerId: string, boundIndex: number) => number
) {
  // Use the new store method to get selected seats count for current bound only
  const selectedSeatsForBound = getPassengerSeatCountForBound(passengerId, activeBound + 1);

  // Calculate total possible legs based on available flight legs for current bound
  const totalLegsForCurrentBound = flightLegs?.length || 1; // flightLegs now contains only bound-specific segments

  return {
    selected: selectedSeatsForBound,
    total: totalLegsForCurrentBound
  };
}

/**
 * Check if passenger has selected seat for a specific segment
 */
export function hasSelectedSeat(
  passengerId: string,
  segmentIndex: number,
  selectedSeats: Record<string, Record<string, SeatData>>,
  flightLegs: FlightLeg[][],
  activeBoundIndex: number,
  activeSegmentIndex: number
): SeatData | null {
  const passengerSeats = selectedSeats[passengerId];
  if (passengerSeats) {
    // Get current flight leg based on provided segment index and bound
    const currentFlightLeg = flightLegs[activeBoundIndex][activeSegmentIndex];
    const currentFlightId = currentFlightLeg?.flightId;
    
    // Check if passenger has a seat for the specified segment
    return passengerSeats[currentFlightId] || null;
  }
  return null;
}

/**
 * Get passenger's seat number for current active segment
 */
export function getPassengerSeatNumber(
  passengerId: string,
  selectedSeats: Record<string, Record<string, SeatData>>,
  flightLegs: FlightLeg[],
  activeBound: number,
  activeSegmentIndex: number
): string | null {
  const passengerSeats = selectedSeats[passengerId];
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