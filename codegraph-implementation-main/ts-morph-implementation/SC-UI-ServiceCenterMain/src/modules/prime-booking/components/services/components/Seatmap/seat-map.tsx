"use client"

import * as styles from "./seat-map.css"
import * as tooltipStyles from "./seatTooltip.css"
import type { seat as SeatType, FlightLeg } from "../../lib/types"
import { useState, useEffect, useRef, useMemo } from "react"
import { useI18n } from "@/common/contexts/i18n-context"
import { useSeatMapStore } from "../../store/seatmapsStore"
import { useServicesStore } from "../../store/servicesStore"
import { useSeatServiceStore } from "../../store/seat-service-store"
import { useGlobalStore } from "@/common/store/globalStore"
import { getSeatTooltipContent, getTooltipPosition } from "../../utils/seatTooltipUtils"
import { Seat, SelectedSeat, Icon } from "@nevioservicecenter/design-system"
import { Legend } from "./legend"
import { Bound } from "./bound"
import { NoSeatSelection } from "./noseatselection"
import { SeatTooltip } from "./SeatTooltip"
import { ComponentVisibilityWrapper } from "@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper"
import { useCurrentFeatureUIID } from "@/common/utils/featureUtils"
import UI_KEY_Translation from "@/ui-key-translation.json"
import { LoadingSpinner } from "@/common/components/ui/loading-spinner"

// Imported utilities
import { findSeatByCoordinates,findFacilityByCoordinates,isExitRowPosition,getCurrencySymbol,getFacilityIcon,getPassengerInitials,transformSeatData,getColumnLabelForPosition,handleSeatClick as handleSeatClickUtil,getSeatPrice } from "../../utils/seatUtils"
import { getWingAreaRowStyle,getDesignSystemSeatType,shouldShowCurrencySymbol,getSeatText } from "../../utils/seatTypeUtils"
import { handleSeatSelection,getPassengerForSeat,isSeatTrulyBlocked } from "../../utils/passengerAssignmentUtils"
import { createHighlightSuggestedSeats,createClearSuggestedSeats } from "../../utils/seatSuggestionUtils"
import { handleSeatHover as handleSeatHoverUtil, handleSeatLeave as handleSeatLeaveUtil } from "../../utils/seatTooltipUtils"
import { useScrollHandling } from "../../hooks/useScrollHandling"


interface SeatMapProps {
  flightLegs: FlightLeg[][] // Nested structure: [[bound1 segments], [bound2 segments]]
  seats: SeatType[]
  selectedSeats: Record<string, string>
  selectedPassenger: string
  passengers: any[] // Array of passengers for automatic assignment
  onSeatClick: (seatId: string) => void
  activeBound?: number
  setSelectedPassenger?: (passengerId: string) => void // For auto-advancing passengers
}

