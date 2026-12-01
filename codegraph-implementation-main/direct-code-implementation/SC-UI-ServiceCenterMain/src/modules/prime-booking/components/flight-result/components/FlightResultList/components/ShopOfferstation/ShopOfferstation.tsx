"use client"

import React from 'react'
import * as styles from "../../../FlightResult/FlightResult.css"
import { generateTestIds } from '../../../../utils/functions'
import { ShopOfferstationProps } from './ShopOfferstation.model' 


export const ShopOfferstation = ({
  departureAirport,
  departureDate,
  departureTime,
  variant = 'from',
  count,
  rowIndex = 0,
  'data-testid': dataTestId
}: ShopOfferstationProps) => {
  return (
    <div className={styles.station({ variant })}>
      <div className={styles.timeContainer}>
        <span
          className={styles.timeText}
          data-testid={variant === 'from' ? generateTestIds.departureTime(rowIndex) : generateTestIds.arrivalTime(rowIndex)}
        >{departureTime} |</span>{' '}
        <span
          className={styles.mutedText}
          data-testid={variant === 'from' ? generateTestIds.departureDate(rowIndex) : generateTestIds.arrivalDate(rowIndex)}
        >{departureDate}</span>
        {(count > 0) && <sup className={styles.countSuperscript}>+{`${count}`}</sup>}
      </div>
      <div className={styles.mutedText} data-testid={dataTestId}>{departureAirport}</div>
    </div>
  )
}