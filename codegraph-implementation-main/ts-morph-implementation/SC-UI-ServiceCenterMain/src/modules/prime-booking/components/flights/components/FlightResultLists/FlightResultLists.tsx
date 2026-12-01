import React, { useState, useRef, useCallback, useMemo, useLayoutEffect, useEffect } from "react";
import ReactDOM from 'react-dom';
import * as styles from "./flightResultLists.css";
import { FlightData } from "./comonents/FlightData/FlightData";
import { FlightPriceData } from "./comonents/FlightPriceData/FlightPriceData";
import { FlightFarecard } from "./comonents/FlightFarecard/FlightFarecard";
import { Connection } from "../../models/FlightResultLists/flightData.models";
import { getCabinColumns, getPricesForFlight } from "../../utils";
import { useFlightResultsStore } from "../../store";
import {
  shouldHideFlight,
  shouldHideFlightByTimeWindow,
  shouldHideFlightByDuration,
  shouldHideFlightByArrivalTime,
} from "../../utils/flightFilter";
import {
  SortState,
  sortFlights,
} from "../../../../../../modules/prime-booking/components/flights/utils/sortUtils";
import { useGlobalStore } from "@/common/store/globalStore";
import { useUiLocked } from "@/common/store/store/globalStore";
import { useGlobalStore as useNewGlobalStore } from "@/common/store/store/globalStore";
import { Toaster, Button, Icon } from "@nevioservicecenter/design-system";
import { themeVars } from '@nevioservicecenter/design-system/theme';
import { clearCartErrorMessage } from "../../utils/one-shot-cart-utils";
import { useAutoExpandFarecard } from "../../hooks/useAutoExpandFarecard";
import { useSyncConnectionsWithStore, useSyncActiveIndex, useConnectionErrorCheck } from "../../hooks/useSyncConnections";
import { useCartErrorCallback } from "../../hooks/useCartErrorCallback";
import {
  getConnectionDisplayText
} from "../../utils/filter-operations";
import {getConnectionButtonStates, handleConnectionButtonClick} from "../../utils/connection-state-manager";
import { Sort } from "../FlightResultFilter/Sort";
import { FLIGHTS_TEST_IDS } from "../../utils/data-testids";
import { ComponentVisibilityWrapper } from "../../../visibility-wrapper/ComponentVisibilityWrapper";
import UI_KEY_Translation from "@/ui-key-translation.json";

