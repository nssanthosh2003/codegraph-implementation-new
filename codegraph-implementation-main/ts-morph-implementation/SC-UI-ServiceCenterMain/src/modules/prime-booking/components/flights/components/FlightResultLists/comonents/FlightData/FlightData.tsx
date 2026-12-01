import React from "react";
import * as styles from "./flightData.css";
import { Connection } from "../../../../models/FlightResultLists/flightData.models";
import { getStopsInfo } from "../../../../utils";
import { FlightStops } from "./FlightStops";
import { extractOperatorInfo, extractDepartureInfo, extractArrivalInfo, } from "../../../../utils/flightDataFormatters";
import { FLIGHTS_TEST_IDS } from "../../../../utils/data-testids";

export function FlightData({
  connection,
  flightIndex,
  connections,
  activeConnectionIndex = 0,
  activeTooltip,
  onTooltipChange,
  isCartOpen = false,
  columnCount,
  tableWidth,
}: {
  connection: Connection;
  flightIndex: number;
  connections?: Connection[];
  activeConnectionIndex?: number;
  activeTooltip?: {
    type: "price" | "flight";
    flightIndex: number;
    columnIndex?: number;
  } | null;
  onTooltipChange?: (
    tooltip: {
      type: "price" | "flight";
      flightIndex: number;
      columnIndex?: number;
    } | null,
  ) => void;
  isCartOpen?: boolean;
  columnCount?: number;
  tableWidth?: number;
}) {
  const targetConnection = connections?.[activeConnectionIndex] || connection;
  const flight = targetConnection.response[flightIndex];

  if (!flight) return null;

  const firstSegment = flight?.segments?.[0];
  const lastSegment = flight?.segments?.[flight?.segments?.length - 1];

  const departure = extractDepartureInfo(firstSegment);
  const arrival = extractArrivalInfo(lastSegment);
  const daysIndication = flight?.daysIndication;
  const { allOperatorNames, allOperatorCodesWithNumbers } = extractOperatorInfo(
    flight?.segments || [],
  );
  const pairs = allOperatorCodesWithNumbers.reduce<string[]>((acc, code, i) => {
    if (i % 2 === 0) acc.push(code);
    else acc[acc.length - 1] += `, ${code}`;
    return acc;
  }, []);
  const stopsInfo = getStopsInfo(targetConnection, flightIndex);

  const isSpacious = columnCount !== undefined && columnCount <= 2;
  const isLargeScreen = (tableWidth ?? 0) > 1200;
  const isWideWithManyCabins = isLargeScreen && columnCount !== undefined && columnCount >= 3;

  const allNonStop = (targetConnection.response || []).every(f => (f?.segments?.length ?? 0) <= 1);

  return (
    <div
      className={styles.flightDataContainer}
      data-testid={FLIGHTS_TEST_IDS.flightData.container(flightIndex)}
    >
      <div
        className={styles.routeGroup}
        style={
          isWideWithManyCabins
            ? { minWidth: '780px', maxWidth: '1080px' }
            : isSpacious
            ? { maxWidth: '1600px' }
            : undefined
        }
      >
      <div className={styles.departureInfo}>
        <div style={{ whiteSpace: 'nowrap' }}>
          <span className={styles.timeText} data-testid={FLIGHTS_TEST_IDS.flightData.departureTime(flightIndex)}>{departure.time}</span>
          <span className={styles.verticalSeparator}>|</span>
          <span className={styles.dateText} data-testid={FLIGHTS_TEST_IDS.flightData.departureDate(flightIndex)}>{departure.date}</span>
        </div>
        <div className={styles.airportCodedeparture} data-testid={FLIGHTS_TEST_IDS.flightData.departureAirport(flightIndex)}>{departure.code}</div>
      </div>

      <div
        className={`${styles.durationInfo} ${styles.tooltipEscapeContainer}`}
      >
        <FlightStops
          stoppingStations={stopsInfo.stoppingStations}
          stops={stopsInfo.stops}
          flightOption={flight}
          flightIndex={flightIndex}
          activeTooltip={activeTooltip}
          onTooltipChange={onTooltipChange}
        />
      </div>

      <div className={styles.arrivalInfo}>
        <div className={styles.arrivalcode}>
          <div style={{ whiteSpace: 'nowrap' }}>
            <span className={styles.timeText} data-testid={FLIGHTS_TEST_IDS.flightData.arrivalTime(flightIndex)}>{arrival.time}</span>
            <span className={styles.verticalSeparator}>|</span>
            <span style={{ display: 'inline-block', position: 'relative' }}>
              <span className={styles.dateText} data-testid={FLIGHTS_TEST_IDS.flightData.arrivalDate(flightIndex)}>{arrival.date}</span>
              {daysIndication && (
                <span className={styles.daysIndicationText}>{daysIndication}</span>
              )}
            </span>
          </div>
          <div className={styles.airportCodearrival} data-testid={FLIGHTS_TEST_IDS.flightData.arrivalAirport(flightIndex)}>{arrival.code}</div>
        </div>
      </div>
      </div>

      <div
        className={styles.operatorInfo}
        style={{
          ...(isCartOpen ? { maxWidth: '140px' } : {}),
          ...(isSpacious && !isWideWithManyCabins ? {
            flex: columnCount === 2 ? '0 0 220px' : '0 0 320px',
            padding: '0 40px',
            marginLeft: columnCount === 2 ? '16px' : '40px',
            alignItems: 'center',
          } : {}),
          ...(allNonStop ? { marginLeft: '51px', padding: '0 50px' } : {}),
          ...(!isWideWithManyCabins && isLargeScreen ? { marginLeft: '70px' } : {}),
          ...(isWideWithManyCabins ? { flex: '0 0 240px', marginLeft: '0' } : {}),
        }}
        data-testid={FLIGHTS_TEST_IDS.flightData.airline(flightIndex)}
      >
        <div 
          className={styles.operatorName} 
          title={allOperatorNames}
          style={isSpacious ? { textAlign: 'left' } : undefined}
        >
          {allOperatorNames}
        </div>
        <div
          className={styles.operatorDetails}
          title={allOperatorCodesWithNumbers.join(', ')}
          data-testid={FLIGHTS_TEST_IDS.flightData.flightNumber(flightIndex)}
          style={isSpacious ? { textAlign: 'left' } : undefined}
        >
          {allOperatorCodesWithNumbers.join(', ')}
        </div>
      </div>
    </div>
  );
}