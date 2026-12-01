import { UseSeatMappingStore } from "../store/SeatmappingStore";
import { seatsByFlight, SeatData } from "../types/seatMapping.types";
import { checkPassengerHasConfirmedSeat } from "./checkConfirmedSeatUtils";

export function handleBundleSelection(
  passengerId: string,
  flightId: string,
  bundleId?: string
) {
  const { SelectedSeats, setSelectedSeat, getSelectedSeatByPassenger, setUpdatedSelectedSeat, UpdatedSelectedSeat } =
    UseSeatMappingStore.getState();

  const selectedSeat = getSelectedSeatByPassenger(passengerId, flightId);

  const updatedFlightSelection: seatsByFlight = {
    ...selectedSeat,
    seatData: selectedSeat.seatData.map((seat: SeatData) => ({
      ...seat,
      bundleId,
    })),
  };

  // Update SelectedSeats (for new seat additions)
  setSelectedSeat({
    selectedPassenger: passengerId,
    SelectionDetails: [updatedFlightSelection]
  });

  // Check if this is an update scenario (passenger already has confirmed seat)
  const hasConfirmedSeat = checkPassengerHasConfirmedSeat(passengerId, flightId);
  
  // If updating an existing seat, also update UpdatedSelectedSeat with bundleId
  if (hasConfirmedSeat) {
    setUpdatedSelectedSeat({
      selectedPassenger: passengerId,
      SelectionDetails: [updatedFlightSelection]
    });
  }
}
