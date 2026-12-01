"use client"

import React from 'react'
import * as styles from './NoServicesMessage.css'
import { useGlobalStore } from '@/common/store/globalStore'
import { useSeatMapStore } from '../../store/seatmapsStore'
import { formatAirlineName, getOperatedByString, type FlightData, type AirlineData } from '../../utils/textFormatUtils'
import type { FlightLeg } from '../../lib/types'

export interface NoServicesMessageProps {
  serviceName: string
  airlineName?: string
  flightLegs?: FlightLeg[] | any[][] // Support both FlightLeg[] and seat map format any[][]
}

export function NoServicesMessage({ serviceName, airlineName, flightLegs }: NoServicesMessageProps) {
  const activeBoundIndex = useSeatMapStore(state => state.activeBoundIndex)
  const activeSegmentIndex = useSeatMapStore(state => state.activeSegmentIndex)
  const { bounds } = useGlobalStore()
  
  // Get operator name dynamically from seat map data
  const getOperatorName = (): string => {
    // If airlineName is provided, use it (formatted)
    if (airlineName) {
      return formatAirlineName(airlineName)
    }
    
    // Try to get from seat map data
    if (flightLegs && bounds) {
      // Handle different flightLegs formats
      let segments: any[] = []
      if (Array.isArray(flightLegs) && flightLegs.length > 0) {
        // Check if it's FlightLeg[] format or any[][] format
        if (Array.isArray(flightLegs[0])) {
          // It's any[][] format (seat map format)
          segments = (flightLegs as any[][])[activeBoundIndex] || []
        } else {
          // It's FlightLeg[] format, convert to segments for current bound
          segments = flightLegs as any[]
        }
      }
      
      const flights = bounds[activeBoundIndex]?.dataList?.flight || {}
      const airlines = bounds[activeBoundIndex]?.dataList?.airline || {}
      
      try {
        const mappedSegments = segments.map((seg: any) => ({
          flightId: seg.flightId || seg.id || `${seg.marketingAirlineCode}${seg.marketingFlightNumber}`
        }))
        
        const operatedByString = getOperatedByString(mappedSegments, flights as FlightData, airlines as AirlineData)
        if (operatedByString) {
          return formatAirlineName(operatedByString)
        }
      } catch (error) {
        console.warn('Error getting operated by string:', error)
      }
      
      // Fallback to segment airline data
      const currentSegment = segments[activeSegmentIndex]
      if (currentSegment) {
        const airlineCode = currentSegment.operatingAirlineCode || currentSegment.marketingAirlineCode
        const fallbackAirlineName = airlines[airlineCode]?.name
        if (fallbackAirlineName) {
          return formatAirlineName(fallbackAirlineName)
        }
      }
    }
    
    // Default fallback
    return "British Airways"
  }

  const displayAirlineName = getOperatorName()

  return (
    <div className={styles.container}>
      <div className={styles.message}>
        <div className={styles.mainText}>
          {serviceName} selection is not available in this flight
        </div>
        <div className={styles.subText}>
          This flight is operated by {displayAirlineName}
        </div>
      </div>
    </div>
  )
}