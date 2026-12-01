import type { seat as SeatType } from "../lib/types";
export function findSeatByCoordinates(
  seat: any[],
  x: number,
  y: number
): any | undefined {
  return seat?.find((s: any) => s.coordinates.x === x && s.coordinates.y === y);
}
export function findFacilityByCoordinates(
  facilities: any[],
  x: number,
  y: number
): any | undefined {
  return facilities?.find((f: any) => f.coordinates?.x === x && f.coordinates?.y === y);
}
export function isExitRowPosition(x: number, exitRowsX: number[]): boolean {
  return exitRowsX.includes(x);
}
export function isWingAreaRow(
  x: number,
  startwings?: number,
  endwings?: number
): boolean {
  if (!startwings || !endwings) return false;
  return x >= startwings && x <= endwings;
}

export function getCurrencySymbol(code: string): string {
  try {
    return new Intl.NumberFormat('en', { style: 'currency', currency: code })
      .formatToParts(0)
      .find(part => part.type === 'currency')?.value || code;
  } catch {
    return code;
  }
}
export function getFacilityIcon(code: string): string {
  const codes = code?.toUpperCase();
  if (codes === 'GN') return 'fastfood';
  if (codes === 'LA') return 'toilet';
  return "star";
}
export function getPassengerInitials(passenger: any): string {
  if (!passenger) return '';
  
  const firstName = passenger.firstName || passenger.first_name || '';
  const lastName = passenger.lastName || passenger.last_name || '';
  
  const firstInitial = firstName.charAt(0).toUpperCase();
  const lastInitial = lastName.charAt(0).toUpperCase();
  
  return firstInitial + lastInitial;
}
export function transformSeatData(seat: any[]): any[] {
  return seat?.map((apiSeat: any) => {
    const seatNumber = apiSeat.seatNumber;
    const rowMatch = seatNumber.match(/\d+/);
    const columnMatch = seatNumber.match(/[A-Z]+/);

    return {
      id: seatNumber,
      row: rowMatch ? parseInt(rowMatch[0], 10) : 1,
      column: columnMatch ? columnMatch[0] : 'A',
      x: apiSeat.coordinates.x,
      y: apiSeat.coordinates.y,
      seatNumber,
      travelers: apiSeat.travelers,
      coordinates: apiSeat.coordinates
    };
  }) || [];
}
export function getColumnLabelForPosition(
  x: number,
  y: number,
  seatData: any[],
  facilities: any[]
): string {
  const seatAtExactPosition = seatData.find((s: any) => s.x === x && s.y === y);
  if (seatAtExactPosition) {
    return seatAtExactPosition.column;
  }
  const facilityAtPosition = facilities?.find((f: any) => f.coordinates?.x === x && f.coordinates?.y === y);
  if (facilityAtPosition) {
    const seatsInSameRow = seatData.filter((s: any) => s.x === x);
    if (seatsInSameRow.length > 0) {
      const closestSeat = seatsInSameRow.sort((a: any, b: any) => {
        return Math.abs(a.y - y) - Math.abs(b.y - y);
      })[0];
      
      const yDiff = y - closestSeat.y;
      const columnCode = closestSeat.column.charCodeAt(0) + yDiff;
      return String.fromCharCode(Math.max(65, Math.min(90, columnCode)));
    }
  }
    return '';
}

/**
 * Extracts seat price from traveler data
 * @param traveler - Traveler object containing price information
 * @returns Price as number
 */
export function getSeatPrice(traveler: any): number {
  let seatPrice = 0;
  if (traveler?.prices) {
    if (Array.isArray(traveler.prices) && traveler.prices.length > 0) {
      seatPrice = traveler.prices[0].total || traveler.prices[0].base || 0;
    } else if (typeof traveler.prices === 'object') {
      seatPrice = traveler.prices.total || traveler.prices.base || 0;
    }
  }
  return seatPrice;
}

