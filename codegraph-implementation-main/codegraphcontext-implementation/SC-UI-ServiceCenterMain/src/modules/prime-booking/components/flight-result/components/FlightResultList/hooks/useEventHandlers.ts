import { useState, useCallback } from 'react'

interface UseEventHandlersProps {
  setFlightDetailsPopup: (popup: any) => void
  dataLists: any
  expandedFareCard: any
  setExpandedFareCard: (card: any) => void
  highlightedColumn: any
  setHighlightedColumn: (column: any) => void
  isRoundTripSearch: boolean
  cartItemBeingChanged: any
  setBoundFlightRowIndex: (boundIndex: number, flightIndex: number) => void
  currentTripPhase: string
  bounds: any[]
  setSelectedFareCardFromCart: (card: any) => void
  onUserOpenedFareCard?: () => void
}

export function useEventHandlers({
  setFlightDetailsPopup,
  dataLists,
  expandedFareCard,
  setExpandedFareCard,
  highlightedColumn,
  setHighlightedColumn,
  isRoundTripSearch,
  cartItemBeingChanged,
  setBoundFlightRowIndex,
  currentTripPhase,
  bounds,
  setSelectedFareCardFromCart,
  onUserOpenedFareCard
}: UseEventHandlersProps) {
  // Add state to track which specific flight row's info icon is clicked
  const [clickedInfoRowIndex, setClickedInfoRowIndex] = useState<number | null>(null)
  
  // Global tooltip state - only one tooltip can be open at a time
  const [openTooltipIndex, setOpenTooltipIndex] = useState<number | null>(null)
  
  // Handle tooltip toggle - ensures only one tooltip is open at a time
  const handleTooltipToggle = useCallback((flightIndex: number) => {
    setOpenTooltipIndex(openTooltipIndex === flightIndex ? null : flightIndex)
  }, [openTooltipIndex])
  
  // Handle tooltip close - resets z-index for all rows
  const handleCloseTooltip = useCallback(() => {
    setClickedInfoRowIndex(null)
  }, [])

  // Handler for opening flight details from child components
  const handleFlightDetailsOpen = useCallback((product: any, flightIndex: number) => {
    const flightKey = product.flightSKUs?.[0]?.SKUId || `product-${flightIndex}`;
    console.log('🔍 Opening flight details for key:', flightKey);
    setFlightDetailsPopup({
      isOpen: true,
      flight: product,
      segments: product.segments || [],
      dataList: dataLists,
      flightKey: flightKey  // Store the unique key
    });
  }, [setFlightDetailsPopup, dataLists])

  // Normalize cabin class for consistent highlighting
  const normalizeCabinClass = useCallback((cabinClass: string): string => {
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
  }, [])

  // Handle fare column click with sorting
  const handleFareClickWithnp = useCallback((flightIndex: number, fareType: string) => {

    // Update highlighted column with normalization
    const normalizedFareType = normalizeCabinClass(fareType)
    const normalizedHighlightedClass = normalizeCabinClass(highlightedColumn?.cabinClass || '')
    const isSameColumn = highlightedColumn?.flightIndex === flightIndex && normalizedHighlightedClass === normalizedFareType
    
    if (isSameColumn) {
      setHighlightedColumn(null) // De-highlight if clicking the same column
      setExpandedFareCard(null) // Close fare card when clicking highlighted column
      return // Exit early to prevent opening fare card
    } else {
      setHighlightedColumn({ flightIndex, cabinClass: normalizedFareType }) // Highlight the new column
    }

    // Enhanced fare card open/close logic for return flights
    const isSameFareCard = expandedFareCard?.flightIndex === flightIndex && expandedFareCard?.fareType === fareType
    
    if (isSameFareCard) {
      // Close if clicking the same fare card
      setExpandedFareCard(null)
    } else {
      // Open the clicked fare card (always open for new clicks)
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
  }, [
    highlightedColumn,
    setHighlightedColumn,
    expandedFareCard,
    setExpandedFareCard,
    isRoundTripSearch,
    cartItemBeingChanged,
    setBoundFlightRowIndex,
    currentTripPhase,
    bounds,
    setSelectedFareCardFromCart,
    onUserOpenedFareCard
  ])

  return {
    clickedInfoRowIndex,
    setClickedInfoRowIndex,
    openTooltipIndex,
    handleTooltipToggle,
    handleCloseTooltip,
    handleFlightDetailsOpen,
    handleFareClickWithSort
  }
}
