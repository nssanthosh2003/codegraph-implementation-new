// API Response Types based on GraphQL schemas

// Seat Map API Types
export interface SeatMapWarning {
  code: string
  detail: string
}

export interface SeatMapFlight {
  marketingAirlineCode: string
  marketingFlightNumber: string
  departure: {
    locationCode: string
  }
  arrival: {
    locationCode: string
  }
  aircraftConfigurationVersion: string
  cabin: string
}

export interface SeatPrice {
  base: number
  total: number
  currencyCode: string
  totalTaxes: number
  discount?: {
    discountCode: string
    originalTotal: number
  }
}

export interface TravelerPricing {
  travelerId: string
  seatAvailabilityStatus: string
  seatCharacteristicsCodes: string[]
  prices?: SeatPrice
}

export interface SeatElement {
  available: boolean
  seat: string
  travelerPricing: TravelerPricing[]
}

export interface SeatFacility {
  code: string
  column: string
  row: number
  position: string
  coordinates?: {
    x: number
    y: number
  }
}

export interface CheapestSeat {
  cabin: string
  seatNumber: string
  travelers: Array<{
    id: string
    seatCharacteristicsCodes: string[]
    seatAvailabilityStatus: string
    prices: SeatPrice
  }>
  coordinates: {
    x: number
    y: number
  }
}

export interface DeckDimensions {
  width: number
  length: number
  exitRowsX: number[]
}

export interface SeatMapDeck {
  deckType: string
  deckDimensions: DeckDimensions
  firstAvailableSeat: {
    seatNumber: string
    x: number
  }
  cheapestSeat: CheapestSeat
  facilities: SeatFacility[]
  elements: SeatElement[]
}

export interface SeatMapData {
  computedCoordinates: boolean
  decks: SeatMapDeck[]
}

export interface GetSeatMapResponse {
  warnings: SeatMapWarning[]
  data: {
    flight: SeatMapFlight
    seatmaps: SeatMapData[]
  }
}

// Services Catalogue API Types
export interface ServicePrice {
  value: number
  currencyCode: string
}

export interface TaxSummary {
  amount: number
  taxCode: string
  taxName: string
}

export interface PriceDetails {
  baseAmount: number
  curCode: string
  taxSummary: TaxSummary[]
  totalAmount: number
  totalTaxAmount: number
}

export interface UnitPrice {
  paxID: string
  prices: PriceDetails
}

export interface ServicePricing {
  totalPrices: PriceDetails
  unitPrices: UnitPrice[]
}

export interface SKUDetails {
  SKUId: string
  SKUCode: string
  SKUName: string
  seatsLeft: number
  restrictions: string[]
  cabinClass: string
  services: Array<{
    flightId: string
    services: string[]
  }>
  prices: ServicePricing
}

export interface PassengerServices {
  services: string[]
  SKU: SKUDetails[]
}

export interface ServicePassenger {
  id: string
  firstName: string
  lastName: string
  type: string
  availableServices?: PassengerServices | null
  SKUs: Array<{
    name: string
    oncePerPassengerPerFlight: boolean
    price: any
    quotaStatus: string
    quota: number
    serviceCapping: number
    serviceCategory: string
    serviceRanking: number
    unitCapping: number
    unitRanking: number
    unitType: string
  }>
  segments: Array<{
    flightId: string
    SKUs: Array<{
      id: string
      level?: string
      name: string
      oncePerPassengerPerFlight?: boolean
      price?: {
        totalPrices?: Array<{
          baseAmount: number
          baseAmountDetails?: any
          currencyCode: string
          fees?: any
          surcharges?: any
          taxes?: any
          totalAmount: number
          totalFees?: any
          totalSurcharges?: any
          totalTaxes: number
          __typename?: string
        }>
        unitPrices?: Array<{
          flightIds?: any
          prices?: Array<{
            baseAmount: number
            baseAmountDetails?: any
            currencyCode: string
            fees?: any
            surcharges?: any
            taxes?: any
            totalAmount: number
            totalFees?: any
            totalSurcharges?: any
            totalTaxes: number
            __typename?: string
          }>
          travelerIds?: string[]
          __typename?: string
        }>
        __typename?: string
      }
      quotaStatus?: string
      quota?: number | null
      serviceCapping?: number
      serviceCategory?: string
      serviceRanking?: number
      unitCapping?: number
      unitRanking?: number
      unitType?: string
      __typename?: string
    }>
  }>
}

export interface ServiceConnection {
  destination: string
  origin: string
  passengers: ServicePassenger[]
}

export interface GetServicesCatalogueResponse {
  getServicesCatalogue: {
    connections: ServiceConnection[]
  }
}
