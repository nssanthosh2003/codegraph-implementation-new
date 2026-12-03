export interface FrequentFlyer {
  code: string
  number: string
}

export interface PassengerDetail {
  passengerTypeCode: 'ADT' | 'CHD' | 'INF'
  frequentFlyer: FrequentFlyer | string | null
  discountCode: string
}

export interface TripDetail {
  departureLocationCode: string
  arrivalLocationCode: string
  departureDateTime: string
  isRequestedBound: boolean
}

export interface FlightSearchParams {
  tripType: 'OW' | 'RT'
  origin: string
  destination: string
  secondBoundOrigin?: string
  secondBoundDestination?: string
  departureDateTime: string
  returnDateTime?: string // For round trip
  passengerTypeCode?: 'ADT' | 'CHD' | 'INF'
  fareTypes: string[] // Changed from specific codes to strings to accept fare type names/text
  passengerCount?: number
  passengers?: PassengerDetail[]
  selectedFlightProductId?: string // For second phase of round trip
  promoCode?: string
}

export interface OfferRequest {
  tripType: 'OW' | 'RT'
  trips: TripDetail[]
  passengers: PassengerDetail[]
  fareTypes: string[] | null
  selectedFlightProductId?: string
  promoCode?: string
}

// Flight details interface based on the actual API response
export interface FlightDetails {
  marketingAirlineCode: string
  operatingAirlineCode: string
  marketingFlightNumber: string
  departure: {
    locationCode: string
    dateTime: string
    terminal: string
  }
  arrival: {
    locationCode: string
    dateTime: string
    terminal: string
  }
  aircraftCode: string
  duration: number
  isOpenSegment: boolean
  isSecureFlight: boolean
}

export interface TaxSummary {
  amount: number
  taxCode: string
  taxName: string
}

export interface PriceDetails {
  baseAmount: number
  totalAmount: number
  curCode: string
  totalTaxAmount: number
  taxSummary: TaxSummary[]
}

export interface FlightSKU {
  SKUId: string
  SKUCode: string
  SKUName: string
  cabinClass: string
  seatsLeft: number
  restrictions: any[]
  prices: {
    unitPrices: Array<{
      paxID: string[]
      prices: PriceDetails
    }>
    totalPrices: PriceDetails[]
  }
  services: Array<{
    serviceCode: string
    flightIds: string[]
  }>
}

export interface FlightProduct {
  ranking: number
  duration: number
  segments: Array<{
    flightId: string
    connectionTime: number | null
  }>
  flightSKUs: FlightSKU[]
}

export interface Connection {
  departureLocationCode: string
  arrivalLocationCode: string
  flightProducts: FlightProduct[]
}

export interface DataLists {
  flights: Record<string, FlightDetails>
  SKUDefinition: Record<string, any>
  services: Array<{
    serviceCode: string
    serviceDescription: string
  }>
  restrictions: any[]
  aircraft?: Record<string, { name: string; code: string }>
  location: Record<string, {
    airportName: string
    cityCode: string
    cityName: string
    countryCode: string
    type: string
  }>
  anonymousTraveler?: Record<string, { passengerTypeCode: string }>
  airline?: Record<string, { code: string; name: string }>
  cabins?: Record<string, { name: string; code: string }> | string[]
  filters?: {
    cabin?: string[]
    stop?: string[]
    price?: string[]
    timeWindow?: { departure?: string[]; arrival?: string[] }
    duration?: string[]
    fareType?: string[]
  }
}

export interface FlightSearchResponse {
  dataLists: DataLists
  connections: Connection[]
}

export interface FlightSearchInfo {
  message: string
  type: string
}

export interface FlightSearchResult {
  connections: any[]
  dataLists: any
  info?: FlightSearchInfo[]
}


export interface RawBound {
  segments: FlightProduct['segments']
  flights: Record<string, FlightDetails>
  flight?: { duration: number }
  sku?: FlightSKU
  dataList?: DataLists
}

// GraphQL response wrapper
export interface GraphQLResponse {
  data: {
    getOffers: {
      warnings: any[]
      response: FlightSearchResponse
    }
  }
  errors?: Array<{
    message: string
  }>
}

export type power = {
  powerType?: "PLUG" | "ADAPTOR" | "NO_POWER_AVAILABLE" | "USB_PORT" | "NONE";
  isChargeable?: boolean
};

export type seat = {
  legSpace?: number;
  spaceUnit?: "CENTIMETERS" | "INCHES";
  tilt?: "NORMAL" | "FULL_FLAT" | "ANGLE_FLAT" | "NONE";
  rowLayout?: string;
  legSpaceDecimalPlace?: number;
}

export type wifi = {
  wifiCoverage?: "FULL" | "GSM_DATA_ROAMING_ONLY" | "PARTIAL" | "NONE";
  isChargeable?: boolean;
};

export type entertainments = {
  entertainmentType?: string;
  isChargeable?: boolean;
};

export type food = {
  foodType?: "FOOD_AVAILABLE";
  isChargeable?: boolean;
};

export type beverage = {
  beverageType?: "ALCOHOLIC" | "NON_ALCOHOLIC" | "PREMIUM_ALCOHOLIC";
  isChargeable?: boolean;
};