export function SeatMap({ flightLegs,selectedPassenger, passengers = [], onSeatClick, activeBound, setSelectedPassenger }: SeatMapProps) {
  const [selectedFlightLeg, setSelectedFlightLeg] = useState(0)
  const [suggestedSeats, setSuggestedSeats] = useState<string[]>([])
  const [hoveredSeat, setHoveredSeat] = useState<{seatId: string, seat: any, position: {x: number, y: number}, tooltipPosition: 'top' | 'bottom' | 'left' | 'right'} | null>(null)
  
  const { getHomeLabel } = useI18n()
  const activeSegmentIndex = useSeatMapStore(state => state.activeSegmentIndex);
  const activeBoundIndex = useSeatMapStore(state=>state.activeBoundIndex);
  const isSubmitting = useSeatServiceStore((state) => state.isSubmitting);
  const currentFeatureUIID = useCurrentFeatureUIID();
  
  // Store access
  useServicesStore();
  const seatContainerRef = useRef<HTMLDivElement>(null);

  const { 
    seatmaps,
    loading,
    error,
    setSelectedFlightLeg: setStoreSelectedFlightLeg,
    selectedFlightLeg: storeSelectedFlightLeg,
    setSelectedSeat: setSeatMapSelectedSeat,
    removeSelectedSeat: removeSeatMapSelectedSeat,
    selectedSeats: seatMapSelectedSeats,
    clearExpiredCache,
  } = useSeatMapStore()
  
  useEffect(() => {
    setSelectedFlightLeg(storeSelectedFlightLeg)
  }, [storeSelectedFlightLeg])

  // Clear tooltip when selected passenger changes to ensure fresh passenger context
  useEffect(() => {
    setHoveredSeat(null)
    // Also clear any suggested seats since they're based on previous passenger context
    clearSuggestedSeats()
  }, [selectedPassenger])
  
  const { checkoutData, bounds } = useGlobalStore();
  const checkoutId = checkoutData?.checkoutId;
  const currencyCode = bounds?.[0]?.sku?.prices?.totalPrices?.[0]?.curCode || 'EUR';
  
  const availableFlightLegs = useMemo(() => {
    return flightLegs[activeBoundIndex] || [];
  }, [flightLegs, activeBoundIndex]);

  useEffect(() => {
    clearExpiredCache();
  }, []);

  useEffect(() => {
    if (availableFlightLegs.length > 0) {
      const validFlightLegIndex = Math.min(selectedFlightLeg, availableFlightLegs.length - 1)
      if (validFlightLegIndex !== selectedFlightLeg) {
        setSelectedFlightLeg(validFlightLegIndex)
        setStoreSelectedFlightLeg(validFlightLegIndex)
      }
    }
  }, [availableFlightLegs, selectedFlightLeg])

  // Data preparation
  const storeSeatmaps = seatmaps || [];
  const dimensions = storeSeatmaps?.[0]?.decks?.[0]?.deckDimensions
  const seat = storeSeatmaps?.[0]?.decks?.[0]?.seats
  const facilities = (storeSeatmaps?.[0]?.decks?.[0] as any)?.facilities || (storeSeatmaps?.[0] as any)?.facilities || []

  const gridLength = dimensions?.length
  const gridWidth = dimensions?.width   
  const startwings= dimensions?.startWingsX
  const endwings = dimensions?.endWingsX
  const exitRowsX = dimensions?.exitRowsX || []

  const seatData = transformSeatData(seat)

  console.log("checking seat data structure",seatData);
  
  // Custom hook for scroll handling
  const { currentVisibleRow } = useScrollHandling({
    dimensions,
    seatData,
    facilities,
    seatContainerRef
  });

  // Suggestion helpers
  const highlightSuggestedSeats = createHighlightSuggestedSeats(
    availableFlightLegs,
    activeSegmentIndex,
    activeBoundIndex,
    seat,
    passengers,
    exitRowsX,
    setSuggestedSeats
  );
  
  const clearSuggestedSeats = createClearSuggestedSeats(setSuggestedSeats);



  // Seat click handler using utility function
  const handleSeatClick = (seatId: string) => {
    if (isSubmitting) {
      return;
    }

    handleSeatClickUtil({
      seatId,
      seat,
      passengers,
      selectedPassenger,
      availableFlightLegs,
      activeSegmentIndex,
      activeBoundIndex,
      exitRowsX,
      seatMapSelectedSeats,
      onSeatClick,
      clearSuggestedSeats,
      highlightSuggestedSeats,
      getDesignSystemSeatType,
      isExitRowPosition,
      useSeatMapStore,
      setSelectedPassenger,
      suggestedSeats
    });
  };

  // Tooltip hover handlers using utility functions
  const handleSeatHover = (seatId: string, seat: any, event: React.MouseEvent, rowNumber: number, yCoordinate: number, xCoordinate: number) => {
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    handleSeatHoverUtil(
      seatId,
      seat,
      rect,
      rowNumber,
      yCoordinate,
      xCoordinate,
      selectedPassenger,
      passengers,
      gridLength,
      gridWidth,
      setHoveredSeat
    );
  };

  const handleSeatLeave = () => {
    handleSeatLeaveUtil(setHoveredSeat);
  };

  // Create tooltip content using utility function with fresh passenger context
  const createTooltipContent = (seat: any, seatId: string) => {
    // Filter travelers by selected passenger ID for tooltip
    const relevantTraveler = seat.travelers?.find(traveler => traveler.id === selectedPassenger);
    const filteredSeatDataForTooltip = {
      ...seat,
      travelers: relevantTraveler ? [relevantTraveler] : seat.travelers
    };
    
    // Debug tooltip traveler matching
    if (!relevantTraveler && seat.travelers?.length > 0) {
      console.log(`[SeatTooltip] No matching traveler for selectedPassenger "${selectedPassenger}" in tooltip for seat ${seatId}, using fallback`);
    }
    
    const tooltipData = getSeatTooltipContent({
      seat: filteredSeatDataForTooltip,
      seatId,
      currencyCode,
      getDesignSystemSeatType: (s, id) => getDesignSystemSeatType(s, id, selectedPassenger, exitRowsX),
      selectedPassenger,
      passengers
    })
    
    return (
      <div className={tooltipStyles.tooltipContainer}>
        <div className={tooltipStyles.tooltipContent}>
          <div className={tooltipStyles.tooltipHeader}>
            <div className={tooltipStyles.seatBadge}>
              {tooltipData.seatId}
            </div>
            <div className={tooltipStyles.discountBadge}>
              {tooltipData.discount}
            </div>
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
            {tooltipData.className}
          </div>
          
          <hr />
          
          <div className={tooltipStyles.statusText}>
            {tooltipData.status}
          </div>
        </div>
      </div>
    )
  };

  return (
    <ComponentVisibilityWrapper
      type="component"
      featureUI_ID={currentFeatureUIID}
      componentUI_ID={UI_KEY_Translation.components["seatMap"]}
      defaultVisible={true}
      defaultEnable={true}
    >
      <div className={styles.seatMapContainer}>
        <ComponentVisibilityWrapper
          type="field"
          featureUI_ID={currentFeatureUIID}
          componentUI_ID={UI_KEY_Translation.components["seatMap"]}
          fieldUI_ID={UI_KEY_Translation.fields["seatMapBoundTabs"]}
          defaultVisible={true}
          defaultEnable={true}
        >
          <Bound 
            flightLegs={flightLegs}
            currentActiveBound={activeBoundIndex}
            selectedFlightLeg={activeSegmentIndex}
            passengers={passengers}
          />
        </ComponentVisibilityWrapper>

        <div className={styles.seatGridVertical}>
 
        {loading || (!storeSeatmaps.length && !error) ? (
          <div style={{paddingTop: "100px"}}>
          <LoadingSpinner 
                  size="lg" 
                  text={getHomeLabel("loading", "Loading seat...")} 
                />
                </div>
        ) : error ? (
          <NoSeatSelection 
            flightlegs={flightLegs}
          />
        ) : (
          <>
          <Legend />
          {/* <div className={styles.verticalAircraftWrapper} > */}
            
            <div 
              className={styles.seatContainerVertical} 
              ref={seatContainerRef}
              role="application"
              aria-label="Interactive seat map - use arrow keys to navigate seats"
            >
              {/* Dynamic Column headers using Y coordinates (width) and current visible row */}
              <div className={styles.columnNumberContainerVertical}>
                <div className={styles.columnNumberSpacerVertical}></div>
                {Array.from({ length: gridWidth }, (_, y) => {
                  // Get column label considering facilities and nearby seats
                  const columnLabel = getColumnLabelForPosition(currentVisibleRow, y, seatData, facilities);
                  
                  return (
                    <div key={y} className={styles.seatColumnVertical}>
                      <div className={styles.columnLabelVertical}>{columnLabel}</div>
                    </div>
                  )
                })}
                <div className={styles.columnNumberSpacerVertical}></div>
              </div>

              {/* Nested loops: Outer loop = X coordinate (length), Inner loop = Y coordinate (width) */}
              {Array.from({ length: gridLength }, (_, x) => {
                const xCoordinate = x + 1 // Convert to 1-based coordinate
                
                // Get row number from any seat at this x coordinate
                const seatAtX = seatData.find((s: any) => s.x === xCoordinate)
                const rowNumber = seatAtX?.row || xCoordinate
                
                // Check if this X coordinate has any seats
                const hasSeatsInRow = seatData.some((s: any) => s.x === xCoordinate)
                
                // Check if this row is in wing area
                const isWingArea = startwings && endwings && xCoordinate >= startwings && xCoordinate <= endwings

                return (
                  <div key={xCoordinate}>
                    {/* Handle exit row spacing - render above seats if it's an exit row */}
                    {isExitRowPosition(xCoordinate, exitRowsX) && (
                      <div className={styles.exitRowSpacing}>
                        <div className={styles.exitArrowLeft}>
                          <Icon variant="leftarrow" size="large" />
                        </div>
                        <div className={styles.exitArrowRight}>
                          <Icon variant="rightarrow" size="large" />
                        </div>
                      </div>
                    )}
                    {/* Main seat row using nested Y loop */}
                    <div className={getWingAreaRowStyle(xCoordinate, startwings, endwings, styles.seatRowVertical, {
                      wingAreaRow: styles.wingAreaRow,
                      wingAreaRowFirst: styles.wingAreaRowFirst,
                      wingAreaRowLast: styles.wingAreaRowLast,
                      wingAreaRowFirstAndLast: styles.wingAreaRowFirstAndLast
                    })}>
                      <div className={styles.leftRowNumberVertical}>{hasSeatsInRow ? rowNumber : ''}</div>
                      <div className={styles.seatsVertical}>
                        {Array.from({ length: gridWidth }, (_, y) => {
                          const yCoordinate = y // Use 0-based coordinate
                          
                          // Find seat at these exact coordinates
                          const seatAtCoords = findSeatByCoordinates(seat, xCoordinate, yCoordinate)
                          
                          // Find facility at these exact coordinates
                          const facility = findFacilityByCoordinates(facilities, xCoordinate, yCoordinate)
                          
                          // If there's a facility at this position, show facility icon
                          if (facility) {
                            return (
                              <div key={`${xCoordinate}-${yCoordinate}`} className={styles.facilityWrapper}>
                                <div className={styles.facilityIcon}>
                                  <Icon 
                                    variant={getFacilityIcon(facility.code)} 
                                    size="large"
                                  />
                                </div>
                              </div>
                            )
                          }
                          
                          // If there's a seat at this position, show seat
                          if (seatAtCoords) {
                            const seatId = seatAtCoords.seatNumber
                            
                            // Get current flight information for checking seat selection
                            const currentFlightLeg = availableFlightLegs[activeSegmentIndex];
                            const currentFlightId = currentFlightLeg?.flightId || `flight${activeBoundIndex + 1}-${activeSegmentIndex}`;
                            
                            // Get fresh store state for seat selection
                            const currentFlightSeats = useSeatMapStore.getState().getSelectedSeatsByFlight(currentFlightId);
                            const eligiblePassengers = passengers.filter(p => p.type !== "INF");
                            // console.log("eligiblepassenger",eligiblePassengers)
                            // console.log("---------------------------------------------")
                            // Find which passenger has this seat selected
                            let selectedPassengerForSeat = null;
                            for (const [passengerId, seatData] of Object.entries(currentFlightSeats)) {
                              if (seatData.seatNumber === seatId) {
                                selectedPassengerForSeat = eligiblePassengers.find(p => p.id === passengerId);
                                // console.log("checking selectedpassengerseat",selectedPassengerForSeat)
                                break;
                              }
                            }
                            
                            // Filter travelers by selected passenger ID to get the relevant traveler data
                            const relevantTraveler = seatAtCoords.travelers?.find(traveler => traveler.id === selectedPassenger);
                            
                            // Create seat data with filtered traveler for consistent processing
            // If no matching traveler found (e.g., after flight replacement), preserve all travelers for fallback logic
            const filteredSeatData = {
              ...seatAtCoords,
              travelers: relevantTraveler ? [relevantTraveler] : seatAtCoords.travelers
            };
            
            // Debug logging for traveler matching issues during flight replacement
            if (!relevantTraveler && seatAtCoords.travelers?.length > 0) {
              console.log(`[SeatMap] No matching traveler for selectedPassenger "${selectedPassenger}" in seat ${seatId}, available travelers:`, seatAtCoords.travelers.map(t => t.id));
            }
                            
                            const isOccupied = isSeatTrulyBlocked(filteredSeatData, selectedPassenger, passengers, exitRowsX);
                            const isSuggested = suggestedSeats.includes(seatId)
                            
                            // Check if this seat type should show suggestion styling - use filtered data
                            const seatType = getDesignSystemSeatType(filteredSeatData, seatId, selectedPassenger, exitRowsX)
                            const shouldHighlight = isSuggested && ['free', 'paid', 'extraLegRoom', 'bassinet'].includes(seatType)
                            const showCurrencySymbol = shouldShowCurrencySymbol(filteredSeatData, seatId, selectedPassengerForSeat, selectedPassenger,exitRowsX)
                            const currencySymbol = getCurrencySymbol(currencyCode);
                            
                            // Get seat text using the utility function with filtered data
                            const seatText = getSeatText(
                              filteredSeatData,
                              seatId,
                              selectedPassengerForSeat,
                              showCurrencySymbol,
                              currencySymbol,
                              getPassengerInitials
                            );
                            
                            return (
                              <ComponentVisibilityWrapper
                                key={`${xCoordinate}-${yCoordinate}`}
                                type="field"
                                featureUI_ID={currentFeatureUIID}
                                componentUI_ID={UI_KEY_Translation.components["seatMap"]}
                                fieldUI_ID={UI_KEY_Translation.fields["seatMapSeatSelect"]}
                                defaultVisible={true}
                                defaultEnable={true}
                              >
                                <div className={styles.seatWrapper}>
                                  <div 
                                    className={shouldHighlight ? styles.suggestedSeat : undefined} 
                                    style={{ position: 'relative' }}
                                    onMouseEnter={(e) => handleSeatHover(seatId, filteredSeatData, e, rowNumber, yCoordinate, xCoordinate)}
                                    onMouseLeave={handleSeatLeave}
                                  >
                                    {selectedPassengerForSeat ? (
                                      <SelectedSeat
                                        onClick={() => !isOccupied && handleSeatClick(seatId)}
                                        seatText={seatText}
                                        testId={`seat${seatId}`}
                                        aria-label={`Selected seat ${seatId}, ${seatType} class`}
                                        role="button"
                                        tabIndex={0}
                                      />
                                    ) : (
                                      <Seat
                                        type={seatType}
                                        onClick={() => !isOccupied && handleSeatClick(seatId)}
                                        seatText={seatText}
                                        testId={`seat${seatId}`}
                                        aria-label={`Seat ${seatId}, ${seatType} class, ${seatText}`}
                                        role="button"
                                        tabIndex={0}
                                      />
                                    )}
                                  </div>
                                </div>
                              </ComponentVisibilityWrapper>
                            )
                          }

                          // Empty position - skip this coordinate (aisle or gap)
                          return (
                            <div key={`${xCoordinate}-${yCoordinate}`} className={styles.seatEmpty}></div>
                          )
                        })}
                      </div>
                      
                      <div className={styles.rightRowNumberVertical}>{hasSeatsInRow ? rowNumber : ''}</div>
                    </div>
                  </div>
                )
              })}
            </div>
          {/* </div> */}
        </>
        )}

      </div>
  
      
      {/* External Tooltip with fresh passenger context */}
      {hoveredSeat && (
        <SeatTooltip  
          hoveredSeat={hoveredSeat}
          currencyCode={currencyCode}
          getDesignSystemSeatType={(seat, seatId) => getDesignSystemSeatType(seat, seatId, selectedPassenger,exitRowsX)}
        />
      )}
    </div>
    </ComponentVisibilityWrapper>
  )
}