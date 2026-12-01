// Models for flight tooltip display data
export interface FlightTooltips{
  tooltips: FlightTooltipData[]
}
export interface FlightTooltipData {
  segments: FlightSegmentTooltip[]
  layovers: LayoverInfo[]
  totalDurationFormatted: string  // Overall trip duration
}

export interface FlightSegmentTooltip {
  // Departure Information
  flightId: string
  formatedDepartureTime: string           // "19:00"
  departureAirportCode: string    // "LHR"  
  departureAirportName: string    // "Heathrow Airport"
  departureCountry: string        // "United Kingdom"
  departureCity: string           // "LONDON"
  departureTerminal: string       // "T3"
  
  // Arrival Information  
  formatedArrivalTime: string             // "20:40"
  arrivalAirportCode: string      // "HEL"
  arrivalAirportName: string      // "Helsinki Airport" 
  arrivalCountry: string          // "Finland"
  arrivalCity: string             // "HELSINKI"
  arrivalTerminal: string         // "T4"
  formattedConnectionTime: string
  formattedFlightDuration: string

  // Flight Information
  flightNumber: string            // "AY237"
  marketingAirlineCode: string    // "AY"
  operatingAirlineCode: string    // "AY" 
  airlineName: string             // "FINNAIR"
  operatorNames: string
  // Aircraft Information
  aircraftCode: string            // "359"
  aircraftName: string            // "AIRBUS A350-900"
  
  // Duration
  duration: number                // in seconds
  durationFormatted: string       // "1h 40m"
}

export interface LayoverInfo {
  city: string                    // "Helsinki"
  formattedDuration: number
  airportCode: string             // "HEL"
}