import { Seat } from "@/modules/prime-booking/components/ancillaries/components/AncillarySeats/types/seatMapping.types";
import { passengerTypeCode, SeatStatus } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/constantValues';
import { Passenger } from "@/modules/prime-booking/components/order-confirmation/components/seats/models/postseat.type";
import { useManageOrderStore } from "../store/manageOrderStore";

let currentSuggestedSeats:string[] = [];

export function findAdjacentSeat(selectedSeat: Seat, flightId: string, passengers: Passenger[], allSeats: Seat[],selectedPassenger:string) {
    const { getSelectedSeatsByFlight, getSelectedSeatByPassenger } = useManageOrderStore.getState();
    const seatXcod = selectedSeat.coordinates.x;
    const seatYcod = selectedSeat.coordinates.y;
    const currentFlightSeats = getSelectedSeatsByFlight(flightId);
    const passengersWithoutSeats = passengers.filter(passenger => {
    const hasSeat = getSelectedSeatByPassenger(passenger.passengerId, flightId);
        return !hasSeat;
    });
    const remainingPax = passengersWithoutSeats.length;    
    if(remainingPax <= 0) {
        return [];
    }
    const suggestion:string[] = [];
    const sameRowSeats = allSeats.filter((s:Seat)=>s.coordinates.x === seatXcod);
    sameRowSeats.sort((a:Seat,b:Seat) => a.coordinates.y - b.coordinates.y);
    const selectedSeatIndex = sameRowSeats.findIndex((s:Seat) => s.coordinates.y === seatYcod);
    if(selectedSeatIndex === -1 ){
        return [];
    } 
    const SeatAvailable = (seatToCheck:Seat) =>{
        const traveler = seatToCheck.travelers.filter(id=> id.id === selectedPassenger);
        const status = traveler?.[0]?.seatAvailabilityStatus;
        let isblocked = false;
        if (status === SeatStatus.Blocked) {
            const isExitRow = traveler?.[0]?.seatCharacteristicsCodes.includes('E');
            const hasAdults = passengers.some(p => p.passengerType === passengerTypeCode.adult);
            if(isExitRow && hasAdults){
                isblocked = false
            }
            else{
                isblocked = true
            }
        }
        else if (status === SeatStatus.Occupied){
            isblocked = true
        }
        const paxhasSeat = Object.values(currentFlightSeats).some((seatData) => 
            seatData.seatNumber === seatToCheck.seatNumber
        );
        return !isblocked && !paxhasSeat;
    };

    const hasGapInBetween = (y1:number,y2:number) =>{
        const miny = Math.min(y1,y2);
        const maxy = Math.max(y1,y2);
        for(let i = miny+1;i<maxy;i++){
            if(!allSeats.some((S:Seat)=> S.coordinates.x === seatXcod && S.coordinates.y === i)){
                return true;
            }
        }
        return false;
    };

    let leftIndex = selectedSeatIndex -1;
    let rightIndex = selectedSeatIndex +1;
    while ((leftIndex >= 0 || rightIndex < sameRowSeats.length) && suggestion.length < remainingPax) {
    if (rightIndex < sameRowSeats.length) {
      const rightSeat = sameRowSeats[rightIndex];
      if (!hasGapInBetween(seatYcod, rightSeat.coordinates.y) && SeatAvailable(rightSeat)) {
        suggestion.push(rightSeat.seatNumber);
        if (suggestion.length >= remainingPax) break;
      } else if (hasGapInBetween(seatYcod, rightSeat.coordinates.y)) {
        rightIndex = sameRowSeats.length;
      }
      rightIndex++;
    }

    if (leftIndex >= 0 && suggestion.length < remainingPax) {
      const leftSeat = sameRowSeats[leftIndex];
      if (!hasGapInBetween(seatYcod, leftSeat.coordinates.y) && SeatAvailable(leftSeat)) {
        suggestion.push(leftSeat.seatNumber);
        if (suggestion.length >= remainingPax) break;
      } else if (hasGapInBetween(seatYcod, leftSeat.coordinates.y)) {
        leftIndex = -1;
      }
      leftIndex--;
    }
    }
    return suggestion;

}



export function createseatHighlights(
    flightId:string,
    seats:Seat[],
    passengers:Passenger[],
    selectedPassenger:string,
    setSuggestionSeat:(seats:string[])=>void){
    return (seatId:string)=>{
        const selectedSeat = seats.find(seat => seat.seatNumber === seatId);
        if(selectedSeat){
            const suggestions = findAdjacentSeat(selectedSeat,flightId,passengers,seats,selectedPassenger);
            currentSuggestedSeats = [...suggestions];
            setSuggestionSeat(suggestions);
        }
    }
}


export function getNextPax(passenger:Passenger[],flightId:string){
    const { getSelectedSeatByPassenger } = useManageOrderStore.getState();
    for(let i = 0; i < passenger.length; i++){
        const pax = passenger[i];
        const hasSeat = getSelectedSeatByPassenger(pax.passengerId,flightId);
        if(!hasSeat){
            return pax;
        }
    }
    return null;
}