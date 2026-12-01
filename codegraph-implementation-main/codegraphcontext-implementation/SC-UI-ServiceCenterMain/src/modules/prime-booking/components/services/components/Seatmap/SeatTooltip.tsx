import React from 'react'
import * as tooltipStyles from './seatTooltip.css'
import { getSeatTooltipContent, getTooltipStyle } from '../../utils/seatTooltipUtils'

export interface SeatTooltipProps {
  hoveredSeat: {
    seatId: string
    seat: any
    position: { x: number; y: number }
    tooltipPosition: 'top' | 'bottom' | 'left' | 'right'
  }
  currencyCode: string
  getDesignSystemSeatType: (seat: any, seatId: string) => string
}

export function SeatTooltip({ hoveredSeat, currencyCode, getDesignSystemSeatType }: SeatTooltipProps) {
  const tooltipData = getSeatTooltipContent({
    seat: hoveredSeat.seat,
    seatId: hoveredSeat.seatId,
    currencyCode,
    getDesignSystemSeatType
  })

  return (
    <div style={getTooltipStyle(hoveredSeat)}>
      <div className={tooltipStyles.tooltipContainer}>
        <div className={tooltipStyles.tooltipContent}>
          <div className={tooltipStyles.tooltipHeader}>
            <div className={tooltipStyles.seatBadge}>
              {tooltipData.seatId}
            </div>
            {tooltipData.discount && (
              <div className={tooltipStyles.discountBadge}>
                {tooltipData.discount}
              </div>
            )}
          </div>
          
          <div className={tooltipStyles.tooltipRow}>
            <div className={tooltipStyles.seatTypeText}>
              {tooltipData.seatType}
            </div>
            <div className={tooltipStyles.priceContainer}>
              <div className={tooltipStyles.priceText}>
                {tooltipData.formattedPrice}
              </div>
              {tooltipData.formattedOriginalPrice && (
                <div className={tooltipStyles.originalPriceText}>
                  {tooltipData.formattedOriginalPrice}
                </div>
              )}
            </div>
          </div>
          
          <div className={tooltipStyles.cabinText}>
            {tooltipData.className} Class
          </div>
          
          <hr />
          
          <div className={tooltipStyles.statusText}>
            {tooltipData.status}
          </div>
        </div>
      </div>
    </div>
  )
}