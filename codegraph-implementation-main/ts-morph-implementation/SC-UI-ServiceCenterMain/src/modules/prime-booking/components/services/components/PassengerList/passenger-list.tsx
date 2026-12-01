"use client"

import React, { useEffect, KeyboardEvent } from "react"
import { useSeatServiceStore } from "../../store/seat-service-store"
import { useSeatMapStore } from "../../store/seatmapsStore"
import { useServicesStore } from "../../store/servicesStore"
import { useI18n } from "@/common/contexts/i18n-context"
import * as styles from './passenger-list.css'
import type { Passenger } from "../../lib/types"
import { useGlobalStore } from "@/common/store/globalStore"
import { Tooltip } from "@nevioservicecenter/design-system"
import { calculateServicePrice } from "../../utils/functions"
import { createCartDisplayString, getServiceTabName, groupServicesByTabName } from '../../utils/cart-service-utils'
import { SelectionTooltip } from '../Tooltip/SelectionTooltip'
import { 
  getEligiblePassengers, 
  getPassengerServiceDisplay,
  hasSelectedSeat,
  getPassengerSeatNumber
} from '../../utils/passengerUtils'
import { 
  getPassengerSeatCounts
} from '../../utils/seatSelectionUtils'
import { getPassengerPrice } from '../../utils/seatPricingUtils'
import { capitalize } from '../../utils/formattingUtils'
 
interface PassengerListProps {
  passengers: Passenger[]
  selectedPassenger: string
  flightLegs?: any[] // Array of flight legs for calculating total legs
  activeBound?: number // 0-based bound index to match seat map component
  currencyCode?: string // Currency code for price formatting
  onSelectPassenger: (passengerId: string) => void
  onApply?: (seatDetails: { bound: number; seats: Record<string, string>; totalPrice: number }) => void
}

