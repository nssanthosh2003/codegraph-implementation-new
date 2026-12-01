// Flight event handler utility functions
// Functions for handling user interactions, clicks, and scroll events

/**
 * Handle click outside element events
 */
export const createHandleClickOutside = (
  ref: React.RefObject<HTMLDivElement>,
  setShowTooltip: (show: boolean) => void
) => {
  return (event: MouseEvent) => {
    if (ref.current && !ref.current.contains(event.target as Node)) {
      setShowTooltip(false)
    }
  }
}

/**
 * Handle scroll events for tooltip positioning
 */
export const createHandleScroll = (
  iconElement: HTMLElement | null,
  showTooltip: boolean,
  setTooltipPosition: (position: { x: number; y: number }) => void
) => {
  return () => {
    if (iconElement && showTooltip) {
      const rect = iconElement.getBoundingClientRect()
      // Update tooltip position instead of closing it
      setTooltipPosition({
        x: rect.left + rect.width / 2,
        y: rect.bottom + 8
      })
    }
  }
}

/**
 * Handle info icon click events
 */
export const createHandleInfoClick = (
  calculateTooltipPosition: (rect: DOMRect, width?: number, height?: number) => { x: number; y: number },
  setIconElement: (element: HTMLElement) => void,
  setTooltipPosition: (position: { x: number; y: number }) => void,
  setShowTooltip: (show: boolean) => void,
  showTooltip: boolean
) => {
  return (event: React.MouseEvent) => {
    const element = event.target as HTMLElement
    const rect = element.getBoundingClientRect()
    
    // Store icon element reference for scroll updates
    setIconElement(element)
    
    // Calculate smart tooltip position that avoids overlaps
    const position = calculateTooltipPosition(rect)
    setTooltipPosition(position)
    setShowTooltip(!showTooltip)
  }
}

/**
 * Handle fare selection events
 */
export const createHandleFareClick = (
  expandedFareCard: { flightIndex: number; fareType: string } | null,
  setExpandedFareCard: (card: { flightIndex: number; fareType: string } | null) => void,
  setSelectedFareCardFromCart: (card: any) => void
) => {
  return (flightIndex: number, fareType: string) => {
    if (expandedFareCard?.flightIndex === flightIndex && expandedFareCard?.fareType === fareType) {
      // Close if clicking the same fare
      setExpandedFareCard(null)
    } else {
      // Open the clicked fare
      setExpandedFareCard({ flightIndex, fareType })
    }
    
    // Clear selected fare card from cart when user interacts with fare cards
    setSelectedFareCardFromCart(null)
  }
}

/**
 * Handle fare selection with sorting logic
 */
export const createHandleFareClickWithSort = (
  expandedFareCard: { flightIndex: number; fareType: string } | null,
  setExpandedFareCard: (card: { flightIndex: number; fareType: string } | null) => void,
  setSelectedFareCardFromCart: (card: any) => void,
  isRoundTripSearch: boolean,
  cartItemBeingChanged: number | null,
  setBoundFlightRowIndex: (boundIndex: number, flightIndex: number) => void,
  currentTripPhase: string,
  bounds: any[]
) => {
  return (flightIndex: number, fareType: string) => {
    if (expandedFareCard?.flightIndex === flightIndex && expandedFareCard?.fareType === fareType) {
      // Close if clicking the same fare
      setExpandedFareCard(null)
    } else {
      // Open the clicked fare
      setExpandedFareCard({ flightIndex, fareType })
      
      // For round-trip scenarios, store flight row index per bound
      if (isRoundTripSearch) {
        if (cartItemBeingChanged !== null) {
          // During editing: store for the specific bound being edited
          const boundIndex = cartItemBeingChanged
          setBoundFlightRowIndex(boundIndex, flightIndex)
        } else {
          // During initial selection: determine bound based on currentTripPhase or bounds length
          let boundIndex = 0
          if (currentTripPhase === 'return' || bounds.length >= 1) {
            boundIndex = 1
          }
          setBoundFlightRowIndex(boundIndex, flightIndex)
        }
      }
    }
    
    // Clear selected fare card from cart when user interacts with fare cards
    setSelectedFareCardFromCart(null)
  }
}

/**
 * Format travel time for display
 */
