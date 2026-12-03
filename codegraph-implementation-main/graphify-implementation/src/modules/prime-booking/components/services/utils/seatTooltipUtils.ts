import { formatCurrency } from '@nevioservicecenter/design-system'

export interface SeatTooltipData {
  seat: any
  seatId: string
  currencyCode: string
  getDesignSystemSeatType: (seat: any, seatId: string) => string
}

// /**
//  * Generates tooltip content for a seat based on seat data and ID
//  * @param data - Object containing seat data, seat ID, currency code, and utility functions
//  * @returns Tooltip data object containing formatted content
//  */
export function getSeatTooltipContent(data: SeatTooltipData) {
  const { seat, seatId, currencyCode, getDesignSystemSeatType } = data
  
  // Always use the first traveler
  const traveler = Array.isArray(seat.travelers) ? seat.travelers[0] : seat.travelers
  
  const characteristics = traveler?.seatCharacteristicsCodes || []
  const prices = traveler?.prices
  
  let price = 0
  let originalPrice = null
  
  if (Array.isArray(prices)) {
    price = prices[0]?.total || prices[0]?.base || 0
    originalPrice = prices[0]?.discount?.originalTotal
  } else if (prices) {
    price = prices.total || prices.base || 0
    originalPrice = prices.discount?.originalTotal
  }
  
  // Get seat type with current passenger context
  const seatType = getDesignSystemSeatType(seat, seatId)
  const className = seat.cabinCode || traveler?.cabinCode || 'Economy'
  
  // Format price with currency symbol for display
  // Use minimumFractionDigits: 0, maximumFractionDigits: 0 to avoid decimal places when price is whole number
  const formattedPrice = price > 0 ? 
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currencyCode,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price) : 0
  
  const formattedOriginalPrice = originalPrice ? formatCurrency(originalPrice, currencyCode, 2) : null
  
  // Get status from the selected traveler
  let status = traveler?.seatAvailabilityStatus
  
  // Use status directly from first traveler without passenger-specific modifications
  
  // Transform specific seat types to readable format
  const transformSeatType = (seatType: string) => {
    const lowerSeatType = seatType.toLowerCase()
    
    if (lowerSeatType === 'notavailable') {
      return 'Not Available'
    }
    
    if (lowerSeatType === 'extralegroom') {
      return 'Extra Legroom'
    }
    
    return seatType
  }
  
  return {
    seatId,
    seatType: transformSeatType(seatType),
    className,
    formattedPrice,
    formattedOriginalPrice,
    discount: traveler?.discount,
    status: status
  }
}

// /**
//  * Gets tooltip position based on seat location
//  * @param row - Row number
//  * @param colIndex - Column index 
//  * @param rowIndex - Row index
//  * @param rows - Array of rows
//  * @param gridLength - Total grid length
//  * @param gridWidth - Total grid width
//  * @returns Tooltip position ('top', 'bottom', 'left', or 'right')
//  */
export function getTooltipPosition(
  row: number, 
  colIndex: number, 
  rowIndex: number, 
  rows: any[], 
  gridLength?: number,
  gridWidth?: number
): 'top' | 'bottom' | 'left' | 'right' {
  const totalRows = rows.length || gridLength || 47
  const totalCols = gridWidth || 6
  
  // Use actual coordinates to determine position more accurately
  const rowPercent = rowIndex / totalRows
  const colPercent = colIndex / totalCols
  
  // Check extreme positions first
  if (rowPercent <= 0.2) {
    // Top 20% - show tooltip below
    return 'bottom'
  } else if (rowPercent >= 0.8) {
    // Bottom 20% - show tooltip above  
    return 'top'
  } else if (colPercent <= 0.2) {
    // Left 20% - show tooltip to the right
    return 'right'
  } else if (colPercent >= 0.8) {
    // Right 20% - show tooltip to the left
    return 'left'
  } else {
    // Middle area - alternate between all four directions based on position
    if (rowPercent < 0.4) {
      return colPercent < 0.5 ? 'right' : 'left'
    } else if (rowPercent > 0.6) {
      return colPercent < 0.5 ? 'bottom' : 'top'
    } else {
      return colPercent < 0.5 ? 'bottom' : 'right'
    }
  }
}

/**
 * Calculates tooltip positioning styles based on hover position and tooltip direction
 * @param hoveredSeat - Object containing seat hover information and positioning data
 * @returns CSS style object for tooltip positioning
 */
export function getTooltipStyle(
  hoveredSeat: {
    position: { x: number; y: number }
    tooltipPosition: 'top' | 'bottom' | 'left' | 'right'
  }
) {
  return {
    position: 'fixed' as const,
    left: hoveredSeat.tooltipPosition === 'left' ? hoveredSeat.position.x - 210 :
          hoveredSeat.tooltipPosition === 'right' ? hoveredSeat.position.x + 20 :
          hoveredSeat.position.x,
    top: hoveredSeat.tooltipPosition === 'top' ? hoveredSeat.position.y - 200 :
         hoveredSeat.tooltipPosition === 'bottom' ? hoveredSeat.position.y + 40 :
         hoveredSeat.position.y - 80,
    transform: hoveredSeat.tooltipPosition === 'left' || hoveredSeat.tooltipPosition === 'right' ? 
              'none' : 'translateX(-50%)',
    zIndex: 999999,
    pointerEvents: 'none' as const
  }
}

/**
 * Handles seat hover event and sets tooltip state
 * @param seatId - ID of the hovered seat
 * @param seat - Seat data object
 * @param rect - Bounding rect of the hovered element
 * @param rowNumber - Row number for positioning
 * @param yCoordinate - Y coordinate
 * @param xCoordinate - X coordinate
 * @param selectedPassenger - Currently selected passenger
 * @param passengers - Array of passengers
 * @param gridLength - Grid length for positioning
 * @param gridWidth - Grid width for positioning
 * @param setHoveredSeat - State setter for hovered seat
 */
export function handleSeatHover(
  seatId: string,
  seat: any,
  rect: DOMRect,
  rowNumber: number,
  yCoordinate: number,
  xCoordinate: number,
  selectedPassenger: any,
  passengers: any[],
  gridLength?: number,
  gridWidth?: number,
  setHoveredSeat?: (hoveredSeat: any) => void
) {
  const position = getTooltipPosition(
    rowNumber,
    yCoordinate,
    xCoordinate,
    Array.from({ length: gridLength || 47 }),
    gridLength,
    gridWidth
  );
  
  // Set hovered seat without passenger-specific context
  if (setHoveredSeat) {
    setHoveredSeat({
      seatId,
      seat,
      position: { x: rect.left + rect.width / 2, y: rect.top },
      tooltipPosition: position
    });
  }
}

/**
 * Handles seat leave event and clears tooltip
 * @param setHoveredSeat - State setter for hovered seat
 */
export function handleSeatLeave(setHoveredSeat?: (hoveredSeat: any) => void) {
  if (setHoveredSeat) {
    setHoveredSeat(null);
  }
}