export function PassengerList({ passengers, selectedPassenger, flightLegs = [], activeBound: propActiveBound, currencyCode, onSelectPassenger, onApply }: PassengerListProps) {
  const { activeBound: storeActiveBound, activeTab, isSubmitting } = useSeatServiceStore()
  const { getHomeLabel } = useI18n()
  const activeSegmentIndex = useSeatMapStore((state: any) => state.activeSegmentIndex);
  const activeBoundIndex = useSeatMapStore((state: any) => state.activeBoundIndex);

  // Hover state for tooltip
  const [hoveredPassenger, setHoveredPassenger] = React.useState<string | null>(null)
  const [hoverPosition, setHoverPosition] = React.useState<{ x: number; y: number }>({ x: 0, y: 0 })

  // Use activeBound prop if provided (0-based), otherwise fall back to store (convert 1-based to 0-based)
  const activeBound = propActiveBound !== undefined ? propActiveBound : (storeActiveBound - 1);

  // getEligiblePassengers function moved to passengerUtils
  const eligiblePassengers = getEligiblePassengers(passengers, useServicesStore.getState().flightLevelServices);
  const { setBoundSeats, bounds, setBounds } = useGlobalStore()

  // Use seatmap store for seat selections and pricing
  const { 
    selectedSeats: seatMapSelectedSeats,
    getPassengerSeatCountForBound
  } = useSeatMapStore()
  



  // Clear all seat selections on component mount (fresh start)
  useEffect(() => {
    // Clear seat selections on component mount for fresh start
    const { clearAllSelectedSeats } = useSeatMapStore.getState();
    clearAllSelectedSeats();
  }, []); // Empty dependency array means this runs only once on mount

  // Auto-select first eligible passenger as default - both for single and multiple passengers (exclude INF)
  useEffect(() => {
    const eligiblePassengers = getEligiblePassengers(passengers, useServicesStore.getState().flightLevelServices);    
    if (eligiblePassengers.length > 0) {
      // Check if current selectedPassenger is valid (exists in eligible passengers list)
      const isSelectedPassengerValid = selectedPassenger && eligiblePassengers.some(p => p.id === selectedPassenger)

      if (!isSelectedPassengerValid) {
        // If no valid passenger is selected, select the first eligible one
        console.log(`🎯 Auto-selecting passenger: ${eligiblePassengers[0].id} (${eligiblePassengers[0].type})`);
        onSelectPassenger(eligiblePassengers[0].id)
      } else {
        console.log(`✅ Current selection is valid: ${selectedPassenger}`);
      }
    }
    console.log('🎯 === END SMART PASSENGER SELECTION ===');
  }, [passengers, selectedPassenger, onSelectPassenger])

  // capitalize function moved to formattingUtils

  // Create passenger names map for tooltip
  const passengerNames = passengers.reduce((acc, passenger) => {
    const title = capitalize(passenger.title || '')
    const firstName = capitalize(passenger.firstName || '')
    const lastName = capitalize(passenger.lastName || '')
    acc[passenger.id] = `${title}${title ? '.' : ''}${firstName} ${lastName}`.trim()
    return acc
  }, {} as { [passengerId: string]: string })

  // getPassengerPrice function moved to seatPricingUtils


  const handleSelectPassenger = (passengerId: string) => {
    if (isSubmitting) return
    onSelectPassenger(passengerId)
  }

  // Tooltip hover handlers
  const handlePassengerHover = (passengerId: string, event: React.MouseEvent) => {
    const rect = event.currentTarget.getBoundingClientRect()
    setHoverPosition({ x: rect.left + rect.width / 2, y: rect.top })
    setHoveredPassenger(passengerId)
  }

  const handlePassengerLeave = () => {
    setHoveredPassenger(null)
  }

  const totalamt = eligiblePassengers.reduce((sum, passenger) => {
    const passengerSelections = useSeatServiceStore.getState().getPassengerSelection(passenger.id);
    const price = passengerSelections ? calculateServicePrice(passengerSelections) : 0;
    return sum + getPassengerPrice(
      passenger.id,
      activeBound,
      seatMapSelectedSeats,
      (passengerId: string) => {
        const selections = useSeatServiceStore.getState().getPassengerSelection(passengerId);
        return selections || null;
      },
      () => price
    );
  }, 0);

  return (
    <>
    <div className={styles.passengerList}>
      <div className={styles.passengerHeader}>
        <span className={styles.passengerHeaderTitle}>{getHomeLabel("passengers","Passengers")}</span>
        <span className={styles.passengerCount}>
          {(() => {
            const passengerCount = passengers.filter(p => p.type !== "INF").length;
            return passengerCount === 1 
              ? `${passengerCount} ${getHomeLabel("traveler","traveller")}` 
              : `${passengerCount} ${getHomeLabel("travelers","travellers")}`;
          })()}
        </span>
      </div>
      {passengers.filter(passenger => passenger.type !== "INF").map((passenger) => {
        const passengerType = passenger.type || '';
        const sameTypePassengers = passengers.filter(p => p.type === passengerType && p.type !== "INF");
        const typeIndex = sameTypePassengers.findIndex(p => p.id === passenger.id) + 1;
        return (
          <div
            key={passenger.id}
            data-testid={`passenger-${passenger.type}${typeIndex}`}
            className={selectedPassenger === passenger.id ? styles.passengerCardActive : styles.passengerCardContainer}
            onClick={() => handleSelectPassenger(passenger.id)}
            onMouseEnter={(e) => handlePassengerHover(passenger.id, e)}
            onMouseLeave={handlePassengerLeave}
            onKeyDown={(e: KeyboardEvent<HTMLDivElement>) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleSelectPassenger(passenger.id);
              }
            }}
            role="button"
            tabIndex={0}
            aria-label={`Select passenger ${passenger.firstName} ${passenger.lastName}, ${passenger.type} ${typeIndex}`}
            aria-pressed={selectedPassenger === passenger.id}
          >
          <div className={styles.passengerName}>
                {capitalize(passenger.title)}.{capitalize(passenger.firstName)} {capitalize(passenger.lastName)} <span className={styles.passengerType}> {passenger.type} {typeIndex}</span>
              </div>
              <div data-testid={`selected-seat-${passenger.type}-${typeIndex}`} className={styles.addtionalinfo}>
                <div className={styles.serviceCount}>
                  {getPassengerServiceDisplay(
                    passenger.id,
                    seatMapSelectedSeats,
                    flightLegs,
                    activeBoundIndex,
                    activeSegmentIndex,
                    activeBound,
                    (passengerId: string) => {
                      const selections = useSeatServiceStore.getState().getPassengerSelection(passengerId);
                      return selections || null;
                    },
                    (selections) => {
                      const passengerSelections = useSeatServiceStore.getState().getPassengerSelection(passenger.id);
                      return passengerSelections ? createCartDisplayString(passengerSelections) : '';
                    },
                    activeTab
                  )}
                </div>
              </div>
        </div>
        )
      })}
      </div>
      
      {/* Selection Tooltip */}
      {hoveredPassenger && (
        <SelectionTooltip
          hoveredElement={{
            elementId: hoveredPassenger,
            position: hoverPosition,
            tooltipPosition: 'right'
          }}
          passengerId={hoveredPassenger}
          passengers={passengers}
          flightLegs={flightLegs}
          currencyCode={currencyCode}
        />
      )}
      </>
  )
}
