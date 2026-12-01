"use client";
 
import { useEffect, useMemo, useState } from "react";
import SummaryFilter from "./SummaryFilter";
import { Icon,Button } from "@nevioservicecenter/design-system";
import * as styles from "./SummaryList.css";
import { useGlobalStore, BookingStep } from "@/common/store/store/globalStore";
import { useIsManageOrderFlow } from "@/modules/prime-booking/components/ancillaries/hooks/useManageOrderFlow";
import { type DisplayRow } from "../utils/summaryUtils";
import { useAncillaryStore } from "@/modules/prime-booking/components/ancillaries/store/ancillary.store";
import {
  AncillaryFilters,
  Service,
} from "../../../models/service-catalogue.model";
 
type SortKey = keyof Pick<
  DisplayRow,
  | "passengerName"
  | "serviceCategory"
  | "code"
  | "boundSegment"
  | "flight"
  | "price"
>;
type SortDir = "asc" | "desc";
 
interface SummaryListProps {
  rows: DisplayRow[];
  /** Show the checkbox column. Pass false to hide it on pages that don't need selection. */
  showCheckbox?: boolean;
  /** Show the Action column. Pass false to hide it on read-only views. */
  showActions?: boolean;
  /** Keeps the Action column visible while preventing edits and deletes. */
  disableActions?: boolean;
  selectedIds?: string[];
  /** IDs of rows currently being deleted — will be greyed out with a spinner */
  deletingIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
  onEdit?: (row: DisplayRow) => void;
  onDelete?: (row: DisplayRow) => void | Promise<void>;
  onBulkDelete?: () => void | Promise<void>;
  bulkDeleteRequestToken?: number;
  /** Pre-populates the type filter when a cart tile is clicked */
  externalTypeFilter?: string | null;
  /** Callback to scroll to the ancillary component on edit */
  onEditScroll?: () => void;
}
 
interface SortIconProps {
  column: SortKey;
  sortKey: SortKey | null;
  sortDir: SortDir;
  onSort: (col: SortKey) => void;
}
 
const EMPTY_STATE_NO_DATA = "No services or seats added yet";
const EMPTY_STATE_NO_FILTER_MATCH = "No records found for the selected filters.";

const normalizePaymentStatus = (status?: string | null): string =>
  String(status ?? "").trim().toLowerCase();

const isPaidStatus = (status?: string | null): boolean =>
  normalizePaymentStatus(status) === "paid";

function SortIcon({ column, sortKey, sortDir, onSort }: SortIconProps) {
  const isActive = sortKey === column;
  const className = [
    styles.sortIcon,
    isActive ? styles.sortIconActive : "",
    isActive && sortDir === "desc" ? styles.sortIconDesc : "",
  ]
    .filter(Boolean)
    .join(" ");
 
  return (
    <button
      type="button"
      className={className}
      onClick={() => onSort(column)}
      aria-label={`Sort by ${column} ${isActive && sortDir === "asc" ? "descending" : "ascending"}`}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        height="14px"
        viewBox="0 -960 960 960"
        width="14px"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M440-160v-487L216-423l-56-57 320-320 320 320-56 57-224-224v487h-80Z" />
      </svg>
    </button>
  );
}
 
