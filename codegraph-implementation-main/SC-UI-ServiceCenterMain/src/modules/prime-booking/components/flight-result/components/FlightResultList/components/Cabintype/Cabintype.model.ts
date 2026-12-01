export interface PriceRange {
  adult: { min: number | null; max: number | null }
  child: { min: number | null; max: number | null }
  infant: { min: number | null; max: number | null }
}

export interface LowestFares {
  economy: number | null
  business: number | null
  first: number | null
  overallLowest: number | null
}

export interface TooltipPosition {
  flightIndex: number
  columnIndex: number
}

export interface CabinDisplayConfig {
  currencyCode: string
  variant: 'single' | 'range'
  priceData: number[]
  description: string
  seatCount: number
  showCurrencyIcon: boolean
  showSeatIcon: boolean
  isLowestFare?: boolean
  isSelected?: boolean
}

export interface CabinFlightData {
  cabinClass?: string
  flightProducts?: any[]
  priceRange?: PriceRange
  lowestFares?: LowestFares
  dataLists?: any
}

export interface CabinTooltipConfig {
  tooltipTitle?: string
  tooltipContent?: React.ReactNode
  fareTooltipVisible?: TooltipPosition | null
  setFareTooltipVisible?: (value: TooltipPosition | null) => void
}

export interface CabinInteraction {
  onClick?: () => void
  flightIndex?: number
  columnIndex?: number
  'data-testid'?: string
}

export interface CabintypeProps extends 
  CabinDisplayConfig,
  CabinFlightData,
  CabinTooltipConfig,
  CabinInteraction {}