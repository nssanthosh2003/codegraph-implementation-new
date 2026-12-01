import React, { useMemo } from "react";
import * as styles from "./flightPriceData.css";
import { Connection } from "../../../../models/FlightResultLists/flightData.models";
import { getPricesForFlight, getSeatsLeftForFlight } from "../../../../utils";
import { getPassengerPriceRangesFromUnitPrices } from "../../../../utils/passenger-price-utils";
import { useFlightResultsStore } from "../../../../store";
import { useFlightSearchStore } from "../../../flight-search/stores/store";
import { Icon } from "@nevioservicecenter/design-system";
import { useUiLocked } from "@/common/store/store/globalStore";
import { usePricePopup } from "../../../../hooks/usePricePopup";
import {
  formatPricesWithCurrency,
  hasLowestFareIndication as checkLowestFare,
} from "../../../../utils/priceFormatters";
import { FLIGHTS_TEST_IDS } from "../../../../utils/data-testids";
import { FloatingPortal } from "@floating-ui/react";

function PriceInfoPopup({
  flightIndex,
  columnIndex,
  targetConnection,
  priceData,
}: {
  flightIndex: number;
  columnIndex: number;
  targetConnection: Connection;
  priceData?: {
    promoApplied?: boolean;
    promoReasonCode?: string | null;
  };
}) {
  const { isOpen, setIsOpen, refs, floatingStyles, placement, getReferenceProps, getFloatingProps } = usePricePopup();

  const passengerPriceRanges = useMemo(
    () => getPassengerPriceRangesFromUnitPrices(targetConnection, flightIndex, columnIndex),
    [targetConnection, flightIndex, columnIndex],
  );

  const popupStyle = placement === 'left' ? styles.popupContentLeftAligned : styles.popupContentRightAligned;

  return (
    <>
      <div
        ref={refs.setReference}
        className={styles.infoIconTrigger}
        data-testid={FLIGHTS_TEST_IDS.flightPriceData.infoIcon(flightIndex, columnIndex)}
        {...getReferenceProps()}
      >
        <Icon variant="info" color="#666666" size="small" />
      </div>

      {isOpen && (
        <FloatingPortal>
          <div
            ref={refs.setFloating}
            style={{ ...floatingStyles, zIndex: 1000000 }}
            data-testid={FLIGHTS_TEST_IDS.flightPriceData.popup(flightIndex, columnIndex)}
            {...getFloatingProps()}
          >
            <div className={popupStyle}>
              <div className={styles.popupHeader}>
                <div className={styles.popupTitle}>Price</div>
                <button
                  className={styles.closeButton}
                  onClick={() => setIsOpen(false)}
                  data-testid={FLIGHTS_TEST_IDS.flightPriceData.popupClose(flightIndex, columnIndex)}
                >
                  <Icon variant="closeblack" size="xtrasmall" />
                </button>
              </div>
              <div className={styles.popupBody}>
                {priceData?.promoApplied && priceData?.promoReasonCode && (
                  <div className={styles.promoBadge}>
                    <Icon variant="percent_discount" size="large" color="#913FC9" />
                    <span className={styles.promoBadgeText}>{priceData.promoReasonCode} Applied</span>
                  </div>
                )}
                {passengerPriceRanges.length > 0 ? (
                  passengerPriceRanges.map((passenger, idx) => (
                    <div
                      key={idx}
                      className={styles.passengerRow}
                      data-testid={FLIGHTS_TEST_IDS.flightPriceData.passengerPrice(flightIndex, columnIndex, idx)}
                    >
                      <div className={styles.passengerInfo}>
                        {passenger.count} {passenger.displayName}
                      </div>
                      <div className={styles.priceRange}>{passenger.formattedPriceRange}</div>
                    </div>
                  ))
                ) : (
                  <div className={styles.passengerRow}>
                    <div className={styles.passengerInfo}>No pricing data available</div>
                  </div>
                )}
              </div>
            </div>
          </div>
          </FloatingPortal>
        )}
    </>
  );
}

