import React from 'react'
import * as styles from './SeatTooltip.css'
import { HoverSeatData } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/types/seatTooltip.types'
import { getToolTipStyle } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/SeatTooltipcontentUtils';

export function SeatTooltip(hoveredSeat:HoverSeatData){
    const { content,position,TooltipPosition}=hoveredSeat;
    return (
    <div style={getToolTipStyle(hoveredSeat)}>
      <div className={styles.tooltipContainer}>
        <div className={styles.tooltipContent}>
          <div className={styles.tooltipHeader}>
            <div className={styles.seatBadge}>
              {content.seatID}
            </div>
            {content.discount && (
              <div className={styles.discountBadge}>
                {content.discount}
              </div>
            )}
          </div>
          
          <div className={styles.tooltipRow}>
            <div className={styles.seatTypeText}>
              {content.seatType}
            </div>
            <div className={styles.priceContainer}>
              <div className={styles.priceText}>
                {content.price}
              </div>
              {content.originalPrice && (
                <div className={styles.originalPriceText}>
                  {content.originalPrice}
                </div>
              )}
            </div>
          </div>
          
          <div className={styles.cabinText}>
            {content.cabinType} Class
          </div>
          
          <hr />
          
          <div className={styles.statusText}>
            {content.status}
          </div>
        </div>
      </div>
    </div>
  )
}