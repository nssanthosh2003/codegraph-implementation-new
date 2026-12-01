import { isExitRowPosition } from "./seatUtils";
export function getWingAreaRowStyle(
  x: number,
  startwings?: number,
  endwings?: number,
  baseRowClass: string = 'seatRowVertical',
  wingClasses: {
    wingAreaRow: string;
    wingAreaRowFirst: string;
    wingAreaRowLast: string;
    wingAreaRowFirstAndLast: string;
  } = {
    wingAreaRow: 'wingAreaRow',
    wingAreaRowFirst: 'wingAreaRowFirst',
    wingAreaRowLast: 'wingAreaRowLast',
    wingAreaRowFirstAndLast: 'wingAreaRowFirstAndLast'
  }
): string {
  if (!startwings || !endwings) return baseRowClass;
  
  const isWingArea = x >= startwings && x <= endwings;
  if (!isWingArea) return baseRowClass;
  
  const isFirst = x === startwings;
  const isLast = x === endwings;
  
  if (startwings === endwings) {
    return `${baseRowClass} ${wingClasses.wingAreaRowFirstAndLast}`;
  } else if (isFirst) {
    return `${baseRowClass} ${wingClasses.wingAreaRowFirst}`;
  } else if (isLast) {
    return `${baseRowClass} ${wingClasses.wingAreaRowLast}`;
  } else {
    return `${baseRowClass} ${wingClasses.wingAreaRow}`;
  }
}
export function getDesignSystemSeatType(
  seat: any,
  seatId: string,
  selectedPassenger:string,
  exitRowsX?: number[]
): string {
  // Try to find traveler by selectedPassenger ID, fallback to first traveler if not found
  let traveler = seat.travelers?.find(t => t.id === selectedPassenger);
  
  // Fallback: If selectedPassenger doesn't match (e.g., after flight replacement), use first available traveler
  if (!traveler && seat.travelers?.length > 0) {
    traveler = seat.travelers[0];
    console.log(`[SeatTypeMapping] No traveler found for selectedPassenger "${selectedPassenger}" in seat ${seatId}, using first traveler:`, traveler.id);
  }
  
  const availabilityStatus = traveler?.seatAvailabilityStatus;
  const characteristics = traveler?.seatCharacteristicsCodes || [];
  
  const isSeatInExitRow = () => {
    return exitRowsX ? isExitRowPosition(seat.coordinates.x, exitRowsX) : false;
  };
  switch (availabilityStatus?.toUpperCase()) {
    case 'AVAILABLE':
      if (characteristics.includes('L')) return "extraLegRoom";
      if (characteristics.includes('H')) return "accessible";
      if (characteristics.includes('B')) return "bassinet";
      if (characteristics.includes('CH')) return "paid";
      return "free";
    case 'BLOCKED':
      return "notAvailable";
    case 'OCCUPIED':
      return "notAvailable";
    default:
      return "free";
  }
}

export function shouldShowCurrencySymbol(
  seat: any,
  seatId: string,
  selectedPassengerForSeat: any,
  selectedpassenger:string,
  exitRowsX?: number[]
): boolean {
  const seatType = getDesignSystemSeatType(seat, seatId, selectedpassenger, exitRowsX);
  return seatType === "paid" && !selectedPassengerForSeat;
}
export function getSeatText(
  seat: any,
  seatId: string,
  selectedPassengerForSeat: any,
  shouldShowCurrency: boolean,
  currencySymbol: string,
  getPassengerInitials: (passenger: any) => string
): string {
  if (selectedPassengerForSeat) {
    const initials = getPassengerInitials(selectedPassengerForSeat);
    return initials;
  }
  if (shouldShowCurrency) {
    return currencySymbol;
  }
  return seatId;
}