export function FlightPriceData({
  connection,
  flightIndex,
  connections,
  activeConnectionIndex = 0,
  selectedPriceRange,
  expandedColumn,
  expandedRow,
  selectedFareType,
  visibleColumnIndices,
  columnCount = 1,
}: {
  connection: Connection;
  flightIndex: number;
  connections?: Connection[];
  activeConnectionIndex?: number;
  selectedPriceRange?: string;
  expandedColumn?: number | null;
  expandedRow?: number | null;
  selectedFareType?: string[];
  visibleColumnIndices?: number[];
  columnCount?: number;
  activeTooltip?: {
    type: 'price' | 'flight';
    flightIndex: number;
    columnIndex?: number;
  } | null;
  onTooltipChange?: (
    tooltip: {
      type: 'price' | 'flight';
      flightIndex: number;
      columnIndex?: number;
    } | null,
  ) => void;
}) {
  const targetConnection = connections?.[activeConnectionIndex] || connection;

  const prices = getPricesForFlight(targetConnection, flightIndex);
  const seatsLeft = getSeatsLeftForFlight(targetConnection, flightIndex);
  const { handlePriceClick } = useFlightResultsStore();
  const isUiLocked = useUiLocked();
  const { flightSearch, additionalPassengers } = useFlightSearchStore();
  const totalPax = flightSearch.count + additionalPassengers.reduce((sum, p) => sum + p.count, 0);

  const formattedPricesWithCurrency = useMemo(
    () =>
      formatPricesWithCurrency(
        targetConnection,
        flightIndex,
        prices,
        selectedPriceRange,
        selectedFareType,
      ),
    [targetConnection, flightIndex, prices, selectedPriceRange, selectedFareType],
  );

  const hasLowestFareIndication = (cabinIndex: number) =>
    checkLowestFare(targetConnection, flightIndex, cabinIndex);

  const columnsToDisplay =
    visibleColumnIndices && visibleColumnIndices.length > 0
      ? visibleColumnIndices
      : formattedPricesWithCurrency.map((_, index) => index);

  return (
    <div className={styles.flightPriceContainer}>
      {columnsToDisplay.map((columnIndex) => {
        const priceData = formattedPricesWithCurrency[columnIndex];
        const hasValidAmount =
          !!priceData &&
          typeof priceData.amount === 'string' &&
          priceData.amount.trim() !== '' &&
          priceData.amount !== '-';
        const hasValidRawPrice =
          !!priceData &&
          typeof priceData.rawPrice === 'string' &&
          priceData.rawPrice.trim() !== '' &&
          priceData.rawPrice !== '-';
        const isUnavailable = !priceData || (!hasValidAmount && !hasValidRawPrice);
        const isClickable = !isUnavailable && priceData.isInRange !== false && !isUiLocked;

        const seatCount = seatsLeft[columnIndex] || 0;
        const showSeatsLeft = !isUnavailable && seatCount > 0 && seatCount < 9;
        const { hasLowest, currencySymbol } = hasLowestFareIndication(columnIndex);

        return (
          <div
            key={columnIndex}
            className={`${styles.priceColumn} ${isClickable ? styles.clickableColumn : styles.disabledColumn}`}
            onClick={isClickable ? () => handlePriceClick(flightIndex, columnIndex) : undefined}
            aria-disabled={!isClickable}
            data-testid={FLIGHTS_TEST_IDS.flightPriceData.priceColumn(flightIndex, columnIndex)}
          >
            {priceData?.promoApplied && !isUnavailable && (
              <span className={styles.percentage}>
                <Icon variant="percent" size="large" color="#ffffff" />
              </span>
            )}
            <div
              className={styles.priceWrapper}
              
            >
              <div
                className={styles.priceWithTooltip}
                style={columnCount > 3 ? { transform: 'translateX(-16px)' } : undefined}
              >
                <div
                  className={styles.priceValue}
                  data-testid={FLIGHTS_TEST_IDS.flightPriceData.price(flightIndex, columnIndex)}
                >
                  <div className={styles.priceRow}>
                    <span className={styles.priceText}>
                      {isUnavailable
                        ? '-'
                        : priceData.symbol && priceData.amount
                          ? `From ${priceData.symbol} ${priceData.amount}`
                          : priceData.rawPrice}
                    </span>

                    {priceData?.currencyCode && !isUnavailable && (
                      <div className={styles.infoIconContainer}>
                        <PriceInfoPopup
                          flightIndex={flightIndex}
                          columnIndex={columnIndex}
                          targetConnection={targetConnection}
                          priceData={priceData}
                        />
                      </div>
                    )}
                  </div>
                  {!isUnavailable &&
                    priceData.hasDiscount &&
                    priceData.originalSymbol &&
                    priceData.originalAmount && (
                      <span className={styles.originalPrice}>
                        {priceData.originalSymbol} {priceData.originalAmount}
                      </span>
                    )}
                  {!isUnavailable && <span className={styles.paxLabel}>Price for {totalPax} Pax</span>}
                </div>
              </div>
              {hasLowest && !isUnavailable && currencySymbol && (
                <div
                  className={showSeatsLeft ? styles.currencyIconWithSeats : styles.currencyIcon}
                  title="Lowest Fare"
                  data-testid={FLIGHTS_TEST_IDS.flightPriceData.lowestFareIndicator(
                    flightIndex,
                    columnIndex,
                  )}
                >
                  <Icon variant="ordertag" width="9.65px" height="9.65px" />
                  <Icon variant="arrowdown" size="small" />
                </div>
              )}
              {showSeatsLeft && (
                <div className={styles.seatCountBox} title="Seats Left">
                  <Icon variant="seat" size="small" />
                  <span className={styles.seatNumber}>{seatCount}</span>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
