import { useGlobalStore } from "@/common/store/store/globalStore";
import { UseSeatMappingStore } from "@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/SeatmappingStore";
import type { AddedSeat } from "@/modules/prime-booking/components/ancillaries/components/AncillarySeats/types/seatMapping.types";
import type { Service } from "@/modules/prime-booking/components/ancillaries/models/service-catalogue.model";
import type { DisplayRow } from "../utils/summaryUtils";

export interface LocalDeleteActions {
  pendingAdditionSeats: AddedSeat[];
  removePendingService: (serviceId: string) => void;
  removePendingServicesFromCartData: (services: Service[]) => void;
  clearPendingSeats: () => void;
  addPendingSeats: (seats: AddedSeat[]) => void;
  setConfirmedSeats: (seats: AddedSeat[]) => void;
}

const extractSeatNumber = (serviceName: string): string => {
  const match = serviceName.match(/\(([^)]+)\)/);
  return match?.[1]?.trim() ?? "";
};

export function isPendingAdditionRow(row: DisplayRow, pendingServices: Service[]): boolean {
  return (
    row.id.startsWith("pending-") ||
    pendingServices.some(
      (s) => s.id === row.originalService?.id && s.passengerId === row.passengerId,
    )
  );
}

// Seats chosen in this session that were never saved to the order (bundle seats are never local).
export function isLocalPendingSeat(row: DisplayRow, pendingSeats: AddedSeat[]): boolean {
  return (
    row.rowType === "seat" &&
    !row.bundleId &&
    ((row.seatId ?? "") === "" || pendingSeats.some((s) => s.flightID === row.flightId))
  );
}

export function countLocallyAddedSelected(
  selectedIds: string[],
  rows: DisplayRow[],
  pendingServices: Service[],
  pendingSeats: AddedSeat[],
): number {
  return selectedIds.filter((id) => {
    const row = rows.find((r) => r.id === id);
    if (!row) return false;

    if (row.rowType === "service") {
      return (
        row.id.startsWith("pending-") ||
        pendingServices.some(
          (s) =>
            s.id === row.originalService?.id &&
            s.passengerId === row.passengerId &&
            s.flightId === row.flightId,
        )
      );
    }

    return isLocalPendingSeat(row, pendingSeats);
  }).length;
}

export function splitRowsForDelete(
  rows: DisplayRow[],
  pendingServices: Service[],
  pendingSeats: AddedSeat[],
) {
  const localSeatRows = rows.filter((r) => isLocalPendingSeat(r, pendingSeats));
  const pendingAdditionRows = rows.filter((r) => isPendingAdditionRow(r, pendingServices));
  const backendRows = rows.filter(
    (r) =>
      !isPendingAdditionRow(r, pendingServices) &&
      !localSeatRows.some((ls) => ls.id === r.id),
  );
  return { localSeatRows, pendingAdditionRows, backendRows };
}

function removeLocalServiceRow(row: DisplayRow, actions: LocalDeleteActions) {
  if (row.originalService) {
    actions.removePendingServicesFromCartData([row.originalService]);
  }
  actions.removePendingService(
    row.originalService?.id ?? row.id.replace(/^pending-/, "").split("__")[0],
  );
}

function removeLocalSeatRow(row: DisplayRow, actions: LocalDeleteActions) {
  const seatNumber = extractSeatNumber(row.serviceName || "");
  const { ConfirmedSeats } = useGlobalStore.getState();
  const currentConfirmed = ConfirmedSeats?.Seat ?? [];

  const updatedConfirmed = currentConfirmed
    .map((flightGroup) => {
      if (flightGroup.flightID !== row.flightId) return flightGroup;
      const filteredSeats = flightGroup.seat.filter((seatDetail) => {
        if (seatDetail.travelerId !== row.passengerId) return true;
        if (!seatNumber) return false;
        return seatDetail.seatNumber !== seatNumber;
      });
      return { ...flightGroup, seat: filteredSeats };
    })
    .filter((flightGroup) => flightGroup.seat.length > 0 || flightGroup.noSelection);

  actions.setConfirmedSeats(updatedConfirmed);

  const updatedPending = actions.pendingAdditionSeats
    .map((flightGroup) => {
      if (flightGroup.flightID !== row.flightId) return flightGroup;
      const filteredSeats = flightGroup.seat.filter((seatDetail) => {
        if (seatDetail.travelerId !== row.passengerId) return true;
        if (!seatNumber) return false;
        return seatDetail.seatNumber !== seatNumber;
      });
      return { ...flightGroup, seat: filteredSeats };
    })
    .filter((flightGroup) => flightGroup.seat.length > 0);

  actions.clearPendingSeats();
  if (updatedPending.length > 0) {
    actions.addPendingSeats(updatedPending);
  }

  // Clear the visual seat map selection so the seat no longer appears selected
  const { removeSelectedSeat } = UseSeatMappingStore.getState();
  removeSelectedSeat(row.passengerId, row.flightId);
}

export function removeLocalRows(
  rows: { pendingAdditionRows: DisplayRow[]; localSeatRows: DisplayRow[] },
  actions: LocalDeleteActions,
) {
  rows.pendingAdditionRows.forEach((row) => {
    if (row.rowType === "service") {
      removeLocalServiceRow(row, actions);
    }
  });

  rows.localSeatRows.forEach((row) => {
    removeLocalSeatRow(row, actions);
  });
}

// Returns true when the row was local-only and has been removed (no API call needed).
export function removeLocalRow(
  row: DisplayRow,
  pendingServices: Service[],
  actions: LocalDeleteActions,
): boolean {
  if (isPendingAdditionRow(row, pendingServices) && row.rowType === "service") {
    removeLocalServiceRow(row, actions);
    return true;
  }

  if (isLocalPendingSeat(row, actions.pendingAdditionSeats)) {
    removeLocalSeatRow(row, actions);
    return true;
  }

  return false;
}
