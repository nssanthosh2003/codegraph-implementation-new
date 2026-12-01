"use client"

import React from 'react'
import * as styles from "../../../FlightResult/FlightResult.css"
import { ShopOfferstation } from '../ShopOfferstation/ShopOfferstation'
import { Stops } from '../Stops/Stops'
import { Airlines } from '../Airlines/Airlines'
import { CustomFlightCardProps } from './CustomFlightCard.model'

export const CustomFlightCard = ({
  departureTime,
  departureDate,
  departureAirport,
  count,
  arrivalTime,
  arrivalDate,
  arrivalAirport,
  airlines,
  airlineCodes,
  duration,
  stops,
  stoppingStations,
  segments,
  flightIndex = 0,
  totalFlights = 0,
  departureAirportTestId,
  arrivalAirportTestId,
  product,
  dataLists,
  flightResponse,
  connectionIndex = 0,
  onFlightDetailsClick,
  onInfoClick,
  isTooltipOpen = false,
  onTooltipToggle,
  onCloseTooltip
}: CustomFlightCardProps) => {
  return (
    <div className={`${styles.flightCard} ${styles.responsiveFlightCard}`} style={{ minWidth: '490px' }}>
      <div className={`${styles.flightSection} ${styles.responsiveSection}`}>
        <ShopOfferstation
          variant="from"
          departureTime={departureTime}
          departureDate={departureDate}
          departureAirport={departureAirport}
          rowIndex={flightIndex}
          data-testid={departureAirportTestId}
        />
      </div>
      <div className={`${styles.flightSection} ${styles.responsiveSection}`}>
        <Stops
          totalHours={duration}
          stops={stops}
          stoppingStations={stoppingStations}
          flightSegments={segments}
          flightIndex={flightIndex}
          totalFlights={totalFlights}
          product={product}
          dataLists={dataLists}
          flightResponse={flightResponse}
          connectionIndex={connectionIndex}
          onFlightDetailsClick={onFlightDetailsClick}
          onInfoClick={onInfoClick}
          isTooltipOpen={isTooltipOpen}
          onTooltipToggle={onTooltipToggle}
          onCloseTooltip={onCloseTooltip}
        />
      </div>
      <div className={`${styles.flightSection} ${styles.responsiveSection}`}>
        <ShopOfferstation
          variant="to"
          departureTime={arrivalTime}
          departureDate={arrivalDate}
          departureAirport={arrivalAirport}
          count={count}
          rowIndex={flightIndex}
          data-testid={arrivalAirportTestId}
        />
      </div>
      <div className={`${styles.flightSection} ${styles.responsiveSection}`}>
        <Airlines
          airlines={airlines}
          flightCodes={airlineCodes}
        />
      </div>
    </div>
  )
}