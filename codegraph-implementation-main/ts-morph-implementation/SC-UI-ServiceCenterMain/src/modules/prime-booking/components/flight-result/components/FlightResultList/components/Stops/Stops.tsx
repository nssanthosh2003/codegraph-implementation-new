"use client"

import React from 'react'
import FlightInfoTooltip from "../../../FlightInfoTooltip"
import * as styles from "../../../FlightResult/FlightResult.css"
import { 
  renderStopDots
} from '../../../../utils/flightUIHelpers'
import { 
  formatTravelTime
} from './Stops.utils'
import { 
  generateTestIds,
} from '../../../../utils/functions'

import { StopsProps } from './Stops.model'

export const Stops = ({
  totalHours,
  stops,
  stoppingStations = [],
  flightSegments = [],
  flightIndex = 0,
  totalFlights = 0,
  product,
  dataLists,
  flightResponse,
  connectionIndex = 0,
  onFlightDetailsClick,
  onInfoClick,
  isTooltipOpen = false,
  onTooltipToggle,
  onCloseTooltip
}: StopsProps) => {

  return (
    <div className={styles.stopsContainer}>
      <div className={styles.travelHours} data-testid={generateTestIds.flightListTime(flightIndex + 1)}>
        {formatTravelTime(totalHours)}
      </div>
      <div className={styles.stopLine}>
        {renderStopDots(stops)}
      </div>
      <div className={styles.stopsInfo}>
        <span className={styles.stopText}>
          {stops === 0 ? 'Non-Stop' : (stoppingStations && stoppingStations.length > 0 ? stoppingStations.join(', ') : 'Non-Stop')}
        </span>
        {/* Flight Details Tooltip */}
        <FlightInfoTooltip
          flightResponse={flightResponse}
          connectionIndex={connectionIndex}
          flightProductKey={product?.flightSKUs?.[0]?.SKUId || ''}
          isFirstRow={flightIndex === 0}
          isLastRow={flightIndex === totalFlights - 1}
          isOpen={isTooltipOpen}
          onToggle={onTooltipToggle}
          onInfoClick={onInfoClick}
          onCloseTooltip={onCloseTooltip}
        />
      </div>
    </div>
  )
}