export interface FlightTiming {
  totalHours: number | string
}

export interface FlightRouting {
  stops: number
  stoppingStations?: string[]
}

export interface FlightDataProps {
  flightSegments?: any[]
  product?: any
  dataLists?: any
  flightResponse?: any
}

export interface ComponentPosition {
  flightIndex?: number
  totalFlights?: number
  connectionIndex?: number
}

export interface StopsEventHandlers {
  onFlightDetailsClick?: (product: any, flightIndex: number) => void
  onInfoClick?: () => void
}

export interface TooltipState {
  isTooltipOpen?: boolean
  onTooltipToggle?: () => void
  onCloseTooltip?: () => void
}

export interface StopsProps extends 
  FlightTiming,
  FlightRouting,
  FlightDataProps,
  ComponentPosition,
  StopsEventHandlers,
  TooltipState {}