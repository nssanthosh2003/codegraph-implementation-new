import React from 'react';
import { Icon } from '@nevioservicecenter/design-system';
import * as styles from './flightTooltip.css';
import {
  SegmentLeg,
  LegPoint,
  TECHNICAL_STOP_LABEL,
  FLIGHT_CHANGE_REQUIRED_LABEL,
} from '../../../../utils';

interface FlightTimelineLegProps {
  leg: SegmentLeg;
  operatorText: string;
  showStartDot: boolean;
  showEndDot: boolean;
}

function renderPointRow(point: LegPoint, showDot: boolean, dotStyle?: React.CSSProperties) {
  return (
    <div className={styles.timelineRow}>
      <div className={styles.timeColumn}>
        <span className={styles.timelinTime}>{point.time}</span>
      </div>
      <div className={styles.timelineIndicator} style={{ zIndex: 2 }}>
        {showDot && <div className={styles.timelineDot} style={dotStyle} />}
      </div>
      <div className={styles.locationDetails}>
        <div className={styles.locationRow}>
          <span className={styles.timelineLocationCode}>{point.code}</span>
          <span className={styles.airportName}>
            {point.airport} Airport, {point.country}
            {point.terminal && `, ${point.terminal}`}
          </span>
        </div>
      </div>
    </div>
  );
}

export function FlightTimelineLeg({
  leg,
  operatorText,
  showStartDot,
  showEndDot,
}: FlightTimelineLegProps) {
  const { stop } = leg;
  const stopDuration = stop?.duration ?? '';

  return (
    <>
      <div className={styles.timelineLeg}>
        <div className={styles.timelineLegLine} />
        {renderPointRow(leg.departure, showStartDot)}

        <div className={styles.timelineRow}>
          <div className={styles.timeColumn}>
            <span className={styles.operatorInfo}>{leg.duration}</span>
          </div>
          <div className={styles.timelineIndicator} />
          <div className={styles.operatorDetails}>
            <span className={styles.operatorInfo}>{operatorText}</span>
          </div>
        </div>

        {renderPointRow(leg.arrival, showEndDot, { marginTop: '8px' })}
      </div>

      {stop && (
        <div className={styles.timelineRow}>
          <div className={styles.timeColumn}></div>
          <div className={styles.timelineIndicator} />
          <div className={styles.locationDetails}>
            <div className={styles.layoverSection}>
              <div className={styles.layoverIconWrapper}>
                <Icon size="medium" testId="icon-technical-stop" variant="timer" />
              </div>
              <span className={styles.layoverText}>
                {stopDuration && `${stopDuration} `}{TECHNICAL_STOP_LABEL}
                {stop.cityName && ` in ${stop.cityName}`}
                {stop.isChangeOfGauge && <><br />{FLIGHT_CHANGE_REQUIRED_LABEL}</>}
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default FlightTimelineLeg;
