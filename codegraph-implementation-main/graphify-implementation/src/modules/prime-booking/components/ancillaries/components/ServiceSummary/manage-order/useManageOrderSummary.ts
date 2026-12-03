import { useMemo, useState } from "react";
import { useGlobalStore } from "@/common/store/store/globalStore";
import type { DisplayRow } from "../utils/summaryUtils";
import {
  buildPendingAdditionRows,
  buildPendingBaseRows,
  buildPurchasedRows,
  mergePendingRows,
  selectRowsForView,
  type ManageOrderSummaryView,
} from "./manageOrderSummaryRows";
import {
  countLocallyAddedSelected,
  removeLocalRow,
  removeLocalRows,
  splitRowsForDelete,
  type LocalDeleteActions,
} from "./manageOrderSummaryDelete";

interface UseManageOrderSummaryProps {
  storeRows: DisplayRow[];
  isManageOrderFlow: boolean;
  selectedIds: string[];
  currencyCode: string;
}

// Everything the order-summary panel does differently in manage order. Idle in create order.
export function useManageOrderSummary({
  storeRows,
  isManageOrderFlow,
  selectedIds,
  currencyCode,
}: UseManageOrderSummaryProps) {
  const retrieveOrderDetails = useGlobalStore((s) => s.retrieveOrderDetails);
  const pendingAdditionServices = useGlobalStore((s) => s.pendingAdditionServices);
  const pendingAdditionSeats = useGlobalStore((s) => s.pendingAdditionSeats);
  const {
    removePendingService,
    removePendingServicesFromCartData,
    clearPendingSeats,
    addPendingSeats,
    setConfirmedSeats,
  } = useGlobalStore();

  const [view, setView] = useState<ManageOrderSummaryView>("all");

  const purchasedRows = useMemo(
    () => (isManageOrderFlow ? buildPurchasedRows(retrieveOrderDetails) : []),
    [isManageOrderFlow, retrieveOrderDetails],
  );

  const pendingBaseRows = useMemo(
    () => (isManageOrderFlow ? buildPendingBaseRows(retrieveOrderDetails, storeRows) : []),
    [isManageOrderFlow, retrieveOrderDetails, storeRows],
  );

  const pendingAdditionRows = useMemo(
    () =>
      isManageOrderFlow
        ? buildPendingAdditionRows(pendingAdditionServices, retrieveOrderDetails, currencyCode)
        : [],
    [isManageOrderFlow, pendingAdditionServices, retrieveOrderDetails, currencyCode],
  );

  const pendingRows = useMemo(
    () => mergePendingRows(pendingBaseRows, pendingAdditionRows),
    [pendingBaseRows, pendingAdditionRows],
  );

  // null outside manage order so the caller keeps using its own (create-order) rows.
  const rows = useMemo(
    () => (isManageOrderFlow ? selectRowsForView(view, purchasedRows, pendingRows) : null),
    [isManageOrderFlow, view, purchasedRows, pendingRows],
  );

  const locallyAddedSelectedCount = useMemo(
    () =>
      isManageOrderFlow
        ? countLocallyAddedSelected(
            selectedIds,
            rows ?? [],
            pendingAdditionServices,
            pendingAdditionSeats,
          )
        : 0,
    [isManageOrderFlow, selectedIds, rows, pendingAdditionServices, pendingAdditionSeats],
  );

  const localActions: LocalDeleteActions = {
    pendingAdditionSeats,
    removePendingService,
    removePendingServicesFromCartData,
    clearPendingSeats,
    addPendingSeats,
    setConfirmedSeats,
  };

  return {
    rows,
    view,
    setView,
    isPurchasedView: isManageOrderFlow && view === "purchased",
    pendingRowsCount: pendingRows.length,
    purchasedRowsCount: purchasedRows.length,
    locallyAddedSelectedCount,
    onARDClick: () => {
      window.location.href = "/ard";
    },
    splitRowsForDelete: (rowsToDelete: DisplayRow[]) =>
      splitRowsForDelete(
        rowsToDelete,
        useGlobalStore.getState().pendingAdditionServices,
        pendingAdditionSeats,
      ),
    removeLocalRows: (rowsToRemove: {
      pendingAdditionRows: DisplayRow[];
      localSeatRows: DisplayRow[];
    }) => removeLocalRows(rowsToRemove, localActions),
    removeLocalRow: (row: DisplayRow) =>
      removeLocalRow(row, pendingAdditionServices, localActions),
  };
}
