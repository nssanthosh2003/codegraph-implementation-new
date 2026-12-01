import { useSeatMapStore } from "../store/seatmapsStore";
import { isExitRowPosition } from "./seatUtils";

// Global state to track currently highlighted seats
let currentSuggestedSeats: string[] = [];

/**
 * Gets the current suggested/highlighted seats
 */
export function getCurrentSuggestedSeats(): string[] {
  return [...currentSuggestedSeats];
}

/**
 * Checks if a seat is currently highlighted/suggested
 */
export function isSeatCurrentlyHighlighted(seatId: string): boolean {
  return currentSuggestedSeats.includes(seatId);
}
export function findAdjacentSeats(
  selectedSeat: any,
  currentFlightId: string,
  seat: any[],
  passengers: any[],
  exitRowsX: number[]
): string[] {
  if (!selectedSeat || !seat) return [];
  
  const selectedX = selectedSeat.coordinates.x;
  const selectedY = selectedSeat.coordinates.y;
  const eligiblePassengers = passengers.filter(p => p.type !== "INF");
  const currentFlightSeats = useSeatMapStore.getState().getSelectedSeatsByFlight(currentFlightId);
  
  const passengersWithSeats = Object.keys(currentFlightSeats).filter(passengerId => 
    eligiblePassengers.some(p => p.id === passengerId)
  ).length;
  const remainingPassengers = eligiblePassengers.length - passengersWithSeats;
  
  if (remainingPassengers <= 0) return [];
  
  const suggestions: string[] = [];
  
  const sameRowSeats = seat.filter((s: any) => s.coordinates.x === selectedX);
  
  sameRowSeats.sort((a: any, b: any) => a.coordinates.y - b.coordinates.y);
  
  const selectedSeatIndex = sameRowSeats.findIndex((s: any) => 
    s.coordinates.y === selectedY
  );
  
  if (selectedSeatIndex === -1) return [];
  
  const isSeatAvailable = (seatToCheck: any) => {
    const traveler = seatToCheck.travelers?.[0];
    const status = traveler?.seatAvailabilityStatus?.toUpperCase();
    
    let isBlocked = false;
    if (status === 'OCCUPIED') {
      isBlocked = true;
    } else if (status === 'BLOCKED') {
      const isExitRow = isExitRowPosition(seatToCheck.coordinates.x, exitRowsX);
      const hasAdults = passengers.some(p => (p.type || p.passengerTypeCode) === "ADT");
      
      if (isExitRow && hasAdults) {
        isBlocked = false;
      } else {
        isBlocked = true;
      }
    }
    
    const isAlreadySelected = Object.values(currentFlightSeats).some(
      (seatData) => seatData.seatNumber === seatToCheck.seatNumber
    );
    return !isBlocked && !isAlreadySelected;
  };
  
  const hasGapBetween = (y1: number, y2: number) => {
    const minY = Math.min(y1, y2);
    const maxY = Math.max(y1, y2);
    for (let y = minY + 1; y < maxY; y++) {
      if (!seat.some((s: any) => s.coordinates.x === selectedX && s.coordinates.y === y)) {
        return true;
      }
    }
    return false;
  };
  
  let leftIndex = selectedSeatIndex - 1;
  let rightIndex = selectedSeatIndex + 1;
  
  while ((leftIndex >= 0 || rightIndex < sameRowSeats.length) && suggestions.length < remainingPassengers) {
    if (rightIndex < sameRowSeats.length) {
      const rightSeat = sameRowSeats[rightIndex];
      if (!hasGapBetween(selectedY, rightSeat.coordinates.y) && isSeatAvailable(rightSeat)) {
        suggestions.push(rightSeat.seatNumber);
        if (suggestions.length >= remainingPassengers) break;
      } else if (hasGapBetween(selectedY, rightSeat.coordinates.y)) {
        rightIndex = sameRowSeats.length;
      }
      rightIndex++;
    }
    
    if (leftIndex >= 0 && suggestions.length < remainingPassengers) {
      const leftSeat = sameRowSeats[leftIndex];
      if (!hasGapBetween(selectedY, leftSeat.coordinates.y) && isSeatAvailable(leftSeat)) {
        suggestions.push(leftSeat.seatNumber);
        if (suggestions.length >= remainingPassengers) break;
      } else if (hasGapBetween(selectedY, leftSeat.coordinates.y)) {
        leftIndex = -1;
      }
      leftIndex--;
    }
  }
  
  return suggestions;
}
export function createHighlightSuggestedSeats(
  availableFlightLegs: any[],
  activeSegmentIndex: number,
  activeBoundIndex: number,
  seat: any[],
  passengers: any[],
  exitRowsX: number[],
  setSuggestedSeats: (seats: string[]) => void
) {
  return (seatId: string) => {
    console.log('🔆 Highlighting suggestions for seat:', seatId);
    const currentFlightLeg = availableFlightLegs[activeSegmentIndex];
    const currentFlightId = currentFlightLeg?.flightId || `flight${activeBoundIndex + 1}-${activeSegmentIndex}`;
    const selectedSeatData = seat?.find((s: any) => s.seatNumber === seatId);
    
    if (selectedSeatData) {
      const suggestions = findAdjacentSeats(selectedSeatData, currentFlightId, seat, passengers, exitRowsX);
      
      console.log('🔆 Found suggestions:', suggestions);
      
      // Update global suggested seats state
      currentSuggestedSeats = [...suggestions];
      
      setSuggestedSeats(suggestions);
    } else {
      console.log('⚠️ Seat data not found for highlighting:', seatId);
    }
  };
}

export function createClearSuggestedSeats(setSuggestedSeats: (seats: string[]) => void) {
  return () => {
    // Clear global suggested seats state
    currentSuggestedSeats = [];
    setSuggestedSeats([]);
  };
}