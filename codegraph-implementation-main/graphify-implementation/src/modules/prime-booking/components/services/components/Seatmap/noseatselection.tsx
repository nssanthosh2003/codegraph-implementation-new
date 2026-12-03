import React from 'react';
import * as styles from "./noselection.css";
import { useGlobalStore } from '@/common/store/globalStore';
import { useSeatMapStore } from '../../store/seatmapsStore';
import { formatAirlineName, getOperatedByString } from '../../utils/textFormatUtils';


interface NoSeatSelectionProps {
    flightlegs: any[][]
}


export function NoSeatSelection({ flightlegs }: NoSeatSelectionProps) {
    const activeBoundIndex = useSeatMapStore(state=>state.activeBoundIndex);
    const activeSegmentIndex = useSeatMapStore(state => state.activeSegmentIndex);
    const {bounds}=useGlobalStore();
    
    // Get operator name dynamically from seat map data
    const getOperatorName = (): string => {
        // Try to get from seat map data
        if (flightlegs && bounds) {
            // Handle seat map format any[][]
            const segments = flightlegs[activeBoundIndex] || []
            
            const flights = bounds[activeBoundIndex]?.dataList?.flight || {}
            const airlines = bounds[activeBoundIndex]?.dataList?.airline || {}
            
            try {
                const mappedSegments = segments.map((seg: any) => ({
                    flightId: seg.flightId || seg.id || `${seg.marketingAirlineCode}${seg.marketingFlightNumber}`
                }))
                
                const operatedByString = getOperatedByString(mappedSegments, flights, airlines)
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
        
        return ""
    }

    const displayAirlineName = getOperatorName()
     return (
              <div className={styles.flightSection}>
                <div className={styles.noSeatsAvailable}>
                  <div className={styles.noSeatsMessage}>
                    <span className={styles.mainMessage}>Seat selection is not available in this flight</span>
                    {displayAirlineName && (
                      <span className={styles.operatorNote}>
                          This flight is operated by {displayAirlineName}.
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          }