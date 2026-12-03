"use client";

import { useMemo, useState } from "react";
import { Toaster } from "@nevioservicecenter/design-system";
import * as styles from "./ServiceSummary.css";
import SummaryInfoBar from "./SummaryInfoBar";
import TotalBar from "./Total";
import SummaryList from "./SummaryList";
import { useGlobalStore, BookingStep, useCartBundleData } from "@/common/store/store/globalStore";
import { useGlobalStore as useOldGlobalStore } from "@/common/store/globalStore";
import { useIsManageOrderFlow } from "@/modules/prime-booking/components/ancillaries/hooks/useManageOrderFlow";
import { mapSummaryDto } from "../utils/summaryDtoMapper";
import { mapSummaryDtoToDisplayRows } from "../utils/summaryUtils";
import { useManageOrderSummary } from "../manage-order/useManageOrderSummary";
import ManageOrderSummaryToggle from "../manage-order/ManageOrderSummaryToggle";
import { useAncillaryStore } from "@/modules/prime-booking/components/ancillaries/store/ancillary.store";
import { DeleteSeatService } from "@/shared/services/deleteSeat/deleteSeat";
import { handleDeleteSeat } from "@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/handleDeleteSeat";
import { handleDeleteBundle } from "@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/handleDeleteBundle";
import { UseSeatMappingStore } from "@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/SeatmappingStore";
import { ServiceSummaryProps } from "../types/types";
import { handleDeleteServiceCombo } from "../../../utils/handleDeleteServiceCombo.utils";

