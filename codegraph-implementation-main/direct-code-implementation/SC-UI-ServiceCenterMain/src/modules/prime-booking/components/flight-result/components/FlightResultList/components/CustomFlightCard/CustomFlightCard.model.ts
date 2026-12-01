export interface FlightSchedule {
  departureTime: string
  departureDate: string
  departureAirport: string
  arrivalTime: string
  arrivalDate: string
  arrivalAirport: string
}

export interface FlightDetails {
  airlines: string[] | undefined
  airlineCodes: string[] | undefined
  duration: number | string
  stops: number
  stoppingStations?: string[]
  segments?: any[]
}

export interface FlightData {
  product?: any
  dataLists?: any
  flightResponse?: any
  count: number | string
}

export interface ComponentState {
  flightIndex?: number
  totalFlights?: number
  connectionIndex?: number
}

export interface TestConfiguration {
  departureAirportTestId?: string
  arrivalAirportTestId?: string
}

export interface FlightEventHandlers {
  onFlightDetailsClick?: (product: any, flightIndex: number) => void
  onInfoClick?: () => void
}

export interface TooltipState {
  isTooltipOpen?: boolean
  onTooltipToggle?: () => void
  onCloseTooltip?: () => void
}

export interface CustomFlightCardProps extends 
  FlightSchedule,
  FlightDetails,
  FlightData,
  ComponentState,
  TestConfiguration,
  FlightEventHandlers,
  TooltipState {}