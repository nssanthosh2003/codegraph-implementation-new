import { Passengers } from "@/modules/prime-booking/components/ancillaries/components/AncillarySeats/types/passenger.types";
import { UseSeatMappingStore } from "@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/SeatmappingStore";
import { Seat, SelectedSeat } from "@/modules/prime-booking/components/ancillaries/components/AncillarySeats/types/seatMapping.types";
import { passengerTypeCode, SeatStatus } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/constantValues';
import { checkPassengerHasConfirmedSeat } from "@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/checkConfirmedSeatUtils";
import { Flightsegments } from "../types/segmentTab.types";

const AISLE_PENALTY = 1000;

function buildRowBlocks(rowSeats: Seat[]): Seat[][] {
    const sorted = [...rowSeats].sort((a, b) => a.coordinates.y - b.coordinates.y);
    const blocks: Seat[][] = [];
    let current: Seat[] = [];
    for (let i = 0; i < sorted.length; i++) {
        if (i === 0) {
            current.push(sorted[i]);
            continue;
        }
        const gap = sorted[i].coordinates.y - sorted[i - 1].coordinates.y > 1;
        if (gap) {
            blocks.push(current);
            current = [];
        }
        current.push(sorted[i]);
    }
    if (current.length) blocks.push(current);
    return blocks;
}

function isTravelerEligible(seat: Seat, passengerId: string, passengers: Passengers[]): boolean {
    const traveler = seat.travelers.find(t => t.id === passengerId);
    const status = traveler?.seatAvailabilityStatus;
    if (status === SeatStatus.Occupied) return false;
    if (status === SeatStatus.Blocked) {
        const isExitRow = traveler?.seatCharacteristicsCodes.includes('E');
        const hasAdults = passengers.some(p => p.passengertype === passengerTypeCode.adult);
        if (!(isExitRow && hasAdults)) return false;
    }
    return status === SeatStatus.Available || status === SeatStatus.Accessible || status === SeatStatus.Blocked;
}

// Same-row seats ordered nearest-first; crossing an aisle is penalised so groups stay together.
function getNearbySeatsInRow(selectedSeat: Seat, allSeats: Seat[]): Seat[] {
    const seatX = selectedSeat.coordinates.x;
    const seatY = selectedSeat.coordinates.y;
    const rowSeats = allSeats.filter(s => s.coordinates.x === seatX);
    const blocks = buildRowBlocks(rowSeats);
    const selectedBlockIndex = blocks.findIndex(block => block.some(s => s.coordinates.y === seatY));
    if (selectedBlockIndex === -1) return [];

    return rowSeats
        .filter(s => s.coordinates.y !== seatY)
        .map(s => {
            const blockIndex = blocks.findIndex(block => block.some(b => b.coordinates.y === s.coordinates.y));
            const distance = Math.abs(s.coordinates.y - seatY) + Math.abs(blockIndex - selectedBlockIndex) * AISLE_PENALTY;
            return { seat: s, distance };
        })
        .sort((a, b) => a.distance - b.distance)
        .map(({ seat }) => seat);
}

export function autoAssignAdjacentSeats(
    selectedSeat: Seat,
    currentFlight: Flightsegments,
    passengers: Passengers[],
    allSeats: Seat[]
) {
    const { getSelectedSeatsByFlight, getSelectedSeatByPassenger, setSelectedSeat, setUpdatedSelectedSeat, autoAssignOptOut } = UseSeatMappingStore.getState();
    const flightId = currentFlight.flightId;
    const optedOut = autoAssignOptOut[flightId] || [];
    const takenSeats = new Set(Object.values(getSelectedSeatsByFlight(flightId)).map(s => s.seatNumber));
    const candidates = getNearbySeatsInRow(selectedSeat, allSeats);

    passengers
        .filter(p => !getSelectedSeatByPassenger(p.id, flightId) && !optedOut.includes(p.id))
        .forEach(passenger => {
            const seat = candidates.find(s => !takenSeats.has(s.seatNumber) && isTravelerEligible(s, passenger.id, passengers));
            if (!seat) return;
            takenSeats.add(seat.seatNumber);

            const traveler = seat.travelers.find(t => t.id === passenger.id);
            const selectedData: SelectedSeat = {
                selectedPassenger: passenger.id,
                SelectionDetails: [{
                    FlightId: flightId,
                    operationAirline: currentFlight?.operatingAirline,
                    seatData: [{ id: undefined, seatnumber: seat.seatNumber, traveler: [traveler] }],
                    flightDetails: currentFlight
                }]
            };
            if (checkPassengerHasConfirmedSeat(passenger.id, flightId)) {
                setUpdatedSelectedSeat(selectedData);
            }
            setSelectedSeat(selectedData);
        });
}

export function getNextPax(passenger:Passengers[],flightId:string){
    const { getSelectedSeatByPassenger } = UseSeatMappingStore.getState();
    for(let i = 0; i < passenger.length; i++){
        const pax = passenger[i];
        const hasSeat = getSelectedSeatByPassenger(pax.id,flightId);
        if(!hasSeat){
            return pax;
        }
    }
    return null;
}
