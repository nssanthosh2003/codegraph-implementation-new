/**
 * Passenger advancement utilities for automatic tab switching when highlighted seats are clicked
 */

export interface Passenger {
  id: string;
  type: string;
  passengerTypeCode?: string;
}

/**
 * Checks if a seat is currently highlighted/suggested
 */
export function isSeatHighlighted(seatId: string, suggestedSeats: string[]): boolean {
  return suggestedSeats.includes(seatId);
}

/**
 * Finds the next eligible passenger for seat assignment (excluding INF passengers)
 */
export function getNextEligiblePassenger(
  passengers: Passenger[],
  currentPassengerId: string,
  selectedSeats: Record<string, any>,
  currentFlightId: string
): Passenger | null {
  // Filter eligible passengers (exclude INF passengers)
  const eligiblePassengers = passengers.filter(p => 
    (p.type || p.passengerTypeCode) !== "INF"
  );

  console.log('🔍 Finding next passenger after:', currentPassengerId);
  console.log('🔍 Eligible passengers:', eligiblePassengers.map(p => p.id));
  console.log('🔍 Current seats state:', selectedSeats);

  // Find current passenger index
  const currentIndex = eligiblePassengers.findIndex(p => p.id === currentPassengerId);
  
  if (currentIndex === -1) {
    // Current passenger not found, return first eligible passenger
    console.log('⚠️ Current passenger not found, returning first eligible');
    return eligiblePassengers[0] || null;
  }

  console.log('🔍 Current passenger index:', currentIndex);

  // Look for next passenger without a seat on this flight
  for (let i = currentIndex + 1; i < eligiblePassengers.length; i++) {
    const passenger = eligiblePassengers[i];
    const hasSeatedOnThisFlight = selectedSeats[passenger.id]?.[currentFlightId];
    
    console.log(`🔍 Checking passenger ${passenger.id} (index ${i}):`, hasSeatedOnThisFlight ? 'HAS SEAT' : 'NO SEAT');
    
    if (!hasSeatedOnThisFlight) {
      console.log('✅ Found next passenger:', passenger.id);
      return passenger;
    }
  }

  // Check from beginning if we wrapped around
  for (let i = 0; i < currentIndex; i++) {
    const passenger = eligiblePassengers[i];
    const hasSeatedOnThisFlight = selectedSeats[passenger.id]?.[currentFlightId];
    
    console.log(`🔍 Wrapping - checking passenger ${passenger.id} (index ${i}):`, hasSeatedOnThisFlight ? 'HAS SEAT' : 'NO SEAT');
    
    if (!hasSeatedOnThisFlight) {
      console.log('✅ Found next passenger (wrapped):', passenger.id);
      return passenger;
    }
  }

  console.log('🏁 All passengers have seats assigned');
  // All passengers have seats assigned
  return null;
}

/**
 * Determines if passenger advancement should occur based on clicked seat and current state
 */
export function shouldAdvancePassenger(
  clickedSeatId: string,
  suggestedSeats: string[],
  passengers: Passenger[],
  currentPassengerId: string,
  selectedSeats: Record<string, any>,
  currentFlightId: string
): {
  shouldAdvance: boolean;
  nextPassenger: Passenger | null;
} {
  // Only advance if the clicked seat is highlighted/suggested
  const isHighlighted = isSeatHighlighted(clickedSeatId, suggestedSeats);
  
  if (!isHighlighted) {
    return {
      shouldAdvance: false,
      nextPassenger: null
    };
  }

  // Find next eligible passenger
  const nextPassenger = getNextEligiblePassenger(
    passengers,
    currentPassengerId,
    selectedSeats,
    currentFlightId
  );

  return {
    shouldAdvance: !!nextPassenger,
    nextPassenger
  };
}

/**
 * Gets passengers without assigned seats on current flight
 */
export function getPassengersWithoutSeats(
  passengers: Passenger[],
  selectedSeats: Record<string, any>,
  currentFlightId: string
): Passenger[] {
  const eligiblePassengers = passengers.filter(p => 
    (p.type || p.passengerTypeCode) !== "INF"
  );

  return eligiblePassengers.filter(passenger => {
    const hasSeatedOnThisFlight = selectedSeats[passenger.id]?.[currentFlightId];
    return !hasSeatedOnThisFlight;
  });
}

/**
 * Creates enhanced seat highlighting function that tracks suggested seats state
 */
export function createAdvancedHighlightSuggestedSeats(
  availableFlightLegs: any[],
  activeSegmentIndex: number,
  activeBoundIndex: number,
  seat: any[],
  passengers: any[],
  exitRowsX: number[],
  setSuggestedSeats: (seats: string[]) => void,
  onSuggestedSeatsChange?: (seats: string[]) => void
) {
  return (seatId: string) => {
    const currentFlightLeg = availableFlightLegs[activeSegmentIndex];
    const currentFlightId = currentFlightLeg?.flightId || `flight${activeBoundIndex + 1}-${activeSegmentIndex}`;
    
    const selectedSeatData = seat?.find((s: any) => s.seatNumber === seatId);
    
    if (selectedSeatData) {
      // Import and use existing suggestion logic
      const { findAdjacentSeats } = require('./seatSuggestionUtils');
      const suggestions = findAdjacentSeats(selectedSeatData, currentFlightId, seat, passengers, exitRowsX);
      
      setSuggestedSeats(suggestions);
      
      // Notify about suggested seats change if callback provided
      if (onSuggestedSeatsChange) {
        onSuggestedSeatsChange(suggestions);
      }
    }
  };
}