/**
 * Handles seat selection logic with validation and store updates
 * @param seatId - ID of the seat being clicked
 * @param seat - Array of all seats
 * @param passengers - Array of passengers
 * @param selectedPassenger - Currently selected passenger ID
 * @param availableFlightLegs - Available flight legs
 * @param activeSegmentIndex - Current active segment index
 * @param activeBoundIndex - Current active bound index
 * @param exitRowsX - Array of exit row X coordinates
 * @param seatMapSelectedSeats - Current seat selections from store
 * @param onSeatClick - Callback function
 * @param clearSuggestedSeats - Function to clear seat suggestions
 * @param highlightSuggestedSeats - Function to highlight seat suggestions
 * @param getDesignSystemSeatType - Function to get seat type
 * @param isExitRowPosition - Function to check if position is exit row
 * @param useSeatMapStore - Seat map store hook
 * @param setSelectedPassenger - Function to set active passenger (for auto-advancement)
 * @param suggestedSeats - Current highlighted/suggested seats array
 */
export function handleSeatClick({
  seatId,
  seat,
  passengers,
  selectedPassenger,
  availableFlightLegs,
  activeSegmentIndex,
  activeBoundIndex,
  exitRowsX,
  seatMapSelectedSeats,
  onSeatClick,
  clearSuggestedSeats,
  highlightSuggestedSeats,
  getDesignSystemSeatType,
  isExitRowPosition,
  useSeatMapStore,
  setSelectedPassenger,
  suggestedSeats = []
}: {
  seatId: string;
  seat: any[];
  passengers: any[];
  selectedPassenger?: string;
  availableFlightLegs: any[];
  activeSegmentIndex: number;
  activeBoundIndex: number;
  exitRowsX: number[];
  seatMapSelectedSeats: any;
  onSeatClick?: (seatId: string) => void;
  clearSuggestedSeats: () => void;
  highlightSuggestedSeats: (seatId: string) => void;
  getDesignSystemSeatType: (seatInfo: any, seatId: string, exitRowsX?: number[]) => string;
  isExitRowPosition: (x: number, exitRowsX: number[]) => boolean;
  useSeatMapStore: any;
  setSelectedPassenger?: (passengerId: string) => void;
  suggestedSeats?: string[];
}) {
  const seatInfo = seat?.find((s: any) => s.seatNumber === seatId);
  if (!seatInfo) return;

  const traveler = seatInfo.travelers?.[0];
  const status = traveler?.seatAvailabilityStatus || 'available';

  // Check if seat is available
  if (status.toUpperCase() === 'OCCUPIED') return;

  // For blocked seats, check if it's an exit row that should be available for adults
  if (status.toUpperCase() === 'BLOCKED') {
    // const isExitRow = isExitRowPosition(seatInfo.coordinates.x, exitRowsX);
    const isExitRow = traveler?.seatCharacteristicsCodes.includes('E');
    if (!isExitRow || !passengers.some(p => (p.type || p.passengerTypeCode) === "ADT")) {
      return;
    }
  }

  // Get current flight ID
  const currentFlightLeg = availableFlightLegs[activeSegmentIndex];
  const currentFlightId = currentFlightLeg?.flightId || `flight${activeBoundIndex + 1}-${activeSegmentIndex}`;
  
  // Check if clicked seat is highlighted and handle passenger advancement
  const isHighlightedSeat = suggestedSeats.includes(seatId);
  
  // Get store methods and state
  const { getSelectedSeatsByFlight, confirmedSeats, updateSelectedSeats, setUpdateSelectedSeat, removeUpdateSelectedSeat, removeSelectedSeat, setSelectedSeat, setSelectedSeat: setSeatMapSelectedSeat, removeSelectedSeat: removeSeatMapSelectedSeat } = useSeatMapStore.getState();

  // Check if passenger has confirmed seats
  if (selectedPassenger && confirmedSeats && confirmedSeats[selectedPassenger]) {
    const passengerConfirmedSeats = confirmedSeats[selectedPassenger];
    const hasConfirmedSeatOnThisFlight = passengerConfirmedSeats[currentFlightId];
    
    if (hasConfirmedSeatOnThisFlight) {
      // Passenger has confirmed seat, store new selection in separate updateSelectedSeats store
      const seatPrice = getSeatPrice(traveler);
      const departureCode = currentFlightLeg?.origin;
      const arrivalCode = currentFlightLeg?.destination;
      const seatVariant = getDesignSystemSeatType(seatInfo, seatId, exitRowsX);
      const travelers = seatInfo.travelers || [];

      // Remove any existing update selected seat for this passenger on this flight
      removeSelectedSeat(selectedPassenger, currentFlightId);
     
      // Store in separate updateSelectedSeats store
      setUpdateSelectedSeat(selectedPassenger, seatId, seatPrice, currentFlightId, departureCode, arrivalCode, seatVariant, travelers);
      setSelectedSeat(selectedPassenger, seatId, seatPrice, currentFlightId, departureCode, arrivalCode, seatVariant, travelers);
      console.log("updated seats ------", updateSelectedSeats);
      if (onSeatClick) onSeatClick(seatId);
      return;
    }
  }

  // Get eligible passengers
  const eligiblePassengers = passengers.filter(p => p.type !== "INF");
  const currentFlightSeats = getSelectedSeatsByFlight(currentFlightId);
  
  // Check if seat is already selected for deselection
  let passengerWithThisSeat = null;
  for (const [passengerId, seatData] of Object.entries(currentFlightSeats)) {
    if ((seatData as any).seatNumber === seatId) {
      const eligiblePassenger = eligiblePassengers.find(p => p.id === passengerId && p.type !== "INF");
      if (eligiblePassenger) {
        passengerWithThisSeat = passengerId;
        break;
      }
    }
  }

  // If seat is selected, deselect it
  if (passengerWithThisSeat) {
    removeSeatMapSelectedSeat(passengerWithThisSeat, currentFlightId);
    clearSuggestedSeats();
    if (onSeatClick) onSeatClick(seatId);
    return;
  }

  // Selection logic
  const seatPrice = getSeatPrice(traveler);
  
  const departureCode = currentFlightLeg?.origin;
  const arrivalCode = currentFlightLeg?.destination;
  // const isExitRow = isExitRowPosition(seatInfo.coordinates.x, exitRowsX);
  const isExitRow = traveler?.seatCharacteristicsCodes.includes('E');

  // Handle highlighted seat clicks with passenger advancement FIRST
  if (isHighlightedSeat && eligiblePassengers.length > 1 && setSelectedPassenger) {
    console.log('🟡 Highlighted seat clicked:', seatId, 'Auto-advancing passenger...');
    
    // Import passenger advancement utilities
    const { getNextEligiblePassenger } = require('./passengerAdvancementUtils');
    
    // Find next eligible passenger for seat assignment
    const nextPassengerForSeat = getNextEligiblePassenger(
      passengers,
      selectedPassenger || '',
      seatMapSelectedSeats,
      currentFlightId
    );
    
    if (nextPassengerForSeat) {
      console.log('🎯 Assigning seat to next passenger:', nextPassengerForSeat.id);
      console.log("selectedseat list ",seatMapSelectedSeats)
      
      // Check exit row restrictions for the next passenger
      if (isExitRow) {
        const passengerType = nextPassengerForSeat.type || nextPassengerForSeat.passengerTypeCode;
        if (passengerType !== "ADT") {
          // alert("Exit row seats are only available for adult passengers.");
          return;
        }
      }

      // Remove any existing seat for this next passenger on this flight  
      const existingSeats = seatMapSelectedSeats[nextPassengerForSeat.id] || {};
      if (existingSeats[currentFlightId]) {
        removeSeatMapSelectedSeat(nextPassengerForSeat.id, currentFlightId);
      }

      // Assign seat to the next passenger
      const seatVariant = getDesignSystemSeatType(seatInfo, seatId, exitRowsX);
      const travelers = seatInfo.travelers || [];
      setSeatMapSelectedSeat(nextPassengerForSeat.id, seatId, seatPrice, currentFlightId, departureCode, arrivalCode, seatVariant, travelers);
      
      // Create updated seats state for next passenger calculation
      const updatedSeats = { ...seatMapSelectedSeats };
      if (!updatedSeats[nextPassengerForSeat.id]) {
        updatedSeats[nextPassengerForSeat.id] = {};
      }
      updatedSeats[nextPassengerForSeat.id][currentFlightId] = {
        seatNumber: seatId,
        price: seatPrice,
        flightId: currentFlightId
      };
      
      // Now find the passenger after this one to advance the active tab to (using updated state)
      const passengerAfterNext = getNextEligiblePassenger(
        passengers,
        nextPassengerForSeat.id,
        updatedSeats, // Use updated state
        currentFlightId
      );
      
      if (passengerAfterNext) {
        console.log('🎯 Auto-advancing active tab to passenger:', passengerAfterNext.id);
        setSelectedPassenger(passengerAfterNext.id);
      } else {
        console.log('✅ All passengers have seats assigned');
        // Keep the current passenger as active since all are assigned
      }
      
      // Clear current suggestions since we're switching passengers  
      clearSuggestedSeats();
      
      // Call original callback
      if (onSeatClick) onSeatClick(seatId);
      console.log("selected seatsss-------", seatMapSelectedSeats);
      return; // Exit early - seat assignment complete
    } else {
      console.log('⚠️ No next passenger found for highlighted seat');
      clearSuggestedSeats();
      return;
    }
  }

  // Regular seat selection logic (for non-highlighted seats)
  if (eligiblePassengers.length > 1) {
    // Multi-passenger logic
    if (!selectedPassenger) {
      // alert("Please select a passenger first to assign this seat.");
      return;
    }

    const selectedPassengerExists = eligiblePassengers.find(p => p.id === selectedPassenger);
    if (!selectedPassengerExists) return;

    // Check exit row restrictions
    if (isExitRow) {
      const passengerType = selectedPassengerExists.type || selectedPassengerExists.passengerTypeCode;
      if (passengerType !== "ADT") {
        // alert("Exit row seats are only available for adult passengers.");
        return;
      }
    }

    // Remove existing seat for this passenger on this flight
    const existingSeats = seatMapSelectedSeats[selectedPassenger] || {};
    if (existingSeats[currentFlightId]) {
      removeSeatMapSelectedSeat(selectedPassenger, currentFlightId);
    }

    const seatVariant = getDesignSystemSeatType(seatInfo, seatId, exitRowsX);
    const travelers = seatInfo.travelers || [];
    setSeatMapSelectedSeat(selectedPassenger, seatId, seatPrice, currentFlightId, departureCode, arrivalCode, seatVariant, travelers);
    
  } else if (eligiblePassengers.length === 1) {
    // Single passenger logic
    const passengerData = eligiblePassengers[0];
    
    if (isExitRow) {
      const passengerType = passengerData.type || passengerData.passengerTypeCode;
      if (passengerType !== "ADT") {
        // alert("Exit row seats are only available for adult passengers.");
        return;
      }
    }
    
    const existingSeats = seatMapSelectedSeats[passengerData.id] || {};
    if (existingSeats[currentFlightId]) {
      removeSeatMapSelectedSeat(passengerData.id, currentFlightId);
    }

    const seatVariant = getDesignSystemSeatType(seatInfo, seatId, exitRowsX);
    const travelers = seatInfo.travelers || [];
    setSeatMapSelectedSeat(passengerData.id, seatId, seatPrice, currentFlightId, departureCode, arrivalCode, seatVariant, travelers);
  }

  // Call original callback
  if (onSeatClick) onSeatClick(seatId);
  console.log("selected seatsss-------", seatMapSelectedSeats);
  
  // Highlight suggestions for multi-passenger scenarios (only for non-highlighted seat clicks)
  if (eligiblePassengers.length > 1 && !isHighlightedSeat) {
    console.log('🔵 Regular seat clicked:', seatId, '- highlighting suggestions');
    setTimeout(() => highlightSuggestedSeats(seatId), 50);
  } else {
    console.log('🔹 Single passenger or highlighted seat - no suggestions needed');
  }
}