export function FlightResultLists({
  connection,
  connections,
  connectionIndex = 0,
  onNavigateToPassenger,
  onConnectionsUpdate,
  selectedFilters,
  cabinHighlightInfo,
  stopFilterInfo,
  selectedTimeWindow,
  selectedArrivalTime,
  selectedDuration,
  selectedFareType,
  selectedPriceRange,
  sortState,
  onSortChange,
}: {
  connection: Connection;
  connections?: Connection[];
  connectionIndex?: number;
  onNavigateToPassenger?: () => void;
  onConnectionsUpdate?: (connections: Connection[]) => void;
  selectedFilters?: { stop?: string };
  cabinHighlightInfo?: any[];
  stopFilterInfo?: any[];
  selectedTimeWindow?: string[];
  selectedArrivalTime?: string[];
  selectedDuration?: string;
  selectedFareType?: string[];
  selectedPriceRange?: string;
  sortState?: SortState;
  onSortChange?: (state: SortState) => void;
}) {
  const { expandedRow, expandedColumn, setExpandedRow, setExpandedColumn } =
    useFlightResultsStore();
  const {
    activeConnectionIndex: globalActiveIndex,
    setActiveConnectionIndex,
    isCartOpen,
    flightSearchInfo,
    flightSearchInfoToken,
  } =
    useGlobalStore();
  const isUiLocked = useUiLocked();
  const isSidebarCollapsed = useNewGlobalStore((state) => state.isSidebarCollapsed);
  const [liveConnections, setLiveConnections] = useState<Connection[]>(
    connections || [connection],
  );
  const [activeIndex, setActiveIndex] = useState(globalActiveIndex);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [cartErrorMessage, setCartErrorMessage] = useState<string | null>(null);
  const [showInfoToaster, setShowInfoToaster] = useState<boolean>(false);
  const [searchInfoMessage, setSearchInfoMessage] = useState<string>('');
  const [activeTooltip, setActiveTooltip] = useState<{
    type: "price" | "flight";
    flightIndex: number;
    columnIndex?: number;
  } | null>(null);
  const [selectionPerConnection, setSelectionPerConnection] = useState<
    Record<number, { skuId: string; row: number; column: number }>>({});
  const [headerTooltip, setHeaderTooltip] = useState<{
    text: string;
    position: { top: number; left: number };
  } | null>(null);

  

  // Custom hooks for side effects
  useCartErrorCallback(setCartErrorMessage);
  useSyncActiveIndex(globalActiveIndex, setActiveIndex);
  useAutoExpandFarecard(
    liveConnections,
    activeIndex,
    expandedRow,
    expandedColumn,
    setExpandedRow,
    setExpandedColumn,
    setSelectionPerConnection
  );
  useSyncConnectionsWithStore(connections, setLiveConnections);
  useConnectionErrorCheck(liveConnections, activeIndex, setErrorMessage);

  useEffect(() => {
    if (!flightSearchInfo?.length) {
      setShowInfoToaster(false);
      setSearchInfoMessage('');
      return;
    }

    const nextInfoMessage = flightSearchInfo.find(
      (item: { message?: string }) => item?.message?.trim(),
    )?.message?.trim();

    if (!nextInfoMessage) {
      setShowInfoToaster(false);
      setSearchInfoMessage('');
      return;
    }

    setSearchInfoMessage(nextInfoMessage);
    setShowInfoToaster(true);
  }, [flightSearchInfo, flightSearchInfoToken]);

  

  const scrollContainersRef = useRef<(HTMLDivElement | null)[]>([]);
  const isSyncingRef = useRef(false);
  const rightCellRef = useRef<HTMLTableCellElement | null>(null);
  const tableRef = useRef<HTMLTableElement | null>(null);
  const [tableWidth, setTableWidth] = useState(0);

  useLayoutEffect(() => {
    const table = tableRef.current;
    if (!table) return;
    setTableWidth(table.offsetWidth);
    const observer = new ResizeObserver(() => setTableWidth(table.offsetWidth));
    observer.observe(table);
    return () => observer.disconnect();
  }, []);
 
  const [cellWidth, setCellWidth] = useState(0);
  const [scrollbarRect, setScrollbarRect] = useState<{ left: number; width: number } | null>(null);

  useLayoutEffect(() => {
    const element = rightCellRef.current;

    if (!element) return;

    const updateWidth = () => {
      setCellWidth(element.offsetWidth);
      const rect = element.getBoundingClientRect();
      setScrollbarRect({ left: rect.left, width: rect.width });
    };

    updateWidth();

    const resizeObserver = new ResizeObserver(() => {
      updateWidth();
    });

    resizeObserver.observe(element);

    return () => {
      resizeObserver.disconnect();
    };
  }, []);
  const handleConnectionUpdate = (updatedConnections: Connection[]) => {
    const connectionWithError = updatedConnections.find(
      (c) => (c as any).error,
    );
    if (connectionWithError) {
      const error = (connectionWithError as any).error;
      const errorMsg =
        error?.message || error?.toString() || "Flight search failed";
      setErrorMessage(errorMsg);
      setLiveConnections([...updatedConnections]);
      return;
    }
    setLiveConnections([...updatedConnections]);
    onConnectionsUpdate?.([...updatedConnections]);

    const { updateConnection } = useGlobalStore.getState();
    updatedConnections.forEach((conn, idx) => {
      updateConnection(idx, conn);
    });

    const nextConnectionWithNewData = updatedConnections.findIndex(
      (conn, idx) => {
        if (idx === activeIndex) return false;
        const hasResponse = conn.response && conn.response.length > 0;
        const hasNoSelection =
          !conn.selectedFlightId || conn.selectedFlightId.length === 0;
        return hasResponse && hasNoSelection;
      },
    );
    if (nextConnectionWithNewData !== -1) {
      if (expandedRow !== null && expandedColumn !== null) {
        setSelectionPerConnection((prev) => ({
          ...prev,
          [activeIndex]: {
            skuId: prev[activeIndex]?.skuId || "",
            row: expandedRow,
            column: expandedColumn,
          },
        }));
      }

      setActiveIndex(nextConnectionWithNewData);
      setActiveConnectionIndex(nextConnectionWithNewData);
      setExpandedRow(null);
      setExpandedColumn(null);
    }
  };

  const handleConnectionChange = (index: number) => {
    if (expandedRow !== null && expandedColumn !== null) {
      setSelectionPerConnection((prev) => ({
        ...prev,
        [activeIndex]: {
          skuId: prev[activeIndex]?.skuId || "",
          row: expandedRow,
          column: expandedColumn,
        },
      }));
    }
    setActiveIndex(index);
    setActiveConnectionIndex(index);
    const saved = selectionPerConnection[index];
    if (saved) {
      setExpandedRow(saved.row);
      setExpandedColumn(saved.column);
    } else {
      setExpandedRow(null);
      setExpandedColumn(null);
    }
  };

  const handleConnectionClick = (index: number) => {
    const newActiveIndex = handleConnectionButtonClick(
      liveConnections,
      index,
      activeIndex,
    );

    if (newActiveIndex === null) {
      return;
    }

    handleConnectionChange(newActiveIndex);
  };

  const renderConnectionBounds = () => {
    const buttonStates = getConnectionButtonStates(
      liveConnections,
      activeIndex,
    );

    const connectionButtons = liveConnections.length === 1 ? (
      <Button
        size="medium"
        variant="teritary"
        disabled={buttonStates[0]?.isDisabled || isUiLocked}
        onClick={() => handleConnectionClick(0)}
        style={{ fontWeight: 'bold' }}
      >
        {getConnectionDisplayText(
          liveConnections[0].origin,
          liveConnections[0].destination,
        )}
      </Button>
    ) : (
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        {buttonStates.map((state: any, index: number) => {
          const connection = liveConnections[index];
          const isActive = index === activeIndex;

          return (
            <React.Fragment key={index}>
              <Button
                size="medium"
                variant="teritary"
                disabled={state.isDisabled || isUiLocked}
                onClick={() => handleConnectionClick(index)}
                style={isActive ? { fontWeight: 'bold' } : { color: '#1A1A1AB3' }}
              >
                {getConnectionDisplayText(
                  connection.origin,
                  connection.destination,
                )}
              </Button>
              {index < liveConnections.length - 1 && (
                <Icon variant="arrowforward" />
              )}
            </React.Fragment>
          );
        })}
      </div>
    );

    return (
      <div className={styles.connectionBoundsRow}>
        <div className={styles.connectionBoundsLeft}>
          {connectionButtons}
        </div>
        {sortState && onSortChange && (
          <div className={styles.connectionBoundsSort}>
            <Sort sortState={sortState} onChange={onSortChange} disabled={isUiLocked} />
          </div>
        )}
      </div>
    );
  };



  const handleScroll = useCallback((sourceIndex: number) => {
    if (isSyncingRef.current) return;
    const source = scrollContainersRef.current[sourceIndex];
    if (!source) return;
    isSyncingRef.current = true;
    scrollContainersRef.current.forEach((el, i) => {
      if (el && i !== sourceIndex) el.scrollLeft = source.scrollLeft;
    });
    isSyncingRef.current = false;
  }, []);

  const setScrollRef = useCallback(
    (el: HTMLDivElement | null, index: number) => {
      scrollContainersRef.current[index] = el;
    },
    [],
  );

  const getDisplayedPriceForColumn = (
    flightIndex: number,
    columnIndex: number | null,
  ): string => {
    if (columnIndex === null) return "";

    const prices = getPricesForFlight(currentConnection, flightIndex);
    const originalPrice = prices[columnIndex] || "";

    if (!selectedPriceRange || !originalPrice) return originalPrice;

    const rangeParts = selectedPriceRange.split("-");
    if (rangeParts.length !== 2) return originalPrice;

    const minPrice = parseInt(rangeParts[0], 10);
    const maxPrice = parseInt(rangeParts[1], 10);

    if (isNaN(minPrice) || isNaN(maxPrice)) return originalPrice;

    const cabinColumns = getCabinColumns(currentConnection);
    const cabinClassName = cabinColumns[columnIndex];

    if (!cabinClassName) return originalPrice;

    const flight = currentConnection?.response?.[flightIndex];
    if (!flight?.cabins) return originalPrice;

    const pricesInRange: number[] = [];

    for (const cabin of flight.cabins) {
      if (cabin.cabinClass === cabinClassName && cabin.flightSKUs) {
        for (const sku of cabin.flightSKUs) {
          const totalPrice = sku?.prices?.totalPrices?.[0];
          if (totalPrice) {
            const price = totalPrice.totalFare;
            if (
              price &&
              typeof price === "number" &&
              price >= minPrice &&
              price <= maxPrice
            ) {
              pricesInRange.push(price);
            }
          }
        }
      }
    }

    if (pricesInRange.length === 0) {
      return "-";
    }

    const lowestPriceInRange = Math.min(...pricesInRange);
    return lowestPriceInRange.toLocaleString();
  };

  const currentConnection = liveConnections[activeIndex] || connection;
  const hasError = !!(currentConnection as any).error;

  const getDynamicHeaderInfo = () => {
    const boundNumber = activeIndex + 1;
    const origin = currentConnection?.origin || "";
    const destination = currentConnection?.destination || "";

    const firstFlight = currentConnection?.response?.[0];
    const firstSegment = firstFlight?.segments?.[0];

    const departureDay = firstSegment?.depatureFormatedDay || "";
    const departureDate = firstSegment?.depatureFormatedDate || "";
    const departureYear = firstSegment?.dateandTime?.split("T")?.[0]?.split("-")?.[0] || "";

    const monthNameMap: Record<string, string> = {
      Jan: "January",
      Feb: "February",
      Mar: "March",
      Apr: "April",
      May: "May",
      Jun: "June",
      Jul: "July",
      Aug: "August",
      Sep: "September",
      Sept: "September",
      Oct: "October",
      Nov: "November",
      Dec: "December",
    };

    const getFullMonthDate = (dateText: string): string =>
      dateText.replace(
        /\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)\b/g,
        (month) => monthNameMap[month] || month,
      );

    const routeInfo = `${origin?.toUpperCase() || ''} - ${destination?.toUpperCase() || ''}`;

    const dateInfo =
      departureDay && departureDate
        ? `${departureDay}, ${getFullMonthDate(departureDate)}`
        : departureDate
          ? getFullMonthDate(departureDate)
          : departureDay
            ? departureDay
            : "";

    const headerText = `Bound ${boundNumber} | ${routeInfo}${dateInfo ? ` | ${dateInfo}` : ""}`;
    return headerText;
  };

  const getFilteredFlightsWithIndices = () => {
    if (!currentConnection?.response) return [];

    const filteredWithIndices: Array<{ flight: any; originalIndex: number }> =
      [];

    currentConnection.response.forEach((flight, index) => {
      if (
        selectedFilters?.stop &&
        shouldHideFlight(flight, selectedFilters.stop)
      ) {
        return;
      }

      if (
        selectedTimeWindow && selectedTimeWindow.length > 0 &&
        !selectedTimeWindow.some((tw) => !shouldHideFlightByTimeWindow(flight, tw))
      ) {
        return;
      }

      if (
        selectedArrivalTime && selectedArrivalTime.length > 0 &&
        shouldHideFlightByArrivalTime(flight, selectedArrivalTime)
      ) {
        return;
      }

      if (
        selectedDuration &&
        shouldHideFlightByDuration(flight, selectedDuration)
      ) {
        return;
      }

      filteredWithIndices.push({ flight, originalIndex: index });
    });

    return filteredWithIndices;
  };

  const filteredFlightsWithIndices = (() => {
    const filtered = getFilteredFlightsWithIndices();
    const sortedFlights = sortFlights(
      filtered.map((f) => f.flight),
      sortState || { field: "bestmatch", direction: "asc" },
    );
    return sortedFlights.map((flight) => {
      const original = filtered.find((f) => f.flight === flight);
      return original ?? { flight, originalIndex: 0 };
    });
  })();
  const rowsCount = filteredFlightsWithIndices.length;
  const cabinColumns = getCabinColumns(currentConnection);
  const visibleCabinColumnIndices = useMemo(() => {
    const highlightedIndices = (cabinHighlightInfo || [])
      .filter((info) => info?.isHighlighted && typeof info?.columnIndex === "number")
      .map((info) => info.columnIndex)
      .sort((a, b) => a - b);

    if (highlightedIndices.length > 0) {
      return highlightedIndices;
    }

    return cabinColumns.map((_, index) => index);
  }, [cabinColumns, cabinHighlightInfo]);

  const visibleCabinColumns = visibleCabinColumnIndices.map(
    (columnIndex) => cabinColumns[columnIndex],
  );

  React.useEffect(() => {
    if (expandedColumn !== null && !visibleCabinColumnIndices.includes(expandedColumn)) {
      setExpandedRow(null);
      setExpandedColumn(null);
    }
  }, [visibleCabinColumnIndices, expandedColumn, setExpandedRow, setExpandedColumn]);

  React.useEffect(() => {
    if (
      expandedRow !== null &&
      !filteredFlightsWithIndices.some((f) => f.originalIndex === expandedRow)
    ) {
      setExpandedRow(null);
      setExpandedColumn(null);
    }
  }, [filteredFlightsWithIndices, expandedRow, setExpandedRow, setExpandedColumn]);

  const cabinTooltipByName = useMemo(() => {
    const cabinFilters = currentConnection?.filters?.cabin || [];
    return new Map(
      //change first option?.label to option?.value to display the code in ()
      cabinFilters.map((option: any) => [option?.label, option?.label]),
    );
  }, [currentConnection?.filters?.cabin]);

  

  const rows = Array.from({ length: rowsCount }, (_, index) => index);

  const isLocked = expandedRow !== null;

  const columnCount = visibleCabinColumns.length;
  const bothSidebarsOpen = !isSidebarCollapsed && isCartOpen;
  const eitherSidebarOpen = !isSidebarCollapsed || isCartOpen;
  const MIN_COLUMN_WIDTH = 180;
  const VISIBLE_COLUMNS = bothSidebarsOpen ? 2 : isCartOpen ? 2 : !isSidebarCollapsed ? 3 : 4;
  const PRICE_COLUMN_WIDTH = Math.min(350, Math.max(238, Math.round(tableWidth * 0.18)));
  const LEFT_COL_MIN_PX = 420;
  const leftColumnWidth = 'auto';
  const rightColumnWidth =
    columnCount >= 1 && tableWidth > 0
      ? `${Math.max(0, Math.min(Math.min(columnCount, 4) * PRICE_COLUMN_WIDTH, tableWidth - LEFT_COL_MIN_PX))}px`
      : undefined;
  const LEFT_COL_MIN_WIDTH = `${LEFT_COL_MIN_PX}px`;
  const shouldEnableScroll = columnCount > VISIBLE_COLUMNS;
  const colWidth = (cellWidth || VISIBLE_COLUMNS * MIN_COLUMN_WIDTH) / VISIBLE_COLUMNS;
  const innerContentStyle: React.CSSProperties = shouldEnableScroll
    ? { minWidth: `${columnCount * colWidth}px`, width: `${columnCount * colWidth}px` }
    : { width: '100%' };
  const dynamicStyle = { overflowX: 'auto' as const, scrollbarWidth: 'none' as const };
  const leftColumnStyle = { width: leftColumnWidth, minWidth: LEFT_COL_MIN_WIDTH };
  const toasterVariant = flightSearchInfo?.some((item: { message?: string; type?: string }) => {
    const normalizedMessage = item?.message?.trim().toLowerCase() || '';
    const normalizedType = item?.type?.trim().toLowerCase() || '';
    return normalizedMessage.includes('promo code not applicable') || normalizedType.includes('not_applicable');
  })
    ? 'error'
    : 'success';

  return (
    <ComponentVisibilityWrapper
      type="component"
      featureUI_ID={UI_KEY_Translation.features.createOrder}
      componentUI_ID={UI_KEY_Translation.components.flightResult}
      defaultVisible={true}
      defaultEnable={true}
    >
    <div className={styles.flightResultsContainer}>
      <Toaster
        variant={toasterVariant}
        content={searchInfoMessage}
        position="top-right"
        timer={5000}
        showToaster={showInfoToaster}
        onClose={() => {
          setShowInfoToaster(false);
          setSearchInfoMessage('');
        }}
      />
      {errorMessage && (
        <Toaster
          content={errorMessage}
          variant="error"
          onClose={() => setErrorMessage(null)}
        />
      )}
      {cartErrorMessage && (
        <Toaster
          content={cartErrorMessage}
          variant="error"
          onClose={() => {
            setCartErrorMessage(null);
            clearCartErrorMessage();
          }}
        />
      )}

      {hasError ? (
        <div
          style={{
            padding: "40px",
            textAlign: "center",
            fontSize: "16px",
            color: "#d32f2f",
          }}
        >
          <div>
            {(currentConnection as any).error?.message ||
              "An error occurred while searching for flights"}
          </div>
        </div>
      ) : (
        <>
          <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'center' }}>
            {renderConnectionBounds()}
          </div>
          <table className={styles.mainTable} ref={tableRef}>
            <thead>
              <tr>
                <th className={styles.leftHeaderCell} style={leftColumnStyle}>
                  {getDynamicHeaderInfo()}
                </th>
                <th className={styles.rightHeaderCell} ref={rightCellRef} style={{ width: rightColumnWidth }}>
                  <div
                    className={
                      isLocked
                        ? styles.rightScrollContainerLocked
                        : styles.rightScrollContainer
                    }
                    style={dynamicStyle}
                    ref={(el) => setScrollRef(el, 0)}
                    onScroll={() => handleScroll(0)}
                  >
                    <div className={styles.priceHeaderContainer} style={innerContentStyle}>
                      {visibleCabinColumns.map((cabinName, index) => {
                        const originalColumnIndex = visibleCabinColumnIndices[index];
                        const isHighlighted = cabinHighlightInfo?.some(
                          (info) =>
                            info.columnIndex === originalColumnIndex && info.isHighlighted,
                        );
                        const columnClass = isHighlighted
                          ? `${styles.priceHeaderColumn} ${styles.priceHeaderColumnHighlighted}`
                          : styles.priceHeaderColumn;

                        const cabinTooltip =
                          cabinTooltipByName.get(cabinName) || cabinName;

                        return (
                          <div key={originalColumnIndex} className={columnClass}>
                            <span
                              className={styles.priceHeaderColumnName}
                              style={columnCount > VISIBLE_COLUMNS ? { transform: 'translateX(-16px)', display: 'inline-block' } : undefined}
                              onMouseEnter={(e) => {
                                const rect = (e.target as HTMLElement).getBoundingClientRect();
                                setHeaderTooltip({
                                  text: cabinTooltip,
                                  position: {
                                    top: rect.bottom + 8,
                                    left: rect.left + rect.width / 2,
                                  },
                                });
                              }}
                              onMouseLeave={() => setHeaderTooltip(null)}
                            >
                              {cabinName}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ height: '4px' }} />
              {rows.map((rowIndex) => {
                // const isLastRow = rowIndex === rows.length - 1;
                const scrollClass = isLocked
                  ? styles.rightScrollContainerLocked
                  // : isLastRow
                  //   ? styles.rightScrollContainerWithBar
                    : styles.rightScrollContainer;
                const originalFlightIndex =
                  filteredFlightsWithIndices[rowIndex]?.originalIndex ??
                  rowIndex;
                const isExpanded = expandedRow === originalFlightIndex;
                return (
                  <React.Fragment key={rowIndex}>
                    <tr className={styles.tableRows}>
                      <td className={styles.leftBodyCell} style={leftColumnStyle}>
                        <FlightData
                          connection={currentConnection}
                          flightIndex={originalFlightIndex}
                          connections={liveConnections}
                          activeConnectionIndex={activeIndex}
                          activeTooltip={activeTooltip}
                          onTooltipChange={setActiveTooltip}
                          isCartOpen={isCartOpen}
                          columnCount={columnCount}
                          tableWidth={tableWidth}
                        />
                      </td>
                      <td className={styles.rightBodyCell}>
                        <div
                          className={scrollClass}
                          style={dynamicStyle}
                          ref={(el) => setScrollRef(el, rowIndex + 1)}
                          onScroll={() => handleScroll(rowIndex + 1)}
                        >
                          <div style={innerContentStyle}>
                            <FlightPriceData
                            connection={currentConnection}
                            flightIndex={originalFlightIndex}
                            connections={liveConnections}
                            activeConnectionIndex={activeIndex}
                            selectedPriceRange={selectedPriceRange}
                            selectedFareType={selectedFareType}
                            visibleColumnIndices={visibleCabinColumnIndices}
                            columnCount={columnCount}
                            activeTooltip={activeTooltip}
                            onTooltipChange={setActiveTooltip}
                          />
                          </div>
                        </div>
                      </td>
                    </tr>
                    <tr
                      className={
                        isExpanded
                          ? styles.farecardRowVisible
                          : styles.farecardRowHidden
                      }
                    >
                      <td colSpan={2} className={styles.farecardCell}>
                        <FlightFarecard
                          selectedColumn={expandedColumn}
                          connection={currentConnection}
                          connections={liveConnections}
                          flightIndex={originalFlightIndex}
                          connectionIndex={activeIndex}
                          savedSkuId={
                            selectionPerConnection[activeIndex]?.skuId
                          }
                          onSkuSelected={(skuId) => {
                            setSelectionPerConnection((prev) => ({
                              ...prev,
                              [activeIndex]: {
                                skuId,
                                row: originalFlightIndex,
                                column: expandedColumn ?? 0,
                              },
                            }));
                          }}
                          onColumnChange={(columnIndex) => {
                            setExpandedColumn(columnIndex);
                            setSelectionPerConnection((prev) => ({
                              ...prev,
                              [activeIndex]: {
                                ...prev[activeIndex],
                                column: columnIndex,
                              },
                            }));
                          }}
                          onClose={() => {
                            setExpandedRow(null);
                            setExpandedColumn(null);
                          }}
                          onConnectionUpdate={handleConnectionUpdate}
                          onNavigateToPassenger={onNavigateToPassenger}
                          filterFareType={selectedFareType || []}
                          selectedPriceRange={selectedPriceRange || ""}
                          displayedPrice={getDisplayedPriceForColumn(
                            originalFlightIndex,
                            expandedColumn,
                          )}
                        />
                      </td>
                    </tr>
                  </React.Fragment>
                );
              })}
            </tbody>
            {shouldEnableScroll && scrollbarRect && typeof document !== 'undefined' && ReactDOM.createPortal(
              <div
                className={styles.fixedScrollbarStrip}
                style={{ left: scrollbarRect.left, width: scrollbarRect.width }}
                ref={(el) => { scrollContainersRef.current['scrollbar' as any] = el; }}
                onScroll={(e) => {
                  if (isSyncingRef.current) return;
                  isSyncingRef.current = true;
                  const scrollLeft = (e.target as HTMLDivElement).scrollLeft;
                  scrollContainersRef.current.forEach((el) => { if (el) el.scrollLeft = scrollLeft; });
                  isSyncingRef.current = false;
                }}
              >
                <div
                  className={styles.scrollbarContentSpacer}
                  style={{ '--scrollbar-content-width': `${columnCount * (colWidth ?? MIN_COLUMN_WIDTH)}px` } as React.CSSProperties}
                />
              </div>,
              document.body
            )}
          </table>
        </>
      )}

      {/* Header Tooltip Portal */}
      {headerTooltip && typeof document !== 'undefined' && ReactDOM.createPortal(
        <div
          style={{
            position: 'fixed',
            top: `${headerTooltip.position.top}px`,
            left: `${headerTooltip.position.left}px`,
            transform: 'translateX(-50%)',
            backgroundColor: '#1A1A1A',
            color: '#FFFFFF',
            padding: '8px 12px',
            borderRadius: '6px',
            fontSize: '12px',
            whiteSpace: 'nowrap',
            zIndex: 9999,
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.2)',
            pointerEvents: 'none',
          }}
        >
          {headerTooltip.text}
        </div>,
        document.body
      )}
      </div>
    </ComponentVisibilityWrapper>
  );
}