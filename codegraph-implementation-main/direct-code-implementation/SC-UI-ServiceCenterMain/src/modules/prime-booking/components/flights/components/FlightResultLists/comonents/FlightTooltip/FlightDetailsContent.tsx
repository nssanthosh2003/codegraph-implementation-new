import React from 'react';
import * as styles from './flightTooltip.css';
import { FlightOption, FlightSegment } from '../../../../models/FlightResultLists/flightData.models';
import { Icon } from '@nevioservicecenter/design-system';
import { 
  formatSegmentData,
  isLastSegment,
  formatLayoverTime,
  getSegmentLegs
} from '../../../../utils';
import { getFlightDuration } from '../../../../utils/flight-tooltip-utils';
import FlightTimelineLeg from './FlightTimelineLeg';

interface FlightDetailsContentProps {
  flightOption: FlightOption;
  onClose?: () => void;
}

/**
 * FlightDetailsContent - Visual timeline design for flight details
 * 
 * THIS IS WHERE THE VISUAL DESIGNS ARE CREATED:
 * - Departure time with black dot design
 * - Location code in bold black 
 * - Airport name and country details
 * - Connecting vertical lines between segments
 * - Flight operator information with duration
 * - Arrival time with dot (for final segment)
 * - Layover information with clock icon
 */

export function FlightDetailsContent({ flightOption, onClose }: FlightDetailsContentProps) {
  if (!flightOption?.segments || flightOption.segments.length === 0) {
    return <div>No flight details available</div>;
  }

  const renderTimelineSegment = (segment: FlightSegment, index: number) => {
    const segmentData = formatSegmentData(segment);
    const duration = getFlightDuration(segment, flightOption);
    const legs = getSegmentLegs(segment, duration);
    const { flight } = segmentData;
    const operatorText = `${flight.operatorCode}${flight.number} | ${flight.aircraft} | Operated by ${flight.operatorName}`;
    const isFirst = index === 0;
    const isLast = isLastSegment(index, flightOption.segments);
    
    // Connection time is stored on the current segment, not the next segment
    const hasLayover = !isLast && segment.connectionTime && segment.connectionTime > 0;
    

    return (
      <div key={segment.flightId || index} className={styles.timelineSegment} style={{ position: 'relative', marginBottom: !isLast ? '8px' : '0' }}>
        {/* === TIMELINE LEGS (split at technical stops) === */}
        {legs.map((leg, legIndex) => (
          <FlightTimelineLeg
            key={`${segment.flightId}-${legIndex}`}
            leg={leg}
            operatorText={operatorText}
            showStartDot={isFirst && legIndex === 0}
            showEndDot={isLast && legIndex === legs.length - 1}
          />
        ))}

        {/* === LAYOVER ROW === */}
        {hasLayover && (
          <div className={styles.timelineRow} style={{ marginTop: '8px' }}>
            <div className={styles.timeColumn}></div>
            <div className={styles.timelineIndicator} />
            <div className={styles.locationDetails}>
              <div className={styles.layoverSection}>
                <div className={styles.layoverIconWrapper}>
                  <Icon size="medium" testId="icon-default" variant="timer" />
                </div>
                <span className={styles.layoverText}>
                  {segment.formatedConnectionTime || formatLayoverTime(segment.connectionTime)} Layover in {segment.arrivalCityName}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div 
      className={styles.timelineContainer} 
      style={{ position: 'relative' }}
      onClick={(e) => {
        e.stopPropagation();
      }}
    >
      {/* Close Button */}
      {onClose && (
        <button
          
          onClick={(e) => {
            e.stopPropagation();
            e.preventDefault();
            onClose();
          }}
          className={styles.closeIcon}
          aria-label="Close details"
          type="button"
        >
          <Icon variant="closeblack" size="xtrasmall" />
        </button>
      )}
      {/* TOOLTIP TITLE */}
      <div className={styles.tooltipTitle} style={{marginBottom: '8px', fontSize: '14px'}}>
        Flight Details
      </div>
      {/* RENDER ALL FLIGHT SEGMENTS WITH TIMELINE DESIGN */}
      {flightOption.segments.map((segment, index) => 
        renderTimelineSegment(segment, index)
      )}
    </div>
  );
}

/*
 * HOW THIS DESIGN IS PASSED TO THE TOOLTIP:
 * 
 * 1. FlightDetailsContent (this component) creates the visual timeline design
 * 2. FlightDetailsTooltip imports this component and creates JSX:
 *    const tooltipContent = <FlightDetailsContent flightOption={flightOption} />;
 * 3. Passes JSX to design system tooltip as content prop:
 *    <Tooltip content={tooltipContent} position="right">
 * 
 * The design system tooltip receives the fully rendered JSX component
 * instead of a string, creating the visual timeline layout.
 */

export default FlightDetailsContent;