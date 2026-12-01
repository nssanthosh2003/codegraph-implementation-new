import { useGlobalStore } from "@/common/store/store/globalStore";
import { UseSeatMappingStore } from "../components/AncillarySeats/store/SeatmappingStore";
import { handleDeleteBundle } from "../components/AncillarySeats/utils/handleDeleteBundle";
import { AncillaryFilters, ServiceRegistryItem, ServiceRegistrySource } from "../models/service-catalogue.model";
import { useAncillaryStore } from "../store/ancillary.store";
import { handleDeleteServiceCombo } from "./handleDeleteServiceCombo.utils";

export async function removeConflictingServices(items: ServiceRegistryItem[]) {

    const ancillaryStore = useAncillaryStore.getState();

    const conflictingServices = items.filter(item => item.source === ServiceRegistrySource.service);
    const conflictingServiceCombos = items.filter(item => item.source === ServiceRegistrySource.serviceCombo);
    const conflictingSetCombos = items.filter(item => item.source === ServiceRegistrySource.seatCombo);

    if (conflictingServices.length > 0) {
        await ancillaryStore.deleteServiceAndUpdateState(conflictingServices.flatMap(ser => ser.service!))
    }
    if (conflictingServiceCombos.length > 0) {
        await handleDeleteServiceCombo(conflictingServiceCombos.flatMap(ser => String(ser.serviceCombo?.id!)))
    }
    if (conflictingSetCombos.length > 0) {
        await handleDeleteBundle(conflictingSetCombos.flatMap(seat => ({ flightId: seat.seatCombo!.flightID, bundleId: seat.seatCombo!.seat[0].bundleId! })))
    }
}

export function navigateToSeat(items: ServiceRegistryItem[], sourceLabel: string, conflictSource: AncillaryFilters) {

    const ancillaryStore = useAncillaryStore.getState();
    const { navigateToSeatSelectionFromConflict, passengers, flightDetailsMap } = ancillaryStore;
    const { setServiceConflictScenario } = UseSeatMappingStore.getState();
    const { setUpdateSeatFlightId } = useGlobalStore.getState();

    const seatConflicts = items.filter(item=>item.source===ServiceRegistrySource.seatCombo);
    const flightIds = seatConflicts.map(item => item.seatCombo!.flightID);
    const uniqueFlightIds = [...new Set(flightIds)]
    const flights = uniqueFlightIds.map(flightId => flightDetailsMap[flightId!])
    const passengerIds = items.map(item => item.seatCombo?.seat[0].travelerId);
    const passengerList = passengers.filter(passenger => passengerIds.includes(passenger.id));

    clearBundleSelectionForConflict(items);
    setServiceConflictScenario(conflictSource, sourceLabel);
    setUpdateSeatFlightId(flightIds.at(0)!);

    navigateToSeatSelectionFromConflict(
        {
            flightDetails: flights,
            serviceType: "Seats",
            serviceCategory: "",
            passengers: passengerList,
            serviceBundle: undefined
        } as AncillaryFilters, conflictSource, sourceLabel);
}

function clearBundleSelectionForConflict(items: ServiceRegistryItem[]) {
  const passengerIds = [
    ...new Set(
      items
        .flatMap((item) => item.seatCombo?.seat.map((s) => s.travelerId) ?? [])
        .filter(Boolean) as string[]
    ),
  ];

  const flightIds = [
    ...new Set(
      items
        .map((item) => item.seatCombo?.flightID)
        .filter(Boolean) as string[]
    ),
  ];

  const { SelectedSeats, setSelectedSeat, setUpdatedSelectedSeat } = UseSeatMappingStore.getState();
  passengerIds.forEach((passengerId) => {
    const existing = SelectedSeats[passengerId]?.SelectionDetails ?? [];

    const cleared = existing
      .filter((selection) => flightIds.includes(selection.FlightId))
      .map((selection) => ({
        ...selection,
        seatData: selection.seatData.map((seat) => ({
          ...seat,
          bundleId: undefined,
        })),
      }));

    if (cleared.length) {
      setSelectedSeat({
        selectedPassenger: passengerId,
        SelectionDetails: cleared,
      });

      setUpdatedSelectedSeat({
        selectedPassenger: passengerId,
        SelectionDetails: cleared,
      });
    }
  });
}