
import { useGlobalStore } from "@/common/store/store/globalStore";
import { DeleteSeatService } from "@/shared/services/deleteSeat/deleteSeat";
import { UseSeatMappingStore } from "../store/SeatmappingStore";

export async function handleDeleteSeat(seatId: string, flightId: string) {
    const { checkoutId, getConfirmedSeatsByFlightId, removeConfirmedSeatBySeatId } = useGlobalStore.getState();
    const { removeSelectedSeat, removeSelectedSeatByFlight } = UseSeatMappingStore.getState();

    if (!checkoutId) {
        throw new Error('[handleDeleteSeat] No checkoutId available');
    }

    if (!seatId || seatId === 'null') {
        throw new Error('[handleDeleteSeat] Cannot delete seat with null or invalid seatID');
    }

    const flightSeatGroups = getConfirmedSeatsByFlightId(flightId);
    const seatToDelete = flightSeatGroups.find((group) =>
        group.seat.some((seat) => seat.seatID === seatId),
    );

    // Collect passengers to clean from ConfirmedSeats if available;
    // in manage-order flow the seat may not be in ConfirmedSeats (it lives in retrieveOrderDetails)
    const passengersToClean = seatToDelete
        ? seatToDelete.seat
              .filter((seat) => seat.seatID === seatId)
              .map((seat) => seat.travelerId)
        : [];

    try {
        const response = await DeleteSeatService.deleteSeatMap({
            checkoutId,
            seatIds: [seatId],
        });

        if (!response.success) {
            throw new Error('[handleDeleteSeat] Failed to delete seat from backend');
        }

        removeConfirmedSeatBySeatId(seatId, flightId);

        if (passengersToClean.length > 0) {
            passengersToClean.forEach((passengerId) => {
                removeSelectedSeat(passengerId, flightId);
            });
        } else {
            // Manage-order flow: seat not in ConfirmedSeats, clear all selections for this flight
            removeSelectedSeatByFlight(flightId);
        }
    } catch (error) {
        console.error('[handleDeleteSeat] Error deleting seat:', error);
        throw error;
    }
}