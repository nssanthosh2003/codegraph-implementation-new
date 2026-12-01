"use client"

import React from 'react'
import * as styles from "../../../FlightResult/FlightResult.css"
import { formatFlightCodes,formatAirlines } from './Airlines.utils'

interface AirlinesProps {
  airlines: string[] | undefined
  flightCodes: string[] | undefined
}

export const Airlines = ({
  airlines,
  flightCodes
}: AirlinesProps) => {
  

  return (
    <div className={styles.airlinesContainer({ align: 'left' })}>
      <div className={styles.airlineNames}>
        {formatAirlines(airlines)}
      </div>

      {flightCodes && flightCodes.length > 0 && (
        <div className={styles.flightCodes}>
          {formatFlightCodes(flightCodes)}
        </div>
      )}
    </div>
  )
}