export default function SummaryList({
  rows,
  showCheckbox = true,
  showActions = true,
  disableActions = false,
  selectedIds = [],
  deletingIds = [],
  onSelectionChange,
  onEdit,
  onDelete,
  onBulkDelete,
  bulkDeleteRequestToken = 0,
  externalTypeFilter,
  onEditScroll,
}: SummaryListProps) {
 
  const setUpdateSeatFlightId = useGlobalStore((s) => s.setUpdateSeatFlightId);
  const isManageOrderFlow = useIsManageOrderFlow();
  const pendingAdditionServices = useGlobalStore((s) => s.pendingAdditionServices);
  const pendingAdditionSeats = useGlobalStore((s) => s.pendingAdditionSeats);
  const retrieveOrderDetails = useGlobalStore((s) => s.retrieveOrderDetails);

  const [isDeletePopupOpen, setIsDeletePopupOpen] = useState(false);
  const [pendingDeleteRow, setPendingDeleteRow] = useState<DisplayRow | null>(null);
  const [deleteMode, setDeleteMode] = useState<"single" | "bulk">("single");
  const [bulkDeleteCount, setBulkDeleteCount] = useState(0);
  const [isConfirmDeleteLoading, setIsConfirmDeleteLoading] = useState(false);
  const { setActiveStep } = useGlobalStore.getState();
  const {
    serviceCatalogue,
    editAncillaryFromSummary,
    passengers,
    flightDetailsToLevelMap,
    flightDetailsMap,
  } = useAncillaryStore();
 
  const handleSeatEdit = (row: DisplayRow) => {
    const seatLevel = serviceCatalogue?.serviceTypeLevelMap?.Seats || "Segment";
    const allSeatFlights = flightDetailsToLevelMap?.[seatLevel] || [];

    if (!isManageOrderFlow) {
      setActiveStep(BookingStep.Seats);
    }

    // In manage-order, ancillary store passengers are empty — look up from retrieveOrderDetails.
    const matchingSeatPassenger = passengers.find((p) => p.id === row.passengerId) ?? (() => {
      const response = retrieveOrderDetails?.response || retrieveOrderDetails;
      const orderPassengers: any[] = response?.passengers ?? [];
      const rawPax = orderPassengers.find((p: any) => p.id === row.passengerId);
      return rawPax
        ? {
            id: rawPax.id,
            title: rawPax.identityDetails?.title || '',
            firstName: rawPax.identityDetails?.firstName || '',
            lastName: rawPax.identityDetails?.lastName || '',
            type: rawPax.passengerTypeCode || '',
            typeIndex: 0,
          }
        : {
            id: row.passengerId,
            title: '',
            firstName: '',
            lastName: '',
            type: '',
            typeIndex: 0,
          };
    })();

    editAncillaryFromSummary({
      serviceType: "Seats",
      flightDetails: allSeatFlights.length > 0
        ? allSeatFlights
        : [flightDetailsMap[String(row.flightId)]],
      passengers: [matchingSeatPassenger],
      serviceCategory: "",
      serviceBundle:undefined
    });
    setUpdateSeatFlightId(row.flightId);
  };
  const editServices = (service: Service) => {
    if (!isManageOrderFlow) {
      setActiveStep(BookingStep.Seats);
    }

    const serviceLevel = serviceCatalogue.serviceTypeLevelMap?.[service.type] ?? 'Segment';
    const flightList = flightDetailsToLevelMap[serviceLevel] || [];

    const resolvedFlights =
      serviceLevel === 'Bound'
        ? [
            flightList.find((f) => f.boundIndex === service.boundIndex) ??
              flightList[0],
          ]
        : [
            flightList.find(
              (f) =>
                f.flightId === service.flightId &&
                f.boundIndex === service.boundIndex,
            ) ??
              flightList.find((f) => f.flightId === service.flightId) ??
              flightList[0],
          ];

    const validFlights = resolvedFlights.filter(Boolean);

    // Last-resort: build a minimal BoundSegment directly from the service when the
    // level map doesn't contain the entry yet (e.g. manage-order catalogue still loading).
    const flightDetails =
      validFlights.length > 0
        ? validFlights
        : [
            {
              flightId: service.flightId,
              boundIndex: service.boundIndex,
              origin: '',
              destination: '',
              label: '',
              operatingAirlineCode: '',
              operatingAirline: '',
            },
          ];

    // In manage-order, ancillary store passengers are empty — look up the real passenger
    // from retrieveOrderDetails (same shape as Services.tsx passengersFromRetrieve).
    const matchingPassenger = passengers.find((pax) => pax.id === service.passengerId) ?? (() => {
      const response = retrieveOrderDetails?.response || retrieveOrderDetails;
      const orderPassengers: any[] = response?.passengers ?? [];
      const rawPax = orderPassengers.find((p: any) => p.id === service.passengerId);
      return rawPax
        ? {
            id: rawPax.id,
            title: rawPax.identityDetails?.title || '',
            firstName: rawPax.identityDetails?.firstName || '',
            lastName: rawPax.identityDetails?.lastName || '',
            type: rawPax.passengerTypeCode || '',
            typeIndex: 0,
          }
        : {
            id: service.passengerId,
            title: '',
            firstName: '',
            lastName: '',
            type: '',
            typeIndex: 0,
          };
    })();

    const serviceCategory =
      service.serviceCategory ||
      serviceCatalogue.serviceTypeCategoryMap?.[
        serviceCatalogue.serviceTypeLevelMap?.[service.type!] === "Bound"
          ? String(service.boundIndex)
          : service.flightId
      ]?.[service.type!]?.[0] ||
      '';

    editAncillaryFromSummary({
      serviceType: service.type!,
      flightDetails,
      passengers: [matchingPassenger],
      serviceCategory,
      serviceBundle:undefined
    });
  };
  const handleRowEdit = (row: DisplayRow) => {
    const isLocalManageOrderService =
      row.rowType === "service" &&
      (row.id.startsWith("pending-") ||
        pendingAdditionServices.some(
          (service) =>
            service.id === row.originalService?.id &&
            service.passengerId === row.passengerId &&
            service.flightId === row.flightId,
        ));
    const isLocalManageOrderSeat =
      row.rowType === "seat" &&
      ((row.seatId ?? "") === "" ||
        pendingAdditionSeats.some((s) => s.flightID === row.flightId));

    if (isManageOrderFlow && !isLocalManageOrderService && !isLocalManageOrderSeat) {
      return;
    }

    if (onEdit) {
      onEdit(row);
      onEditScroll?.();
      return;
    }
    if (row.rowType === "seat") {
      handleSeatEdit(row);
      onEditScroll?.();
    } else if (row.originalService) {
      editServices(row.originalService);
      onEditScroll?.();
    }
  };
 
  const executeRowDelete = async (row: DisplayRow) => {
    if (onDelete) {
      await onDelete(row);
      return;
    }
  };

// Pop-up Delete
  const openDeletePopup = (row: DisplayRow) => {
    setDeleteMode("single");
    setBulkDeleteCount(1);
    setPendingDeleteRow(row);
    setIsDeletePopupOpen(true);
  };
 
  const openBulkDeletePopup = () => {
    const selectedRows = rows.filter((row) => selectedIds.includes(row.id));
    if (selectedRows.length === 0) {
      return;
    }
 
    setDeleteMode("bulk");
    setBulkDeleteCount(selectedRows.length);
    setPendingDeleteRow(selectedRows[0] ?? null);
    setIsDeletePopupOpen(true);
  };
 
  const closeDeletePopup = () => {
    if (isConfirmDeleteLoading) {
      return;
    }
    setIsDeletePopupOpen(false);
    setPendingDeleteRow(null);
  };
 
  const confirmDelete = async () => {
    if (isConfirmDeleteLoading) {
      return;
    }
 
    if (deleteMode === "bulk") {
      if (!onBulkDelete || bulkDeleteCount === 0) {
        return;
      }
 
      setIsConfirmDeleteLoading(true);
      try {
        await onBulkDelete();
        setIsDeletePopupOpen(false);
        setPendingDeleteRow(null);
        setBulkDeleteCount(0);
      } finally {
        setIsConfirmDeleteLoading(false);
      }
      return;
    }
 
    if (!pendingDeleteRow) {
      return;
    }
 
    setIsConfirmDeleteLoading(true);
    try {
      await executeRowDelete(pendingDeleteRow);
      setIsDeletePopupOpen(false);
      setPendingDeleteRow(null);
      setBulkDeleteCount(0);
    } finally {
      setIsConfirmDeleteLoading(false);
    }
  };
 
  useEffect(() => {
    if (bulkDeleteRequestToken <= 0) {
      return;
    }
 
    openBulkDeletePopup();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bulkDeleteRequestToken]);
 
  useEffect(() => {
    if (!isDeletePopupOpen) {
      return;
    }
 
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeDeletePopup();
      }
    };
 
    window.addEventListener("keydown", handleEscape);
    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isDeletePopupOpen, isConfirmDeleteLoading]);
 
  // Convert text to title case (first letter of each word capitalized)
  const toTitleCase = (str: string) => {
    const titleCased = str
      .toLowerCase()
      .split(' ')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');

    // Preserve seat designators such as 31A, 12BC, etc.
    return titleCased.replace(/\b\d+[a-z]+\b/gi, (seat) => seat.toUpperCase());
  };
 
  const effectiveRows = rows;
 
  const [sortKey, setSortKey] = useState<SortKey | null>(null);
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [filteredRows, setFilteredRows] = useState<DisplayRow[]>(effectiveRows);
 
  const handleSort = (col: SortKey) => {
    if (sortKey === col) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(col);
      setSortDir("asc");
    }
  };
 
  const sortedRows = useMemo(() => {
    if (!sortKey) return filteredRows;
    return [...filteredRows].sort((a, b) => {
      const aVal = a[sortKey];
      const bVal = b[sortKey];
      let cmp = 0;
      if (typeof aVal === "number" && typeof bVal === "number") {
        cmp = aVal - bVal;
      } else {
        cmp = String(aVal).localeCompare(String(bVal));
      }
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [filteredRows, sortKey, sortDir]);
 
  const allSelected =
    sortedRows.length > 0 &&
    (sortedRows as DisplayRow[]).every((r) => selectedIds.includes(r.id));
 
  const handleSelectAll = () => {
    onSelectionChange?.(allSelected ? [] : sortedRows.map((r) => r.id));
  };
 
  const handleSelectRow = (id: string) => {
    onSelectionChange?.(
      selectedIds.includes(id)
        ? selectedIds.filter((s) => s !== id)
        : [...selectedIds, id],
    );
  };
 
  const columns = (
    <colgroup>
      <col className={styles.colName} />
      <col className={styles.colService} />
      <col className={styles.colCode} />
      <col className={styles.colBound} />
      <col className={styles.colFlight} />
      <col className={styles.colPrice} />
      {showActions && <col className={styles.colAction} />}
    </colgroup>
  );

  return (
    <div className={styles.tableShell}>
      {isDeletePopupOpen && pendingDeleteRow && (
        <div
          className={styles.deletePopupContainer}
          role="dialog"
          aria-modal="false"
          aria-labelledby="summary-delete-title"
        >
          <div className={styles.deletePopupCard}>
            <div className={styles.deleteIconBox} aria-hidden="true">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                height="28px"
                viewBox="0 -960 960 960"
                width="28px"
                fill="#C70039"
              >
                <path d="M280-120q-33 0-56.5-23.5T200-200v-520h-40v-80h200v-40h240v40h200v80h-40v520q0 33-23.5 56.5T680-120H280Zm400-600H280v520h400v-520ZM360-280h80v-360h-80v360Zm160 0h80v-360h-80v360Z" />
              </svg>
            </div>
            <p id="summary-delete-title" className={styles.deleteMessageText}>
              {"Are you sure you want to delete"}
              <br />
              {deleteMode === "bulk" && bulkDeleteCount > 1
                ? "all the items ?"
                : "the following item ?"}
            </p>
            {(deleteMode !== "bulk" || bulkDeleteCount === 1) && pendingDeleteRow && (
              <p className={styles.deleteDetailsText}>
                {pendingDeleteRow.serviceCategory} | {pendingDeleteRow.passengerName} | {pendingDeleteRow.boundSegment}
              </p>
            )}
            <div className={styles.deletePopupActions}>
              <Button
                variant="secondary"
                // className={styles.deletePopupCancelButton}
                onClick={closeDeletePopup}
                disabled={isConfirmDeleteLoading}
              >
                Cancel
                </Button>
  
              <Button
                variant="primary"
                onClick={confirmDelete}
                disabled={isConfirmDeleteLoading}
              >
                {isConfirmDeleteLoading ? "Deleting..." : "Delete"}
              </Button>
            </div>
          </div>
        </div>
      )}
      <div className={styles.tableHeaderWrapper}>
        <table className={styles.table}>
          {columns}
 
          {/* ── Header ── */}
          <thead>
          {/* ── Inline filter row ── */}
          <SummaryFilter
            rows={effectiveRows}
            showActions={showActions}
            onFilteredRowsChange={setFilteredRows}
            externalTypeFilter={externalTypeFilter}
          />
          <tr className={styles.headerRow}>
            <th className={styles.th} scope="col">
              <div className={styles.thNameCell}>
                {showCheckbox && (
                  <div className={styles.thCheckboxSlot}>
                    <input
                      type="checkbox"
                      className={styles.checkboxInput}
                      checked={allSelected}
                      onChange={handleSelectAll}
                      aria-label="Select all rows"
                    />
                  </div>
                )}
                <span>Name</span>
                <SortIcon
                  column="passengerName"
                  sortKey={sortKey}
                  sortDir={sortDir}
                  onSort={handleSort}
                />
              </div>
            </th>
            <th className={styles.th} scope="col">
              <div className = {styles.serviceHeading}>
                Service{" "}
                <div className={styles.sortButtonHeader}>
                  <SortIcon
                  column="serviceCategory"
                  sortKey={sortKey}
                  sortDir={sortDir}
                  onSort={handleSort}
                  />
                </div>
              </div>
             
            </th>
            <th className={styles.th} scope="col">
              <div className={styles.codeHeading}>
                    Type{" "}
                  <div className={styles.sortButtonHeader}>
                    <SortIcon
                      column="code"
                      sortKey={sortKey}
                      sortDir={sortDir}
                      onSort={handleSort}
                    />
                  </div>
              </div>
             
            </th>
            <th className={styles.th} scope="col">
              <div className = {styles.serviceHeading}>
                  Bound/Segment{" "}
                  <div className={styles.sortButtonHeader}>
                    <SortIcon
                    column="boundSegment"
                    sortKey={sortKey}
                    sortDir={sortDir}
                    onSort={handleSort}
                    />
 
                  </div>
               
              </div>
             
            </th>
            <th className={styles.th} scope="col">
              <div className={styles.flightHeading}>
                Flight{" "}
                <div className={styles.sortButtonHeader}>
                  <SortIcon
                  column="flight"
                  sortKey={sortKey}
                  sortDir={sortDir}
                  onSort={handleSort}
                  />
                </div>
               
              </div>
             
            </th>
            <th className={styles.th} scope="col">
              <div className = {styles.serviceHeading}>
                   Price{" "}
                   <div className={styles.sortButtonHeader}>
                      <SortIcon
                      column="price"
                      sortKey={sortKey}
                      sortDir={sortDir}
                      onSort={handleSort}
                       />
                    </div>
              </div>
             
            </th>
            {showActions && (
              <th className={styles.th} scope="col">
                Action
              </th>
            )}
          </tr>
        </thead>
        </table>
      </div>
      {/* ── Body ── */}
      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          {columns}
          <tbody>
          {sortedRows.length === 0 ? (
            <tr>
              <td colSpan={showActions ? 7 : 6} className={styles.emptyMessage}>
                {effectiveRows.length > 0
                  ? EMPTY_STATE_NO_FILTER_MATCH
                  : EMPTY_STATE_NO_DATA}
              </td>
            </tr>
          ) : (
            sortedRows.map((row) => {
              const isDeleting = deletingIds.includes(row.id);
              const isPaidRow = isPaidStatus(row.paymentStatus);
              const isLocalManageOrderService =
                row.rowType === "service" &&
                (row.id.startsWith("pending-") ||
                  pendingAdditionServices.some(
                    (service) =>
                      service.id === row.originalService?.id &&
                      service.passengerId === row.passengerId &&
                      service.flightId === row.flightId,
                  ));
              const isLocalManageOrderSeat =
                row.rowType === "seat" &&
                ((row.seatId ?? "") === "" ||
                  pendingAdditionSeats.some((s) => s.flightID === row.flightId));
              const isActionEnabled =
                !isManageOrderFlow || isLocalManageOrderService || isLocalManageOrderSeat;
              return (
                <tr
                  key={row.id}
                  className={`${styles.dataRow}${isDeleting ? ` ${styles.deletingRow}` : ""}`}
                >
                  {/* Checkbox + Name */}
                  <td className={styles.td}>
                    <div className={styles.tdNameCell}>
                      {showCheckbox && (
                        <div className={styles.checkboxSlot}>
                          {isDeleting ? (
                            <span
                              className={styles.spinner}
                              aria-label="Deleting…"
                            />
                          ) : (
                            <input
                              type="checkbox"
                              className={styles.checkboxInput}
                              checked={selectedIds.includes(row.id)}
                              onChange={() => handleSelectRow(row.id)}
                              aria-label={`Select ${row.passengerName}`}
                            />
                          )}
                        </div>
                      )}
                      <div className={styles.nameCell}>
                        <span className={styles.nameText}>
                          {row.passengerName}
                        </span>
                        <span className={styles.typeText}>
                          {row.passengerType}
                        </span>
                      </div>
                    </div>
                  </td>
 
                  {/* Service */}
                  <td className={styles.td}>
                    <div className={styles.serviceCell}>
                      <span className={styles.serviceCategoryText}>
                        {row.serviceCategory}
                      </span>
                      <span
                        className={styles.serviceNameText}
                        title={`${row.quantity > 1 ? `${row.quantity}x ` : ""}${toTitleCase(row.serviceName)}`}
                      >
                        {row.quantity > 1 ? `${row.quantity}x ` : ""}
                        {toTitleCase(row.serviceName)}
                      </span>
                    </div>
                  </td>
 
                  {/* Type */}
                  <td className={styles.td}>
                    {row.codeHref ? (
                      <a
                        href={row.codeHref}
                        className={styles.codeLink}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {toTitleCase(row.type)}
                      </a>
                    ) : (
                      <span className={styles.codeLink}>{toTitleCase(row.type)}</span>
                    )}
                  </td>
 
                  {/* Bound/Segment */}
                  <td className={styles.td}>
                    <span className={styles.boundPill}>{row.boundSegment}</span>
                  </td>
 
                  {/* Flight */}
                  <td className={`${styles.td} ${styles.flightText}`}>
                    {row.flight}
                  </td>
 
                  {/* Price */}
                  <td className={`${styles.td} ${isManageOrderFlow && !isPaidRow ? styles.pendingPrice : styles.priceText}`}>
                    {row.currency} {row.price.toFixed(2)}
                  </td>
 
                  {/* Actions */}
                  {showActions && (
                    <td className={styles.td}>
                      <div className={styles.actionsCell}>
                        {row.rowType!="service combo" && <button
                          type="button"
                          // disabled= {row.bundleId ? true : false}
                          className={styles.actionButton}
                          disabled={disableActions || !isActionEnabled}
                          onClick={() => handleRowEdit(row)}
                          aria-label={`Edit ${row.passengerName}`}
                        >
                          <Icon size="large" variant="edit" color="#666666" />
                        </button>
                        }
                       
                          <button
                            type="button"
                            className={styles.actionButton}
                            disabled={disableActions || isPaidRow || !isActionEnabled}
                            onClick={() => openDeletePopup(row)}
                            aria-label={`Delete ${row.passengerName}`}
                            title={
                              isPaidRow
                                ? 'Cannot delete purchased services'
                                : !isActionEnabled
                                  ? 'Only locally added services can be edited or deleted in Manage Order'
                                  : ''
                            }
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              height="14px"
                              viewBox="0 -960 960 960"
                              width="14px"
                              fill="#666666"
                              aria-hidden="true"
                            >
                              <path d="M280-120q-33 0-56.5-23.5T200-200v-520h-40v-80h200v-40h240v40h200v80h-40v520q0 33-23.5 56.5T680-120H280Zm400-600H280v520h400v-520ZM360-280h80v-360h-80v360Zm160 0h80v-360h-80v360ZM280-720v520-520Z" />
                            </svg>
                          </button>
                      </div>
                    </td>
                  )}
                </tr>
              );
            })
          )}
          </tbody>
        </table>
      </div>
    </div>
  );
}