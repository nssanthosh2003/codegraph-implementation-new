import * as styles from "./bound.css";
import { useSeatMapStore } from "../../store/seatmapsStore";
import { useSeatServiceStore } from "../../store/seat-service-store";
import { Icon } from "@nevioservicecenter/design-system";
import { useGlobalStore } from "@/globalStore";
import { useEffect, useRef } from "react";
import { handleBoundClick } from "../../utils/boundUtils";

interface BoundProps {
  flightLegs: any[][];
  currentActiveBound: number;
  selectedFlightLeg: number;
  passengers: Array<{ type: string }>;
}

export function Bound({ flightLegs, currentActiveBound, selectedFlightLeg, passengers }: BoundProps) {

  const activeSegmentIndex = useSeatMapStore(state => state.activeSegmentIndex);
  const activeBoundIndex = useSeatMapStore(state=>state.activeBoundIndex);
  const isSubmitting = useSeatServiceStore((state) => state.isSubmitting);
  
  // Track loading states for each flight to prevent concurrent API calls
  const loadingFlights = useRef<Set<string>>(new Set());
  
  const handleboundclick = async (boundIdx: number, segmentIdx: number, flightid: string) => {
    if (isSubmitting) {
      return;
    }

    await handleBoundClick(boundIdx, segmentIdx, flightid, loadingFlights);
  }

  // Automatically call seatmap API for any active segment
  useEffect(() => {
    if (
      flightLegs.length > activeBoundIndex && 
      flightLegs[activeBoundIndex]?.length > activeSegmentIndex
    ) {
      const currentSegment = flightLegs[activeBoundIndex][activeSegmentIndex];
      if (currentSegment?.flightId) {
        handleboundclick(activeBoundIndex, activeSegmentIndex, currentSegment.flightId);
      }
    }
  }, [activeSegmentIndex, activeBoundIndex, flightLegs]);

  
  return (
  <div className={styles.boundsContainer}>
        <div className={styles.boundsTabsWrapper}>
              {Array.from({ length: flightLegs.length }, (_, boundIdx) => {
                const boundSegments = flightLegs[boundIdx] || [];
                return [
                  ...Array.from({ length: boundSegments.length }, (_, segmentIdx) => {
                    const leg = boundSegments[segmentIdx];
                    const isCurrentBoundSegment = boundIdx === currentActiveBound;
                    const isActiveSegment = segmentIdx === activeSegmentIndex && boundIdx === activeBoundIndex;
                    
                    // Check if all eligible passengers have seats selected for this specific segment
                    const eligiblePassengers = passengers.filter(p => p.type !== "INF");
                    const currentLegSeats = useSeatMapStore.getState().getSelectedSeatsByFlight(leg.flightId);
                    const selectedSeatsCount = Object.keys(currentLegSeats).length;
                    const allSeatsSelected = eligiblePassengers.length > 0 && selectedSeatsCount === eligiblePassengers.length;
                    return (
                      <div key={leg.flightId} className={styles.boundTabContainer}>
                        <button
                          data-testid={`bound${boundIdx}-segment${segmentIdx}`}
                          className={isActiveSegment ? styles.boundButtonActive : styles.boundButton}
                          disabled={isSubmitting}
                          onClick={() => handleboundclick(boundIdx, segmentIdx,leg.flightId)}
                          aria-label={`Select flight ${leg.origin} to ${leg.destination}${allSeatsSelected ? ', seats selected' : ''}`}
                        >
                          {leg.origin}-{leg.destination}
                          <span className={styles.checkedIcon}>
                          {allSeatsSelected && isActiveSegment && <Icon variant="checked" size="large"/>}
                          {allSeatsSelected && !isActiveSegment && <Icon variant="blackchecked" size="large"/>}
                          </span>
                          
                        </button>
                      </div>
                    );
                  }),
                  // Add separator after each bound's segments (except the last bound)
                  ...(boundIdx < flightLegs.length - 1 ? [
                    <div key={`separator-${boundIdx}`} className={styles.boundSeparator}></div>
                  ] : [])
                ];
              })}
        </div>
      </div>
  )};