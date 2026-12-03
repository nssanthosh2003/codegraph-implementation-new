import { useSeatMapStore } from "../store/seatmapsStore";
import { getDesignSystemSeatType } from "./seatTypeUtils";
import { isExitRowPosition } from "./seatUtils";
export function getPassengerForSeat(
  seatId: string,
  currentFlightId: string,
  passengers: any[]
): any | null {
  const currentFlightSeats = useSeatMapStore.getState().getSelectedSeatsByFlight(currentFlightId);
  const eligiblePassengers = passengers.filter(p => p.type !== "INF");
  
  for (const [passengerId, seatData] of Object.entries(currentFlightSeats)) {
    if (seatData.seatNumber === seatId) {
      return eligiblePassengers.find(p => p.id === passengerId);
    }
  }
  return null;
}
export function isSeatTrulyBlocked(
  seat: any,
  selectedPassenger: string | null,
  passengers: any[],
  exitRowsX: number[]
): boolean {
  const traveler = seat.travelers?.[0];
  // console.log("checked selected passenger ",selectedPassenger)
  // console.log("selected traverl",traveler)
  const status = traveler?.seatAvailabilityStatus?.toUpperCase() || 'AVAILABLE';
  
  if (status === 'OCCUPIED') return true;
  
  if (status === 'BLOCKED') {
    const isExitRow = isExitRowPosition(seat.coordinates.x, exitRowsX);
    const currentSelectedPassenger = selectedPassenger ? 
      passengers.find(p => p.id === selectedPassenger) : null;
    if (isExitRow && currentSelectedPassenger) {
      const passengerType = currentSelectedPassenger.type || currentSelectedPassenger.passengerTypeCode;
      const isAdultPassenger = passengerType === "ADT";
      return !isAdultPassenger;
    }
    return true;
  }
  const isExitRow = isExitRowPosition(seat.coordinates.x, exitRowsX);
  if (isExitRow && selectedPassenger) {
    const currentSelectedPassenger = passengers.find(p => p.id === selectedPassenger);
    if (currentSelectedPassenger) {
      const passengerType = currentSelectedPassenger.type || currentSelectedPassenger.passengerTypeCode;
      return passengerType !== "ADT";
    }
  }
  return false;
}
export function handleSeatSelection(params: {
  seatId: string;
  seat: any;
  selectedPassenger: string | null;
  passengers: any[];
  availableFlightLegs: any[];
  activeBoundIndex: number;
  activeSegmentIndex: number;
  exitRowsX: number[];
  onSeatClick?: (seatId: string) => void;
  clearSuggestedSeats: () => void;
  highlightSuggestedSeats: (seatId: string) => void;
}) {
  const {
    seatId,
    seat: seatInfo,
    selectedPassenger,
    passengers,
    availableFlightLegs,
    activeBoundIndex,
    activeSegmentIndex,
    exitRowsX,
    onSeatClick,
    clearSuggestedSeats,
    highlightSuggestedSeats
  } = params;

  if (!seatInfo) {
    return;
  }
  const traveler = seatInfo.travelers?.[0];
  
  const status = traveler?.seatAvailabilityStatus || 'available';
  const canPassengerSitInExitRow = (passenger: any) => {
  const passengerType = passenger.type || passenger.passengerTypeCode;
    return passengerType === "ADT";
  };
  const isExitRow = isExitRowPosition(seatInfo.coordinates.x, exitRowsX);
  if (status.toUpperCase() === 'OCCUPIED') {
    return;
  }
  if (status.toUpperCase() === 'BLOCKED') {
    if (!isExitRow || !passengers.some(p => (p.type || p.passengerTypeCode) === "ADT")) {
      return;
    }
  }
  const currentFlightLeg = availableFlightLegs[activeSegmentIndex];
  const currentFlightId = currentFlightLeg?.flightId || `flight${activeBoundIndex + 1}-${activeSegmentIndex}`;
  const eligiblePassengers = passengers.filter(p => p.type !== "INF");
  const currentFlightSeats = useSeatMapStore.getState().getSelectedSeatsByFlight(currentFlightId);
  let passengerWithThisSeat = null;
  for (const [passengerId, seatData] of Object.entries(currentFlightSeats)) {
    if (seatData.seatNumber === seatId) {
      const eligiblePassenger = eligiblePassengers.find(p => p.id === passengerId);
      if (eligiblePassenger) {
        passengerWithThisSeat = passengerId;
        break;
      }
    }
  }
  const { removeSeatMapSelectedSeat, setSeatMapSelectedSeat, seatMapSelectedSeats } = useSeatMapStore.getState();
  if (passengerWithThisSeat) {
    removeSeatMapSelectedSeat(passengerWithThisSeat, currentFlightId);
    clearSuggestedSeats();
    if (onSeatClick) {
      onSeatClick(seatId);
    }
    return;
  }
  let seatPrice = 0;
  if (traveler?.prices) {
    if (Array.isArray(traveler.prices) && traveler.prices.length > 0) {
      seatPrice = traveler.prices[0].total || traveler.prices[0].base || 0;
    } else if (typeof traveler.prices === 'object') {
      seatPrice = traveler.prices.total || traveler.prices.base || 0;
    }
  }
    if (seatPrice === 0) {
    seatPrice = 0.00;
  }

  const departureCode = currentFlightLeg?.origin;
  const arrivalCode = currentFlightLeg?.destination;

  if (eligiblePassengers.length > 1) {
    let targetPassenger = null;
    
    if (selectedPassenger) {
      const selectedPassengerExists = eligiblePassengers.find(p => p.id === selectedPassenger);
      if (selectedPassengerExists && (!isExitRow || canPassengerSitInExitRow(selectedPassengerExists))) {
        targetPassenger = selectedPassenger;
        
        const existingSeats = seatMapSelectedSeats[targetPassenger] || {};
        if (existingSeats[currentFlightId]) {
          removeSeatMapSelectedSeat(targetPassenger, currentFlightId);
        }
      } else if (isExitRow && selectedPassengerExists && !canPassengerSitInExitRow(selectedPassengerExists)) {
        // alert("Exit row seats are only available for adult passengers.");
        return;
      }
    }
    
    if (!targetPassenger) {
      // alert("Please select a passenger first to assign this seat.");
      return;
    }
    
    if (targetPassenger) {
      const seatVariant = getDesignSystemSeatType(seatInfo, seatId, selectedPassenger, passengers, exitRowsX);

      setSeatMapSelectedSeat(targetPassenger, seatId, seatPrice, currentFlightId, departureCode, arrivalCode, seatVariant);
      
    }
  } else if (eligiblePassengers.length === 1) {
    const passengerData = eligiblePassengers[0];
    
    if (isExitRow && !canPassengerSitInExitRow(passengerData)) {
      // alert("Exit row seats are only available for adult passengers.");
      return;
    }
    
    const existingSeats = seatMapSelectedSeats[passengerData.id] || {};
    
    if (existingSeats[currentFlightId]) {
      removeSeatMapSelectedSeat(passengerData.id, currentFlightId);
    }
    const seatVariant = getDesignSystemSeatType(seatInfo, seatId, selectedPassenger, passengers, exitRowsX);
    console.log("Single passenger seat assignment - seatVariant:", seatVariant);
    setSeatMapSelectedSeat(passengerData.id, seatId, seatPrice, currentFlightId, departureCode, arrivalCode, seatVariant);
    console.log("Single passenger seat assigned----------:", seatMapSelectedSeats);
  }

  if (onSeatClick) {
    onSeatClick(seatId);
  }
  
  const eligiblePassengersForSuggestion = passengers.filter(p => p.type !== "INF");
  if (eligiblePassengersForSuggestion.length > 1) {
    setTimeout(() => {
      highlightSuggestedSeats(seatId);
    }, 50);
  }
}