export default function ServiceSummary({ onEditScroll }: ServiceSummaryProps) {
  const passengers = useGlobalStore((s) => s.passengers);
  const flightData = useGlobalStore((s) => s.flightData);
  const confirmedSeats = useGlobalStore((s) => s.ConfirmedSeats);
  const selectedServices = useGlobalStore((s) => s.selectedServices);
  const cartBundleData = useCartBundleData();
  const connections = useGlobalStore((s) => s.connections);
  const activeStep = useGlobalStore((s) => s.activeStep);
  const isManageOrderFlow = useIsManageOrderFlow();
  const cartSummaryFilterType = useOldGlobalStore(
    (s) => s.cartSummaryFilterType,
  );
  const { deleteServiceAndUpdateState, setStoredServices, storedServices, serviceCatalogue } = useAncillaryStore();
  const storeRows = useMemo(() => {
    const hasConfirmedSeats = (confirmedSeats?.Seat?.length ?? 0) > 0;
    const hasSelectedServices = (selectedServices?.length ?? 0) > 0;
    const hasSelectedBundles = cartBundleData && Object.entries(cartBundleData).length > 0;
    if (!hasConfirmedSeats && !hasSelectedServices && !hasSelectedBundles) {
      return [];
    }

    const dto = mapSummaryDto(
      passengers ?? [],
      flightData ?? [],
      confirmedSeats,
      selectedServices ?? [],
      cartBundleData ?? {},
      connections ?? [],
    );
    const result = mapSummaryDtoToDisplayRows(dto);
    return result;
  }, [passengers, flightData, confirmedSeats, selectedServices, connections, cartBundleData]);

  // Derive the type to filter when a cart tile is active
  const externalTypeFilter = useMemo<string | null>(() => {
    if (!cartSummaryFilterType) return null;
    return cartSummaryFilterType;
  }, [cartSummaryFilterType]);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [deletingIds, setDeletingIds] = useState<string[]>([]);
  const [bulkDeleteRequestToken, setBulkDeleteRequestToken] = useState(0);
  const [apiError, setApiError] = useState<string>("");
  const [showToaster, setShowToaster] = useState(false);

  const manageOrder = useManageOrderSummary({
    storeRows,
    isManageOrderFlow,
    selectedIds,
    currencyCode: serviceCatalogue?.currencyDetails?.code ?? "",
  });
  const activeRows = manageOrder.rows ?? storeRows;

  const totalServicesAdded = activeRows.length;
  const totalAmount = useMemo(
    () => activeRows.reduce((sum, r) => sum + (typeof r.price === 'number' ? r.price : 0), 0),
    [activeRows],
  );
  const selectedAmount = useMemo(
    () =>
      activeRows
        .filter((r) => selectedIds.includes(r.id))
        .reduce((sum, r) => sum + (typeof r.price === 'number' ? r.price : 0), 0),
    [activeRows, selectedIds],
  );
  const currency = activeRows[0]?.currency ?? "";

  const infoBarItems = useMemo(() => {
    // Use activeRows as source so badges always reflect the current view:
    // - purchased view → only purchased items (no pending badges)
    // - pending/all views → includes locally-added services (see manage-order/manageOrderSummaryRows)
    // - create-order flow → activeRows === storeRows (unchanged behaviour)
    const categories = [
      ...new Set(activeRows.map((r) => r.serviceCategory).filter(Boolean)),
    ];
    return categories.map((cat) => {
      const count = activeRows.filter((r) => r.serviceCategory === cat).length;
      return `${count} ${cat}`;
    });
  }, [activeRows]);

  const isPurchasedView = manageOrder.isPurchasedView;

  const handleBulkDelete = async () => {
    let rowsToDelete = activeRows.filter((r) => selectedIds.includes(r.id));
    if (rowsToDelete.length === 0) return;

    // ✅ Filter out paid services - cannot delete them
    const paidRows = rowsToDelete.filter(r => r.paymentStatus?.toLowerCase() === 'paid');
    if (paidRows.length > 0) {
      setApiError("Cannot delete purchased services.");
      setShowToaster(true);
      return;
    }

    // ✅ Separate pending additions from backend items (services + local seats)
    const { localSeatRows, pendingAdditionRows, backendRows } =
      manageOrder.splitRowsForDelete(rowsToDelete);

    const bundleRows = backendRows.filter(
      (r) => r.rowType === "seat" && (r as any).bundleId
    ) as any[];

    const seatRows = backendRows.filter(
      (r) => r.rowType === "seat" && (r as any).seatId && !(r as any).bundleId,
    ) as any[];

    const serviceRows = backendRows.filter(
      (r) => r.rowType === "service" && r.originalService,
    );

    const serviceComboRows = backendRows.filter(
      (r) => r.rowType === "service combo" && r.originalService,
    );

    // Mark all rows as deleting upfront
    setDeletingIds(rowsToDelete.map((r) => r.id));

    try {
      // ✅ Remove pending additions from local store
      manageOrder.removeLocalRows({ pendingAdditionRows, localSeatRows });

      let hasSeatFailure = false;
      let hasServiceFailure = false;
      let hasServiceComboFailure = false;

      // Execute seat deletions first.
      if (bundleRows.length > 0 || seatRows.length > 0) {
        try {
          if (bundleRows.length > 0) {
            await handleDeleteBundle(
              bundleRows.map((r) => ({ bundleId: r.bundleId || "", flightId: r.flightId })),
            );
          }

          // Batch all regular seats into a single API call.
          if (seatRows.length > 0) {
            const { checkoutId, removeConfirmedSeatBySeatId } =
              useGlobalStore.getState();
            const { removeSelectedSeatByFlight } = UseSeatMappingStore.getState();
            const seatDeleteGroups = Array.from(
              new Map(
                seatRows.map((row) => [
                  `${row.flightId}::${(row as any).seatId!}`,
                  row,
                ]),
              ).values(),
            );

            if (checkoutId) {
              const response = await DeleteSeatService.deleteSeatMap({
                checkoutId,
                seatIds: seatDeleteGroups.map((row) => (row as any).seatId!),
              });

              if (response.success) {
                seatDeleteGroups.forEach((row) => {
                  removeConfirmedSeatBySeatId((row as any).seatId!, row.flightId);
                });
                // Clear visual seat map selections for all deleted flights
                const deletedFlightIds = new Set(seatDeleteGroups.map((row) => row.flightId));
                deletedFlightIds.forEach((fid) => removeSelectedSeatByFlight(fid));
              } else {
                hasSeatFailure = true;
              }
            } else {
              hasSeatFailure = true;
            }
          }
        } catch (error) {
          hasSeatFailure = true;
          console.error("Bulk seat delete failed:", error);
        }

        // Seat deletion failure should not block service deletion.
        if (hasSeatFailure) {
          setApiError("Failed to delete seat(s). Please try again.");
          setShowToaster(true);
        }
      }

      // Execute service deletion after seat deletion regardless of seat result.
      if (serviceRows.length > 0) {
        try {
          await deleteServiceAndUpdateState(serviceRows.map((r) => r.originalService!));
        } catch (error) {
          hasServiceFailure = true;
          console.error("Bulk service delete failed:", error);
        }
      }

      if(serviceComboRows.length > 0) {
        try{
          const serviceComboIds = serviceComboRows
            .map((serviceComboRow) => serviceComboRow.originalService?.id)
            .filter((id): id is string => Boolean(id));

          if (serviceComboIds.length > 0) {
            await handleDeleteServiceCombo(serviceComboIds);
          }
        }
        catch(error){
          hasServiceComboFailure = true;
        }
      }

      if (hasServiceFailure) {
        if (hasSeatFailure) {
          setApiError("Failed to delete seat(s) and service(s). Please try again.");
        } else {
          setApiError("Failed to delete service(s). Please try again.");
        }
        setShowToaster(true);
      }
    } finally {
      setDeletingIds([]);
      setSelectedIds([]);
    }
  };

  const handleRowDelete = async (row: (typeof storeRows)[number]) => {
    // ✅ Cannot delete purchased services
    if (row.paymentStatus?.toLowerCase() === 'paid') {
      setApiError("Cannot delete purchased services.");
      setShowToaster(true);
      return;
    }

    const seatGroupDeletingIds =
      row.rowType === "seat" && row.seatId
        ? activeRows
            .filter(
              (activeRow) =>
                activeRow.rowType === "seat" &&
                activeRow.flightId === row.flightId &&
                activeRow.seatId === row.seatId,
            )
            .map((activeRow) => activeRow.id)
        : [row.id];

    setDeletingIds(seatGroupDeletingIds.length > 0 ? seatGroupDeletingIds : [row.id]);

    try {
      // Local-only rows (added this session, never saved) are removed without an API call
      if (manageOrder.removeLocalRow(row)) {
        setSelectedIds((prev) => prev.filter((id) => id !== row.id));
        return;
      }

      // ✅ For backend services: call delete API
      if (row.rowType === "seat") {
        if (row.bundleId) {
          await handleDeleteBundle([{bundleId: row.bundleId, flightId: row.flightId}]);
        } else if (row.seatId) {
          await handleDeleteSeat(row.seatId, row.flightId);
        }
      }

      if (row.rowType === "service" && row.originalService) {
        await deleteServiceAndUpdateState([row.originalService]);
      }

      if (row.rowType === "service combo" && row.originalService) {
        await handleDeleteServiceCombo([row.originalService.id]);
      }

      // Success - remove from selected
      setSelectedIds((prev) =>
        prev.filter((id) => !seatGroupDeletingIds.includes(id)),
      );
    } catch (error) {
      const failedType = row.rowType === "seat" ? "seat" : "service";
      setApiError(`Failed to delete ${failedType}. Please try again.`);
      setShowToaster(true);
      console.log(error);
    } finally {
      setDeletingIds([]);
    }
  };

  const requestBulkDeleteConfirmation = () => {
    if (isPurchasedView) {
      return;
    }

    if (selectedIds.length === 0 || deletingIds.length > 0) {
      return;
    }

    setBulkDeleteRequestToken((prev) => prev + 1);
  };

  return (
    <div>
      <div className={styles.fixedBox}>
        <div className={styles.summaryInner}>
          <SummaryInfoBar items={infoBarItems} />
          {isManageOrderFlow && (
            <ManageOrderSummaryToggle
              view={manageOrder.view}
              onChange={(nextView) => {
                manageOrder.setView(nextView);
                setSelectedIds([]);
              }}
            />
          )}
          <TotalBar
            selectedServicesCount={selectedIds.length}
            totalServicesAdded={totalServicesAdded}
            selectedAmount={selectedAmount}
            totalAmount={totalAmount}
            currency={currency}
            showDeleteButton={
              activeStep === BookingStep.Seats && !isPurchasedView
            }
            isDeleting={deletingIds.length > 0}
            onDelete={requestBulkDeleteConfirmation}
            isManageOrderFlow={isManageOrderFlow}
            pendingRowsCount={manageOrder.pendingRowsCount}
            purchasedRowsCount={manageOrder.purchasedRowsCount}
            locallyAddedSelectedCount={manageOrder.locallyAddedSelectedCount}
            onARDClick={manageOrder.onARDClick}
          />
          {/* <SummaryFilter /> */}
          <SummaryList
            rows={activeRows}
            selectedIds={selectedIds}
            deletingIds={deletingIds}
            onSelectionChange={setSelectedIds}
            onDelete={handleRowDelete}
            onBulkDelete={handleBulkDelete}
            bulkDeleteRequestToken={bulkDeleteRequestToken}
            externalTypeFilter={externalTypeFilter}
            showCheckbox={true}
            showActions={isManageOrderFlow || !isPurchasedView}
            disableActions={false}
            onEditScroll={onEditScroll}
          />
        </div>
      </div>
      <Toaster
        variant="error"
        content={apiError}
        position="top-right"
        timer={5000}
        showToaster={showToaster}
        onClose={() => setShowToaster(false)}
      />
    </div>
  );
}
