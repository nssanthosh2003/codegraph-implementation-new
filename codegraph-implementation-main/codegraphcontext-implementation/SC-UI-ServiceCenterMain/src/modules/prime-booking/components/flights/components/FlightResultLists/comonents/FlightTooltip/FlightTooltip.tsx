import React, { useState } from 'react';
import * as styles from './flightTooltip.css';
import { FlightOption, FlightSegment } from '../../../../models/FlightResultLists/flightData.models';
import { Tooltip, Icon } from '@nevioservicecenter/design-system';
import { 
  formatFlightDetailsContent,
  formatSegmentData,
  getFlightDuration,
  isLastSegment,
  getNextSegment,
  formatLayoverTime
} from '../../../../utils';
import FlightDetailsContent from './FlightDetailsContent';
import { ComponentVisibilityWrapper } from '../../../../../visibility-wrapper/ComponentVisibilityWrapper';
import UI_KEY_Translation from '@/ui-key-translation.json';
import { useCurrentFeatureUIID } from '@/common/utils/featureUtils';

// Export the new timeline tooltip component
export { default as FlightTimelineTooltipLines } from './FlightTooltipLines';
// Export the visual content component
export { default as FlightDetailsContent } from './FlightDetailsContent';

interface FlightTooltipProps {
  content: string;
  children: React.ReactNode;
  multiline?: boolean;
  showIcon?: boolean;
  position?: 'top' | 'bottom' | 'left' | 'right';
}

export function FlightTooltip({ 
  content, 
  children, 
  multiline = false,
  showIcon = false,
}: FlightTooltipProps) {
  const [isVisible, setIsVisible] = useState(false);
  const currentFeatureUIID = useCurrentFeatureUIID();

  const handleClick = () => {
    setIsVisible(!isVisible);
  };

  const handleClose = () => {
    setIsVisible(false);
  };

  return (
    <ComponentVisibilityWrapper
      type="component"
      featureUI_ID={currentFeatureUIID}
      componentUI_ID={UI_KEY_Translation.components.flightResultTooltip}
      defaultVisible={true}
      defaultEnable={true}
    >
      <div className={styles.tooltipContainer}>
        <div
          className={styles.clickableTrigger}
          onClick={handleClick}
        >
          {children}
          {showIcon && <span className={styles.tooltipIcon}>?</span>}
        </div>

        {isVisible && (
          <>
            <div
              className={`
                ${styles.tooltipContent}
                ${styles.tooltipVisible}
                ${multiline ? styles.tooltipMultiline : ''}
              `}
            >
              {content}
              <div className={styles.tooltipArrow}></div>
            </div>
            <div
              style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                zIndex: 999,
              }}
              onClick={handleClose}
            />
          </>
        )}
      </div>
    </ComponentVisibilityWrapper>
  );
}

interface FlightInfoTooltipProps {
  flightNumber: string;
  airline: string;
  aircraft?: string;
}

export function FlightInfoTooltip({ flightNumber, airline, aircraft }: FlightInfoTooltipProps) {
  const tooltipContent = `Flight ${flightNumber} operated by ${airline}${aircraft ? ` using ${aircraft}` : ''}`;
  
  return (
    <FlightTooltip content={tooltipContent} multiline showIcon>
      <span>{flightNumber}</span>
    </FlightTooltip>
  );
}

interface PriceTooltipProps {
  baseFare: number;
  taxes: number;
  currency: string;
  discount?: string;
}

export function PriceTooltip({ baseFare, taxes, currency, discount }: PriceTooltipProps) {
  const tooltipContent = `Base Fare: ${currency} ${baseFare}\nTaxes & Fees: ${currency} ${taxes}${discount ? `\nDiscount: ${discount}` : ''}`;
  
  return (
    <FlightTooltip content={tooltipContent} multiline showIcon>
      <span>Price Breakdown</span>
    </FlightTooltip>
  );
}

interface FlightDetailsTooltipProps {
  flightOption: FlightOption;
  children: React.ReactNode;
}

/**
 * FlightDetailsTooltip - Uses design system tooltip with visual timeline content (click-based)
 * 
 * Usage:
 * <FlightDetailsTooltip flightOption={flightOptionData}>
 *   <Icon variant="info" />
 * </FlightDetailsTooltip>
 */
