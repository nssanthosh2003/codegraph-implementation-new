import { useGlobalStore } from "@/common/store/store/globalStore";

export function checkPassengerHasConfirmedSeat(travelerId: string, flightId: string): boolean {
    const { ConfirmedSeats } = useGlobalStore.getState();

    return ConfirmedSeats.Seat.flat().some(
        (addedSeat) => addedSeat.flightID === flightId && addedSeat.seat.some((s) => s.travelerId === travelerId)
    );
}