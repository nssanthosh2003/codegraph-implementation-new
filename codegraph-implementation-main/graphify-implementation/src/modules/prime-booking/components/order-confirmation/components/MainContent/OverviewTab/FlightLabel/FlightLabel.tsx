import React from 'react';
import type { FlightLabelProps } from '../../../../types';
import * as styles from './FlightLabel.css';

export function FlightLabel({
  departureCode,
  arrivalCode,
  segmentNumber,
  departureTime,
  arrivalTime,
  flightNumber,
  terminal,
  servicesCount,
  isNextDay
}: FlightLabelProps) {
  return (
    <div className={styles.segmentHeader}>
      <div className={styles.segmentRouteContainer}>
        <span className={styles.segmentRouteCodes}>
          {departureCode} - {arrivalCode} | Segment {segmentNumber}
        </span>
        <span className={styles.segmentSeparator}>•</span>
        <span className={styles.segmentTimes}>
          {departureTime} → {arrivalTime}{isNextDay && <span className={styles.stopOverNumber}>+1</span>}
        </span>
        <span className={styles.segmentSeparator}>•</span>
        <span className={styles.segmentFlightNumber}>
          {flightNumber}
        </span>
        {terminal && (
          <>
            <span className={styles.segmentSeparator}>•</span>
            <span className={styles.segmentFlightNumber}>
              Terminal {terminal}
            </span>
          </>
        )}
      </div>
      <div className={styles.segmentFareContainer}>
        <div className={styles.servicesCountBadge}>
          <span>{servicesCount.toString().padStart(2, '0')} services</span>
        </div>
      </div>
    </div>
  );
}
