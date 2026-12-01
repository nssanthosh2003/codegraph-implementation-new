import React from 'react';
import * as styles from './flightTooltip.css';
import { FlightOption, FlightSegment } from '../../../../models/FlightResultLists/flightData.models';
import { 
  formatSegmentData,
  getFlightDuration,
  isLastSegment,
  getNextSegment,
  formatLayoverTime
} from '../../../../utils';

interface FlightTimelineTooltipProps {
  flightOption: FlightOption;
  children: React.ReactNode;
}

/**
 * FlightTimelineTooltipLines - Timeline-style flight details tooltip
 * 
 * Visual layout:
 * 10:00 • MAA -> Airport details
 *       |   -> Operator details  
 * 20:12 | DEL -> Airport details
 * 
 * 22:30 | DEL -> Airport details
 *       |   -> Operator details
 * 23:00 | HEL -> Airport details
 * 
 * 24:15 | HEL -> Airport details  
 *       |   -> Operator details
 * 01:12 • LHR -> Airport details
 */
export function FlightTimelineTooltipLines({ flightOption, children }: FlightTimelineTooltipProps) {
  const [isVisible, setIsVisible] = React.useState(false);

  const handleClick = () => {
    setIsVisible(!isVisible);
  };

  const handleClose = () => {
    setIsVisible(false);
  };

  const renderTimelineSegment = (segment: FlightSegment, index: number) => {
    const segmentData = formatSegmentData(segment);
    const duration = getFlightDuration(segment, flightOption);
    const isFirst = index === 0;
    const isLast = isLastSegment(index, flightOption.segments);
    const nextSegment = getNextSegment(index, flightOption.segments);
    
    return (
      <div key={segment.flightId} className={styles.timelineSegment}>
        {/* Departure Section with Dot */}
        <div className={styles.timelineRow}>
          <div className={styles.timeColumn}>
            <span className={styles.timelinTime}>{segmentData.departure.time}</span>
          </div>
          <div className={styles.timelineIndicator}>
            {isFirst ? (
              <div className={styles.timelineDot} />
            ) : (
              <div className={styles.timelineLine} />
            )}
          </div>
          <div className={styles.locationDetails}>
            <div className={styles.locationRow}>
              <span className={styles.timelineLocationCode}>{segmentData.departure.code}</span>
              <span className={styles.airportName}>
                {segmentData.departure.airport}, {segmentData.departure.country}
                {segmentData.departure.terminal && `, ${segmentData.departure.terminal}`}
              </span>
            </div>
          </div>
        </div>

        {/* Connecting Line Row for Flight Duration */}
        <div className={styles.timelineRow}>
          <div className={styles.timeColumn}></div>
          <div className={styles.timelineIndicator}>
            <div className={styles.timelineLine} />
          </div>
          <div className={styles.operatorDetails}>
            <span className={styles.operatorInfo}>
              {duration} | {segmentData.flight.operatorCode}{segmentData.flight.number} | {segmentData.flight.aircraft} | 
              Operated by {segmentData.flight.operatorName}
            </span>
          </div>
        </div>

        {/* Arrival Section */}
        <div className={styles.timelineRow}>
          <div className={styles.timeColumn}>
            <span className={styles.timelinTime}>{segmentData.arrival.time}</span>
          </div>
          <div className={styles.timelineIndicator}>
            {isLast ? (
              <div className={styles.timelineDot} />
            ) : (
              <div className={styles.timelineLine} />
            )}
          </div>
          <div className={styles.locationDetails}>
            <div className={styles.locationRow}>
              <span className={styles.timelineLocationCode}>{segmentData.arrival.code}</span>
              <span className={styles.airportName}>
                {segmentData.arrival.airport}, {segmentData.arrival.country}
                {segmentData.arrival.terminal && `, ${segmentData.arrival.terminal}`}
              </span>
            </div>
          </div>
        </div>

        {/* Layover Section (if not last segment) */}
        {!isLast && nextSegment && nextSegment.connectionTime && (
          <div className={styles.layoverRow}>
            <div className={styles.timeColumn}></div>
            <div className={styles.timelineIndicator}>
              <div className={styles.timelineLine} />
            </div>
            <div className={styles.layoverDetails}>
              <span className={styles.layoverIcon}>⏱</span>
              <span className={styles.layoverText}>
                {formatLayoverTime(nextSegment.connectionTime)} Layover in {segment.arrivalCityName}
              </span>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={styles.tooltipContainer}>
      <div 
        className={styles.clickableTrigger}
        onClick={handleClick}
      >
        {children}
      </div>
      
      {isVisible && (
        <div className={`${styles.flightDetailsModal} ${styles.tooltipVisible}`} 
             style={{backgroundColor: '#f5f5f5', right: 0, left: 'auto'}}>
          <div className={styles.tooltipHeader}>
            <h3 className={styles.tooltipTitle}>Flight Details</h3>
            <button 
              className={styles.closeButton}
              onClick={handleClose}
            >
              ✕
            </button>
          </div>
          
          <div className={styles.timelineContainer}>
            {flightOption.segments?.map((segment, index) => 
              renderTimelineSegment(segment, index)
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default FlightTimelineTooltipLines;
