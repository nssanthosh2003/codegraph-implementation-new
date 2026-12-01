import { UseSeatMappingStore } from "@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/SeatmappingStore";
import { Seat,SelectedSeat } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/types/seatMapping.types';
import { checkPassengerHasConfirmedSeat } from "@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/checkConfirmedSeatUtils";
import { autoAssignAdjacentSeats } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/seatSuggesstion'
import {Passengers} from "../types/passenger.types"
import { Flightsegments } from "../types/segmentTab.types";
export function checkSeatAvailabilityForPassenger(seatId: string, flightId: string, currentPassengerId: string): { available: boolean; occupiedBy?: string } {
    const { getSelectedSeatsByFlight } = UseSeatMappingStore.getState();
    const allFlightSeats = getSelectedSeatsByFlight(flightId);
    for (const [passengerId, seatData] of Object.entries(allFlightSeats)) {
        if (passengerId !== currentPassengerId && seatData.seatNumber === seatId) {
            return { available: false, occupiedBy: passengerId };
        }
    }
    return { available: true };
}

export function handleSeatClick(seats:Seat[],seatId:string,currentFlight:Flightsegments,selectedpassenger:string,passenger:Passengers[]): boolean {
    const { removeSelectedSeat,setSelectedSeat,setUpdatedSelectedSeat,getSelectedSeatByPassenger,getSelectedSeatsByFlight,addAutoAssignOptOut,removeAutoAssignOptOut} = UseSeatMappingStore.getState();
    const selectSeatInfo = seats?.find((s:any)=>s.seatNumber === seatId);
    const flightID = currentFlight.flightId;

    const traveler = selectSeatInfo.travelers?.find((t:any) => t.id === selectedpassenger);
    if (!traveler) {
        return false;
    }
    const passengerseat = getSelectedSeatByPassenger(traveler.id, flightID);
    let isCurrentSeatSelected = false;
    if (passengerseat?.seatData?.[0]?.seatnumber === seatId) {
        isCurrentSeatSelected = true;
    }
    
    if (isCurrentSeatSelected) {
        removeSelectedSeat(traveler.id, flightID);
        addAutoAssignOptOut(flightID, traveler.id);
        return false; 
    }
    const isFirstSeatOnFlight = Object.keys(getSelectedSeatsByFlight(flightID)).length === 0;
    if (isFirstSeatOnFlight) {
        passenger.forEach(p => removeAutoAssignOptOut(flightID, p.id));
    }
    removeAutoAssignOptOut(flightID, traveler.id);
    const isNewSelectionForPassenger = !passengerseat;
    const PaxSeatbyflight = checkPassengerHasConfirmedSeat(traveler.id,flightID);
    const selectedData:SelectedSeat = {
        selectedPassenger:traveler.id,
        SelectionDetails:[{
            FlightId: flightID,
            operationAirline:currentFlight?.operatingAirline,
            seatData:[{
                id:undefined,
                seatnumber: seatId,
                traveler: [traveler],
            }],
            flightDetails: currentFlight
        }]
    }
    if(PaxSeatbyflight){
        setUpdatedSelectedSeat(selectedData);
    } 

    setSelectedSeat(selectedData);

    if (isNewSelectionForPassenger && passenger.length > 1) {
        autoAssignAdjacentSeats(selectSeatInfo, currentFlight, passenger, seats);
    }
    return true;
} 

export function getPassengerInitials(passengerID: string,passengers:Passengers): string {
  const passenger = passengers.find((passenger)=>passenger.id === passengerID)
  const firstInitial = passenger?.firstName.charAt(0).toUpperCase();
  const lastInitial = passenger?.lastName.charAt(0).toUpperCase();
  return firstInitial + lastInitial;
}

export function getSeatText(
  selectedpassenger: string,
  passenger:Passengers[],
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