export function FlightDetailsTooltip({ flightOption, children }: FlightDetailsTooltipProps) {
  const [isVisible, setIsVisible] = useState(false);

  const handleClick = () => {
    setIsVisible(!isVisible);
  };

  const handleClose = () => {
    setIsVisible(false);
  };

  // CREATE THE VISUAL DESIGN HERE: Timeline component with dots, lines, times, location codes
  const tooltipContent = <FlightDetailsContent flightOption={flightOption} />;
  
  return (
    <div className={styles.tooltipContainer}>
      <div 
        className={styles.clickableTrigger}
        onClick={handleClick}
      >
        {children}
      </div>
      
      {isVisible && (
        <>
          <Tooltip
            alwaysVisible={true}
            content={tooltipContent}  // PASS JSX DESIGN AS CONTENT PROP
            position="right"
          >
            <span></span>
          </Tooltip>
          <div 
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              zIndex: 999,
            }}
            onClick={handleClose}
          />
        </>
      )}
    </div>
  );
}

/**
 * FlightDetailsTooltipWithDesignSystem - Uses same design system tooltip (click-based)
 */
export function FlightDetailsTooltipWithDesignSystem({ flightOption, children }: FlightDetailsTooltipProps) {
  return <FlightDetailsTooltip flightOption={flightOption}>{children}</FlightDetailsTooltip>;
}

/**
 * FlightDetailsTooltipCustom - Custom modal version (use for timeline display)
 */
export function FlightDetailsTooltipCustom({ flightOption, children }: FlightDetailsTooltipProps) {
  const [isVisible, setIsVisible] = useState(false);

  const handleClick = () => {
    setIsVisible(!isVisible);
  };

  const handleClose = () => {
    setIsVisible(false);
  };

  const renderFlightSegment = (segment: FlightSegment, index: number) => {
    const segmentData = formatSegmentData(segment);
    const duration = getFlightDuration(segment, flightOption);
    const isLast = isLastSegment(index, flightOption.segments);
    const nextSegment = getNextSegment(index, flightOption.segments);
    
    return (
      <div key={segment.flightId} className={styles.flightSegment}>
        {/* Departure Info */}
        <div className={styles.departureSection}>
          <div className={styles.timeAndCode}>
            <span className={styles.time}>{segmentData.departure.time}</span>
            <span className={styles.locationCode}>{segmentData.departure.code}</span>
          </div>
          <div className={styles.airportInfo}>
            {segmentData.departure.airport}, {segmentData.departure.country}
            {segmentData.departure.terminal && `, ${segmentData.departure.terminal}`}
          </div>
        </div>

        {/* Flight Duration and Info Row */}
        <div className={styles.flightInfoRow}>
          <div className={styles.durationSection}>
            <span className={styles.duration}>{duration}</span>
          </div>
          <div className={styles.operatorSection}>
            <span className={styles.operatorInfo}>
              {segmentData.flight.operatorCode}{segmentData.flight.number} | {segmentData.flight.aircraft} | 
              Operated by {segmentData.flight.operatorName}
            </span>
          </div>
        </div>

        {/* Arrival Info */}
        <div className={styles.arrivalSection}>
          <div className={styles.timeAndCode}>
            <span className={styles.time}>{segmentData.arrival.time}</span>
            <span className={styles.locationCode}>{segmentData.arrival.code}</span>
          </div>
          <div className={styles.airportInfo}>
            {segmentData.arrival.airport}, {segmentData.arrival.country}
            {segmentData.arrival.terminal && `, ${segmentData.arrival.terminal}`}
          </div>
        </div>

        {/* Layover Info (if not last segment) */}
        {!isLast && nextSegment && nextSegment.connectionTime && (
          <div className={styles.layoverSection}>
            <div className={styles.layoverIconWrapper}>
              <Icon
                size="medium"
                testId="icon-default"
                variant="timer"
              />
            </div>
            <span className={styles.layoverText}>
              {formatLayoverTime(nextSegment.connectionTime)} Layover in {segment.arrivalCityName}
            </span>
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
             style={{backgroundColor: '#f5f5f5'}}>
          <div className={styles.modalHeader}>
            <h3 className={styles.modalTitle}>Flight Details</h3>
          </div>
          
          <div className={styles.flightDetailsContent}>
            {flightOption.segments?.map((segment, index) => 
              renderFlightSegment(segment, index)
            )}
          </div>
        </div>
      )}
    </div>
  );
}
