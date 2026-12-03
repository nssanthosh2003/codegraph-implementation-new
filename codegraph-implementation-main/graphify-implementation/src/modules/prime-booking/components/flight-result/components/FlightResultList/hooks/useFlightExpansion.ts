import { useEffect, useRef } from 'react'

interface UseFlightExpansionProps {
  isRoundTripSearch: boolean
  cartItemBeingChanged: any
  priceFilteredFlights: any[]
  bounds: any[]
  boundFlightRowIndices: any
  selectedFareCardFromCart: any
  setExpandedFareCard: (card: any) => void
  setBoundFlightRowIndex: (boundIndex: number, flightIndex: number) => void
  flightsData: any
  currentTripPhase: string
  expandedFareCard: any
  updateScrollOffset: () => void
  setHighlightedColumn?: (column: any) => void
  highlightedColumn?: any
}

export function useFlightExpansion({
  isRoundTripSearch,
  cartItemBeingChanged,
  priceFilteredFlights,
  bounds,
  boundFlightRowIndices,
  selectedFareCardFromCart,
  setExpandedFareCard,
  setBoundFlightRowIndex,
  flightsData,
  currentTripPhase,
  expandedFareCard,
  updateScrollOffset,
  setHighlightedColumn,
  highlightedColumn
}: UseFlightExpansionProps) {
  // Track if user has made a selection to prevent restoration override
  const hasUserInteracted = useRef(false)
  const cartRestorationCompleted = useRef(false)
  const browsingRestorationDone = useRef(false) // Prevent re-running after initial outbound restore
  // Normalize cabin class for consistent highlighting
  const normalizeCabinClass = (cabinClass: string): string => {
    if (!cabinClass) return ''
    const normalized = cabinClass.toLowerCase().trim()
    
    // Handle Premium Economy FIRST to avoid Economy match
    if (normalized.includes('premium') && normalized.includes('economy')) return 'premium economy'
    if (normalized === 'premium economy' || normalized === 'premiumeconomy') return 'premium economy'
    
    // Then other cabin classes
    if (normalized === 'economy' || normalized === 'eco') return 'economy'
    if (normalized === 'business' || normalized.includes('business')) return 'business'
    if (normalized === 'first class' || normalized === 'first') return 'first'
    
    return normalized
  }

  // Track if user has made a selection to prevent restoration from overriding user choices
  useEffect(() => {
    if (highlightedColumn && cartRestorationCompleted.current) {
      hasUserInteracted.current = true
    }
  }, [highlightedColumn])

  // Reset user interaction flag when starting cart editing
  useEffect(() => {
    if (cartItemBeingChanged !== null) {
      hasUserInteracted.current = false
      cartRestorationCompleted.current = false
    }
  }, [cartItemBeingChanged])

  // Restore correct flight row expansion for round-trip bound editing
  useEffect(() => {
    if (isRoundTripSearch && cartItemBeingChanged !== null && priceFilteredFlights.length > 0) {
      // Don't override user's new selections during cart editing
      if (hasUserInteracted.current) {
        return
      }

      const boundIndex = cartItemBeingChanged
      const storedFlightRowIndex = boundFlightRowIndices[boundIndex]

      // Try to get cabin class from selectedFareCardFromCart or bound item
      let cabinClass = selectedFareCardFromCart?.cabinClass
      if (!cabinClass && bounds[boundIndex]) {
        const boundItem = bounds[boundIndex]
        // Try to extract cabin class from bound item
        cabinClass = boundItem.cabinClass || 
                    boundItem.fareType ||
                    boundItem.selectedCabin ||
                    boundItem.cabin ||
                    boundItem.selectedFare?.cabinClass ||
                    boundItem.selectedFare?.cabin
        
        // If still no cabin class, check if there's a SKU reference we can use
        if (!cabinClass && boundItem.SKUName) {
          // For cart editing, skip highlighting if we can't determine the right cabin class
          return
        }
      }

      if (storedFlightRowIndex !== undefined && storedFlightRowIndex !== null && storedFlightRowIndex < priceFilteredFlights.length) {
        setExpandedFareCard({ flightIndex: storedFlightRowIndex, fareType: cabinClass })
        
        // Restore highlighting for cart editing - only if we have a valid cabin class and user hasn't interacted
        if (setHighlightedColumn && cabinClass && !hasUserInteracted.current) {
          const normalizedCabinClass = normalizeCabinClass(cabinClass)
          // Only highlight if we successfully normalized and it's not just a fallback to original
          if (normalizedCabinClass && ['economy', 'business', 'first', 'premium economy'].includes(normalizedCabinClass)) {
            setHighlightedColumn({ flightIndex: storedFlightRowIndex, cabinClass: normalizedCabinClass })
            cartRestorationCompleted.current = true
          }
        }
      } else if (selectedFareCardFromCart?.flightId) {
        // Fallback: Find flight by flightId and time from selectedFareCardFromCart
        const flightIndex = priceFilteredFlights.findIndex((product: any) => {
          const segments = product.segments
          if (segments && segments.length > 0 && segments[0].flightId === selectedFareCardFromCart.flightId) {
            // Also verify departure and arrival times for exact match
            const firstSegment = segments[0]
            const lastSegment = segments[segments.length - 1]
            const firstFlight = flightsData?.[firstSegment?.flightId]
            const lastFlight = flightsData?.[lastSegment?.flightId]
            const departureTime = firstFlight?.departure?.dateTime
            const arrivalTime = lastFlight?.arrival?.dateTime

            return departureTime === selectedFareCardFromCart.departureTime &&
              arrivalTime === selectedFareCardFromCart.arrivalTime
          }
          return false
        })

        if (flightIndex !== -1) {
          setExpandedFareCard({ flightIndex, fareType: cabinClass })
          // Store this index for future use
          setBoundFlightRowIndex(boundIndex, flightIndex)
          
          // Restore highlighting for cart editing - only if we have a valid cabin class and user hasn't interacted
          if (setHighlightedColumn && cabinClass && !hasUserInteracted.current) {
            const normalizedCabinClass = normalizeCabinClass(cabinClass)
            // Only highlight if we successfully normalized and it's not just a fallback to original
            if (normalizedCabinClass && ['economy', 'business', 'first', 'premium economy'].includes(normalizedCabinClass)) {
              setHighlightedColumn({ flightIndex, cabinClass: normalizedCabinClass })
              cartRestorationCompleted.current = true
            }
          }
        }
      } else {
        // No stored flight row - let auto-selection logic in Farecard handle it
      }
    }
    // NOTE: Removed bounds from dependencies to prevent automatic clearing during return flight browsing
  }, [cartItemBeingChanged, isRoundTripSearch, priceFilteredFlights.length, boundFlightRowIndices, selectedFareCardFromCart, setExpandedFareCard, setBoundFlightRowIndex])

  // Handle fare card expansion when switching trip phases (not during cart editing)
  useEffect(() => {
    // Block auto-expansion on return phase with a bound already selected
    if (bounds.length > 0 && currentTripPhase !== 'outbound') {
      browsingRestorationDone.current = false // Reset so next outbound visit can restore
      return
    }

    // Only restore once per outbound tab visit — don't re-run after user clicks a card
    if (browsingRestorationDone.current) {
      return
    }

    if (isRoundTripSearch && cartItemBeingChanged === null && priceFilteredFlights.length > 0 && selectedFareCardFromCart) {
      const flightIndex = priceFilteredFlights.findIndex((product: any) => {
        const segments = product.segments
        if (segments && segments.length > 0 && segments[0].flightId === selectedFareCardFromCart.flightId) {
          const firstSegment = segments[0]
          const lastSegment = segments[segments.length - 1]
          const firstFlight = flightsData?.[firstSegment?.flightId]
          const lastFlight = flightsData?.[lastSegment?.flightId]
          return firstFlight?.departure?.dateTime === selectedFareCardFromCart.departureTime &&
            lastFlight?.arrival?.dateTime === selectedFareCardFromCart.arrivalTime
        }
        return false
      })

      if (flightIndex !== -1) {
        const cabinClass = selectedFareCardFromCart.cabinClass
        setExpandedFareCard({ flightIndex, fareType: cabinClass })
        if (setHighlightedColumn) {
          setHighlightedColumn({ flightIndex, cabinClass: normalizeCabinClass(cabinClass) })
        }
        browsingRestorationDone.current = true
      }
    }
  }, [isRoundTripSearch, cartItemBeingChanged, currentTripPhase, priceFilteredFlights.length, selectedFareCardFromCart, flightsData, setExpandedFareCard, bounds.length])

  // Update scroll offset when fare card expands
  useEffect(() => {
    if (expandedFareCard) {
      updateScrollOffset()
    }
  }, [expandedFareCard, updateScrollOffset])
}
