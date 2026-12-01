import React from 'react';
import { Icon } from "@nevioservicecenter/design-system";
import { orderConfirmationUtils, formatDateTimeWithDay, toProperCase } from '../../../utils/orderConfirmationUtils';
import { formatLocationDisplay } from '../../../models/apiMapper';
import type { InnerFlightDetailsProps } from '../../../types';
import * as styles from './InnerFlightDetails.css';

const InnerFlightDetails: React.FC<InnerFlightDetailsProps> = ({
  flight: segment,
  connectionIndex,
  flightIndex,
  layoverDisplay,
  orderConfirmation
}) => {
  // Extract data from segment (now properly typed)
  const flightInfo = segment.flight;
  const departureInfo = {
    locationCode: segment.departureAirportCode,
    dateTime: segment.departureDateTime,
    terminal: segment.departureTerminal
  };
  const arrivalInfo = {
    locationCode: segment.arrivalCode,
    dateTime: segment.arrivalDateTime, 
    terminal: segment.arrivalTerminal
  };

  if (!flightInfo) return null;

  // Get airport and city names from the segment data (already resolved) with proper capitalization
  const depAirportName = toProperCase(segment.departureAirportName || segment.departureLocationName || '');
  const depCountryName = toProperCase(segment.departureCountryName || '');
  const arrAirportName = toProperCase(segment.arrivalAirportName || segment.arrivalLocationName || '');
  const arrCountryName = toProperCase(segment.arrivalCountryName || '');

  const depLocationDisplay = formatLocationDisplay(depAirportName, depCountryName, departureInfo.terminal);
  const arrLocationDisplay = formatLocationDisplay(arrAirportName, arrCountryName, arrivalInfo.terminal);

  // Format aircraft name using resolved name from dataLists  
  const aircraftName = flightInfo.aircraftName || flightInfo.aircraftType;

  // Get seats for this specific flight from segment (properly mapped)
  const flightSeats = segment.seat || [];

  return (
    <div className={styles.connectionTabContent}>
      <div className={styles.segmentsContainer}>
        <div className={styles.segment}>
          <div className={styles.segmentContent}>
            {/* Left Column - Times and Duration */}
            <div className={styles.timeColumn}>
              <div className={styles.timeText}>
                {formatDateTimeWithDay(departureInfo.dateTime)}
              </div>
              <div className={styles.durationText}>
                {flightInfo.duration}
              </div>
              <div className={styles.timeText}>
                {formatDateTimeWithDay(arrivalInfo.dateTime)}
              </div>
            </div>
            
            {/* Timeline */}
            <div className={styles.timeline}>
              <div className={styles.timelineStart}></div>
              <div className={styles.timelineLine}></div>
              <div className={styles.timelineEnd}></div>
            </div>
            
            {/* Flight Info */}
            <div className={styles.flightInfo}>
              {/* Departure Info */}
              <div className={styles.locationInfo} data-testid={`flight_bound${connectionIndex + 1}_flight${flightIndex + 1}_departure`}>
                <div className="flex items-center gap-2">
                  <span className={styles.locationCode}>
                    {departureInfo.locationCode}
                  </span>
                  <span className={styles.locationName}>
                    {depLocationDisplay}
                  </span>
                </div>
              </div>
              
              {/* Flight Details */}
              <div className={styles.flightDetails} data-testid={`flight_bound${connectionIndex + 1}_flight${flightIndex + 1}_airline`}>
                <div>
                  <span className="font-medium ">
                    {flightInfo.airlineCode}{flightInfo.flightNumber}
                  </span>
                  <span className="mx-2">|</span>
                  <span>{aircraftName}</span>
                  <span className="mx-2">|</span>
                  <span>Operated by {flightInfo.operatorName || flightInfo.operator}</span>
                </div>
              </div>
              
              {/* Arrival Info */}
              <div className={styles.locationInfo} data-testid={`flight_bound${connectionIndex + 1}_flight${flightIndex + 1}_arrival`}>
                <div className="flex items-center gap-2">
                  <span className={styles.locationCode}>
                    {arrivalInfo.locationCode}
                  </span>
                  <span className={styles.locationName}>
                    {arrLocationDisplay}
                  </span>
                </div>
              </div>
            </div>
          </div>
          
          {/* Layover */}
          {layoverDisplay && (
            <div className={styles.layoverInfo}>
              <div className={styles.layoverContent}>
                <div className={styles.layoverSpacer}></div>
                <div className={styles.layoverTimelineSpacer}></div>
                <div style={{ flex: 1, width: '95%' }}>
                  <div className={styles.layoverBadge} style={{ width: '95%' }} data-testid={`flight_bound${connectionIndex + 1}_flight${flightIndex + 1}_layover`}>
                    <Icon variant="timer" />
                    {layoverDisplay}
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {/* Seats Section */}
          {(() => {
            // If seats are available for this flight, show them
            if (flightSeats.length > 0) {
              return (
                <div className={styles.seatsSection}>
                  <div className={styles.seatsHeader}>
                    <Icon variant="orderseat" />
                    <span className={styles.seatsText}>{flightSeats.length}x Seats</span>
                  </div>
                  <div className={styles.seatsList}>
                    {flightSeats.map((seat, seatIndex) => (
                      <div 
                        key={seatIndex} 
                        className={styles.seatBadge}
                        data-testid={`selectedSeats${flightIndex + 1}`}
                      >
                        {seat.seatNumber}
                      </div>
                    ))}
                  </div>
                </div>
              );
            }
            
            // No seats available - show unavailable message
            return (
              <div className={styles.seatsSection}>
                <div className={styles.seatsHeader}>
                  <Icon variant="seat" />
                  <span className={styles.seatsUnavailableText}>Seat is not Assigned</span>
                </div>
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
};

export default InnerFlightDetails;