import { getNextPax } from '@/modules/prime-booking/components/order-confirmation/components/seats/utils/seatsuggestions'
import { Flight, Passenger, SelectedSeat, Seat, Traveler } from "@/modules/prime-booking/components/order-confirmation/components/seats/models/postseat.type"
import { useManageOrderStore } from "../store/manageOrderStore";


export function checkSeatAvailabilityForPassenger(seatId: string, flightId: string, currentPassengerId: string): { available: boolean; occupiedBy?: string } {
    const { getSelectedSeatsByFlight } = useManageOrderStore.getState();
    const allFlightSeats = getSelectedSeatsByFlight(flightId);
    for (const [passengerId, seatData] of Object.entries(allFlightSeats)) {
        if (passengerId !== currentPassengerId && seatData.seatNumber === seatId) {
            return { available: false, occupiedBy: passengerId };
        }
    }
    return { available: true };
}

export function handleSeatClick(seats:Seat[],seatId:string,currentFlight:Flight,selectedpassenger:string,passenger:Passenger[],suggestionSeat:string[]): boolean {
    const {setSelectedSeat,removeSelectedSeat,getSelectedSeatByPassenger} = useManageOrderStore.getState();
    const selectSeatInfo = seats?.find((s:any)=>s.seatNumber === seatId);
    const flightID = currentFlight.flightId;
    const isClickedSeatSuggested = suggestionSeat.includes(seatId);
    
    let targetPassengerId = selectedpassenger; 
    if (isClickedSeatSuggested && passenger.length > 1) {
        const nextPax = getNextPax(passenger, flightID);
        if (nextPax) {
            targetPassengerId = nextPax.passengerId;
        }
    }
    
    const traveler: Traveler = selectSeatInfo?.travelers?.find((t: Traveler) => t.id === targetPassengerId);
    if (!traveler) {
        return false;
    }
    console.log("=====================",selectSeatInfo);
    const passengerseat = getSelectedSeatByPassenger(traveler.id, flightID);
    let isCurrentSeatSelected = false;
    if (passengerseat?.seatData?.[0]?.seatnumber === seatId) {
        isCurrentSeatSelected = true;
    }
    
    if (isCurrentSeatSelected) {
        removeSelectedSeat(traveler.id, flightID);
        return false; 
    }
    const selectedData: SelectedSeat = {
        selectedPassenger: traveler.id,
        SelectionDetails: [{
            FlightId: flightID,
            operationAirline: currentFlight.operationAirlineName,
            seatData: [{
                id: "",
                seatnumber: seatId,
                traveler: [{
                    id: traveler.id,
                    seatAvailabilityStatus: traveler.seatAvailabilityStatus,
                    seatCharacteristicsCodes: traveler.seatCharacteristicsCodes,
                    prices: traveler.prices,
                    associatedOfferItem: traveler.associatedOfferItem,
                }],
            }],
            flightDetails: currentFlight
        }]
    } 

    console.log("=====================",selectedData);
    setSelectedSeat(selectedData);
    const remainingPassengers = passenger.filter(passenger => {
        const hasSeat = getSelectedSeatByPassenger(passenger.passengerId, flightID);
        return !hasSeat;
    });
    if (remainingPassengers.length > 0) {
        return true; 
    } else {
        return true; 
    }
} 

export function getPassengerInitials(passengerID: string,passengers:Passenger[]): string {
  const passenger = passengers.find((passenger)=>passenger.passengerId === passengerID)
  const firstInitial = passenger?.firstName.charAt(0).toUpperCase();
  const lastInitial = passenger?.lastName.charAt(0).toUpperCase();
  return firstInitial+lastInitial;
}

export function getSeatText(
  selectedpassenger: string,
  passenger:Passenger[],
  shouldShowCurrency: boolean,
  currencySymbol: string): string {
  if (selectedpassenger) {
    const initials = getPassengerInitials(selectedpassenger,passenger);
    return initials;
  }
  if (shouldShowCurrency) {
    return currencySymbol;
  }
  return selectedpassenger;
}