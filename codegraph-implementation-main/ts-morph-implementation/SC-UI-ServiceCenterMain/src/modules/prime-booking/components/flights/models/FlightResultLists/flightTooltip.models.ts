// Models for flight tooltip display data
export interface FlightTooltip {
  flightTooltipData: FlightSegmentData[];
}

export interface FlightSegmentData {
  segments: FlightSegmentTooltip[];
  layovers?: LayoverInfo[];
  // flightid: string  // key
}

export interface FlightSegmentTooltip {
  // Departure Information
  departureTime: string; // "19:00"
  departureAirportCode: string; // "LHR"
  departureAirportName: string; // "Heathrow Airport"
  departureCountry: string; // "United Kingdom"
  departureTerminal: string; // "T3"

  // Arrival Information
  arrivalTime: string; // "20:40"
  arrivalAirportCode: string; // "HEL"
  arrivalAirportName: string; // "Helsinki Airport"
  arrivalCountry: string; // "Finland"
  arrivalTerminal: string; // "T4"

  // Flight Information
  flightNumber: string; // "AY237"
  marketingAirlineCode: string; // "AY"
  operatingAirlineCode: string; // "AY"
  airlineName: string; // "FINNAIR"

  // Aircraft Information
  aircraftCode: string; // "359"
  aircraftName: string; // "AIRBUS A350-900"
}

export interface LayoverInfo {
  city: string; // "Helsinki"
  duration: number; // 02121
  airportCode: string; // "HEL"
}
