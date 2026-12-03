import { Tooltip, CloseButton, Icon } from '@nevioservicecenter/design-system';
import { useState, useEffect, useRef } from 'react';
import { FlightTooltipExtractor } from '../../utils/flightTooltipExtractor';
import { FlightTooltipData } from '../../models/flightTooltip.models';
import { FlightResponse } from '../../models/responseMapper.models';
import { TooltipLine } from '../../utils/Tooltipline';
import { calculateLayoverTime } from '../../utils/flightFormatters';
import * as styles from './FlightInfoTooltip.css';

interface FlightInfoTooltipProps {
  flightResponse: FlightResponse
  connectionIndex: number
  flightProductKey: string
  isFirstRow: boolean
  isLastRow: boolean
  isOpen?: boolean
  onToggle?: () => void
  onInfoClick?: () => void
  onCloseTooltip?: () => void
}

// Tooltip Content Component for Flight Details
const FlightTooltipContent = ({ 
  tooltipData, 
  onClose 
}: { 
  tooltipData: FlightTooltipData | null;
  onClose: () => void;
}) => {
  if (!tooltipData) {
    return <div className="p-3 text-sm text-gray-500">Flight details not available</div>
  }

  return (
    <div className={styles.tooltipContainer}>
      {/* Flight Details Header */}
      <div className={styles.headerContainer}>
        <div className={styles.headerText}>Flight Details</div>
        <button 
          onClick={onClose}
          style={{ 
            background: 'transparent', 
            border: 'none', 
            cursor: 'pointer',
            fontSize: '18px',
            padding: '4px'
          }}
        >
          ✕
        </button>
      </div>


      {/* Segments */}
      {tooltipData.segments.map((segmentData, index) => {
        const isFirstSegment = index === 0;
        const isLastSegment = index === tooltipData.segments.length - 1;
        const layover = tooltipData.layovers?.[index];
        
        // Check if next segment is at same airport (for departure)
        const nextSegment = tooltipData.segments[index + 1];
        const isSameAirportDeparture = nextSegment && segmentData.arrivalAirportCode === nextSegment.departureAirportCode;
        
        // Check if this is arrival at same airport as departure
        const prevSegment = tooltipData.segments[index - 1];
        const isSameAirportArrival = prevSegment && prevSegment.arrivalAirportCode === segmentData.departureAirportCode;

        return (
          <div key={`${segmentData.flightNumber}-${index}`} className={styles.segmentContainer}>
            <div className={styles.segmentRow}>
              {/* Column 1: Time and Duration */}
              <div className={styles.timeColumn}>
                <div className={styles.timeText}>
                  {segmentData.departureTime}
                </div>
                <div className={styles.durationText}>
                  {segmentData.durationFormatted}
                </div>
                <div className={styles.timeText}>
                  {segmentData.arrivalTime}
                </div>
              </div>

              {/* Column 2: Line/Dot */}
              <div className={styles.lineColumn}>
                <TooltipLine 
                  height="60px"
                  showTopDot={index === 0}
                  showBottomDot={isLastSegment || (index !== 0 && (!isSameAirportArrival || index === tooltipData.segments.length - 1))}
                  isLastSegment={index === tooltipData.segments.length - 1}
                />
              </div>

              {/* Column 3: Airport Details */}
              <div className={styles.detailsColumn}>
                <div className={styles.topAirportSection}>
                  <div className={styles.airportInfo}>
                    <span className={styles.airportCode}>
                      {segmentData.departureAirportCode}
                    </span>{' '}
                    {segmentData.departureAirportName}, {segmentData.departureCountry}
                  </div>
                </div>

                <div className={styles.centerFlightSection}>
                  <div className={styles.flightDetails}>
                    {segmentData.flightNumber} | {segmentData.aircraftName} | Operated by {segmentData.airlineName}
                  </div>
                </div>

                <div className={styles.bottomAirportSection}>
                  <div className={styles.airportInfo}>
                    <span className={styles.airportCode}>
                      {segmentData.arrivalAirportCode}
                    </span>{' '}
                    {segmentData.arrivalAirportName}, {segmentData.arrivalCountry}
                  </div>
                </div>
              </div>
            </div>

            {/* Layover if exists and not last segment */}
            {!isLastSegment && (
              <div className={styles.layoverRow}>
                <div className={styles.layoverBox}>
                  <Icon variant="timer" size="small" />
                  <span style={{ marginLeft: '0.25rem' }}>
                    {(() => {
                      const nextSegment = tooltipData.segments[index + 1];
                      if (nextSegment) {
                        const layoverTime = calculateLayoverTime(segmentData.arrivalTime, nextSegment.departureTime);
                        const cityName = segmentData.arrivalCity || segmentData.arrivalAirportCode;
                        return `${layoverTime} Layover in ${cityName}`;
                      }
                      return layover ? `${layover.durationFormatted} Layover in ${layover.city}` : 'Layover';
                    })()}
                  </span>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  )
}

export default function FlightInfoTooltip({ 
  flightResponse,
  connectionIndex,
  flightProductKey,
  isFirstRow,
  isLastRow,
  isOpen = false,
  onToggle,
  onInfoClick,
  onCloseTooltip
}: FlightInfoTooltipProps) {
  
  // Use external state if provided, otherwise fall back to internal state
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const isTooltipOpen = onToggle ? isOpen : internalIsOpen;
  const tooltipRef = useRef<HTMLDivElement>(null);
  
  // Extract structured tooltip data if available using unique key
  const tooltipData: FlightTooltipData | null = flightResponse && flightProductKey
    ? FlightTooltipExtractor.extractTooltipData(flightResponse, connectionIndex, flightProductKey)
    : null;
  
  console.log('🔍 FlightInfoTooltip extracting tooltip data with key:', flightProductKey);
  console.log('🔍 Extracted tooltip data:', tooltipData);

  // Determine tooltip position based on row position
  const getTooltipPosition = () => {
    if (isFirstRow) return "bottom";
    if (isLastRow) return "top";
    return "right";
  };

  // Handle close button click
  const handleClose = () => {
    console.log('🔴 Close button clicked - closing tooltip');
    if (onToggle) {
      onToggle(); // Use external state handler
    } else {
      setInternalIsOpen(false); // Use internal state
    }
    
    // Reset z-index for all rows
    if (onCloseTooltip) {
      onCloseTooltip();
    }
  };

  // Handle info button click
  const handleInfoClick = () => {
    if (onToggle) {
      onToggle(); // Use external state handler
    } else {
      setInternalIsOpen(!internalIsOpen); // Use internal state
    }
    
    if (onInfoClick) {
      onInfoClick();
    }
  };

  // Handle click outside to prevent closing (we only want close button to work)
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      // We intentionally do nothing here to prevent outside clicks from closing
      // Only the close button should close the tooltip
    };

    if (isTooltipOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }
  }, [isTooltipOpen]);

  // Custom tooltip implementation since the design system one might not support our needs
  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <button 
        className="pb-[3px] pl-[2px] hover:bg-gray-100 rounded-full transition-colors" 
        aria-label="Flight Details"
        type="button"
        onClick={handleInfoClick}
      >
        <Icon variant="info" size="small" />
      </button>
      
      {isTooltipOpen && (
        <div
          ref={tooltipRef}
          style={{
            position: 'absolute',
            zIndex: 1000,
            backgroundColor: 'white',
            border: '1px solid #ccc',
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
            padding: '12px',
            minWidth: '300px',
            maxWidth: '400px',
            ...(() => {
              if (isFirstRow) {
                return { top: '100%', left: '0', marginTop: '8px' };
              } else if (isLastRow) {
                return { bottom: '100%', left: '0', marginBottom: '8px' };
              } else {
                return { top: '50%', left: '100%', transform: 'translateY(-50%)', marginLeft: '8px' };
              }
            })()
          }}
        >
          <FlightTooltipContent tooltipData={tooltipData} onClose={handleClose} />
        </div>
      )}
    </div>
  )
}