import React from 'react'
import { Icon } from '@nevioservicecenter/design-system'
import * as tooltipStyles from './selectionTooltip.css'
import { X } from "lucide-react";
import { getSelectionTooltipContent, getSelectionTooltipStyle } from '../../utils/selectionTooltipUtils'

// Helper function to convert text to title case
const toTitleCase = (str: string): string => {
  return str.toLowerCase().replace(/\b\w/g, char => char.toUpperCase())
}

export interface SelectionTooltipProps {
  hoveredElement: {
    elementId: string
    position: { x: number; y: number }
    tooltipPosition: 'top' | 'bottom' | 'left' | 'right'
  }
  passengerId: string
  passengers?: any[]
  flightLegs?: any[]
  currencyCode: string
}

export function SelectionTooltip({ 
  hoveredElement, 
  passengerId, 
  passengers, 
  flightLegs, 
  currencyCode 
}: SelectionTooltipProps) {
  const tooltipData = getSelectionTooltipContent({
    passengerId,
    passengers,
    flightLegs,
    currencyCode
  })

  if (!tooltipData || (!tooltipData.hasSeats && !tooltipData.hasServices)) {
    return null
  }

  return (
    <div style={getSelectionTooltipStyle(hoveredElement)}>
      <div className={tooltipStyles.tooltipContainer}>
        <div className={tooltipStyles.tooltipContent}>
          <div className={tooltipStyles.tooltipHeader}>
            Included Services
            <span><X size={17} /></span>
        </div>
          
          {/* Seats Section */}
          {tooltipData.hasSeats && (
            <>
              <div className={tooltipStyles.categoryRow}>
                <div className={tooltipStyles.categoryLeft}>
                  <div className={tooltipStyles.categoryIcon}>
                    <Icon variant="seat" size="small" />
                  </div>
                  <span className={tooltipStyles.categoryText}>
                    {tooltipData.seatDetails.length}x Seat{tooltipData.seatDetails.length > 1 ? 's' : ''}
                  </span>
                </div>
                <span className={tooltipStyles.categoryPrice}>
                  {tooltipData.formattedSeatsTotal}
                </span>
              </div>
              
              {/* Individual Seat Details */}
              {tooltipData.seatDetails.map((seat: any, index: number) => (
                <div key={`${seat.passengerId}-${seat.flightId}`} className={tooltipStyles.detailRow}>
                  <div className={tooltipStyles.detailRoute}>
                    {seat.route} : <span className={tooltipStyles.seatdetails}> {`${seat.seatNumber}`} {`${seat.seatVariant  ==='extraLegRoom'? "Extra Legroom" : ""}`}</span>
                    <span className={tooltipStyles.detailPrice}>
                     {seat.formattedPrice}
                  </span>
                  </div>
                  
                </div>
              ))}
            </>
          )}
          
          {/* Services Section */}
          {tooltipData.hasServices && tooltipData.serviceCategories.map((category: any, index: number) => (
            <div key={category.unitType}>
              {/* Service Category Summary Row */}
              <div className={tooltipStyles.categoryRow}>
                <div className={tooltipStyles.categoryLeft}>
                  <div className={tooltipStyles.categoryIcon}>
                    <Icon variant={category.iconVariant} size="small" />
                  </div>
                  <span className={tooltipStyles.categoryText}>
                    {category.count}x {category.displayName}
                  </span>
                </div>
                <span className={tooltipStyles.categoryPrice}>
                  {category.formattedTotalPrice}
                </span>
              </div>
              
              {/* Individual Service Details */}
              {category.services.map((service: any, serviceIndex: number) => (
                <div key={serviceIndex} className={tooltipStyles.detailRow}>
                  <div className={tooltipStyles.detailRoute}>
                    {service.route} : <span className={tooltipStyles.seatdetails}> {toTitleCase(service.name)} </span>
                    <span className={tooltipStyles.detailPrice}>
                      {service.formattedPrice}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ))}
          
          {/* Separator and Total */}
          {/* <hr className={tooltipStyles.separator} /> this secotion for assitant mapping*/}
          
          <div className={tooltipStyles.totalRow}>
            <span className={tooltipStyles.totalLabel}>Total</span>
            <span className={tooltipStyles.totalPrice}>
              {tooltipData.formattedGrandTotal}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}