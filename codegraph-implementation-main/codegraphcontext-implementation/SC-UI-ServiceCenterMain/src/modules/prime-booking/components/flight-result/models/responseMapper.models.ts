// Models for storing and mapping flight search API responses

// Model to store complete API response data for multiple calls
export interface FlightResponse {
  connections: OffersResponse[]
}

// Model to store flight products in a structured format
export interface FlightProducts {
  connection: ConnectionProduct[]
}

// Individual connection product containing departure/arrival and products list
export interface ConnectionProduct {
  departureLocationCode: string
  arrivalLocationCode: string
  ProductsLists: ProductsList[]
}

// Individual product list containing duration and connection flights
export interface ProductsList {
  key?: string // Unique identifier for mapping with FareCards
  TotalDuration: number
  ConnectionFlights: ConnectionFlight[]
}


// FareCards model for storing pricing information
export interface FareCards {
  connection: FareCard[]
}

// Individual fare card containing SKU and pricing details
export interface FareCard {
  key: string // Matches with ProductsList key
  SKUCode: string
  SKUName: string
  cabinClass: string
  seatsLeft: number
  prices: FarePrice[]
  services: FareService[]
}

// Service information for fare cards
export interface FareService {
  flightId: string
  serviceCode: string
  serviceType: string
  serviceDescription: ServiceDescriptionDetail[]
}

// Service description detail
export interface ServiceDescriptionDetail {
  type: string
  quantity: number
}

// Individual price for a passenger type
export interface FarePrice {
  passengerTypeCode: string
  totalAmount: number
  discount: number | null
  curCode: string
}

// FlightFilters model for storing filters from API response
export interface FlightFilters {
  cabin: string[]
  stop: string[]
  price: string[]
  timeWindow: string[]
  duration: string[]
  fareType: string[]
}

// FlightSelected model for storing selected flights with prices
export interface FlightSelected {
  Connection: SelectedConnection[]
}

// Individual selected connection with passenger prices
export interface SelectedConnection {
  PricePerPassengers: Record<string, SelectedPrice[]> // PassengerTypeCode -> array of prices
}

// Individual selected price for a passenger
export interface SelectedPrice {
  Price: number
  curCode: string
}

// Individual connection flight with location codes and connection time
export interface ConnectionFlight {
  DepatureLocationCode: string
  ArrivalLocationCode: string
  ConnectionTime: number
}

// Complete API response structure
export interface OffersResponse {
  dataLists: DataLists
  connections: ConnectionData[]
  __typename: string
}

// Data lists containing all reference data
export interface DataLists {
  anonymousTraveler: Record<string, PassengerType>
  fareTypes: string[]
  cabins: string[]
  flights: Record<string, FlightData>
  skuDefinition: Record<string, SkuDefinition>
  services: Record<string, ServiceData>
  restrictions: any[]
  location: Record<string, LocationData>
  currency: Record<string, CurrencyData>
  bookingStatus: Record<string, BookingStatusData>
  airline: Record<string, AirlineData>
  country: Record<string, CountryData>
  aircraft: Record<string, AircraftData>
  filters: FiltersData
}

// Supporting interfaces
export interface PassengerType {
  passengerTypeCode: string
}

export interface FlightData {
  marketingAirlineCode: string
  operatingAirlineCode: string
  operatingFlightName: string
  marketingFlightNumber: string
  departure: LocationInfo
  arrival: LocationInfo
  aircraftCode: string
  duration: number
  isOpenSegment: boolean
  isSecureFlight: boolean
}

export interface LocationInfo {
  locationCode: string
  dateTime: string
  terminal: string
}

export interface SkuDefinition {
  services: any[]
  cabin: string
}

export interface ServiceData {
  serviceCode: string
  serviceType: string
  serviceDescription: ServiceDescription[]
  isAmentity: boolean
}

export interface ServiceDescription {
  type: string
  quantity: number
}

export interface LocationData {
  type: string
  countryCode: string
  cityCode?: string
  cityName: string
  airportName?: string
}

export interface CurrencyData {
  name: string
  decimalPlaces: number
}

export interface BookingStatusData {
  name: string
}

export interface AirlineData {
  code: string
  name: string
}

export interface CountryData {
  code: string
  name: string
}

export interface AircraftData {
  code: string
  name: string
}

export interface FiltersData {
  cabin: string[]
  stop: string[]
  price: string[]
  timeWindow: string[]
  duration: string[]
  fareType: string[]
}

export interface ConnectionData {
  departureLocationCode: string
  arrivalLocationCode: string
  flightProducts: FlightProductData[]
  __typename: string
}

export interface FlightProductData {
  ranking: number
  duration: number
  segments: FlightSegment[]
  flightSKUs: FlightSKU[]
  __typename: string
}

export interface FlightSegment {
  flightId: string
  connectionTime: number | null
  __typename: string
}

export interface FlightSKU {
  SKUId: string
  SKUCode: string
  SKUName: string
  cabinClass: string
  seatsLeft: number
  prices: SKUPrices
  services: SKUService[]
  restrictions: any[]
  __typename: string
}

export interface SKUPrices {
  unitPrices: SKUUnitPrice[]
  totalPrices: SKUTotalPrice[]
  __typename: string
}

export interface SKUUnitPrice {
  passengerTypeCode: string
  baseFare: PriceAmount
  taxes: PriceAmount[]
  totalFare: PriceAmount
  __typename: string
}

export interface SKUTotalPrice {
  baseFare: PriceAmount
  taxes: PriceAmount[]
  totalFare: PriceAmount
  __typename: string
}

export interface PriceAmount {
  amount: number
  currencyCode: string
  __typename: string
}

export interface SKUService {
  flightId: string
  services: string[]
  __typename: string
}

// FlightOperators model for storing airline operators by connection and flight product
export interface FlightOperators {
  connection: {
    [connectionIndex: number]: Array<{
      key: string // Links to FlightProducts key
      segments: Array<{
        operatorAirlineCode: string
        name: string
        marketingFlightNumber: string
      }>
    }>
  }
}

// FlightNames model for storing aircraft information by connection and flight product  
export interface FlightNames {
  connection: {
    [connectionIndex: number]: Array<{
      key: string // Links to FlightProducts key
      segments: Array<{
        Code: string
        FlightName: string
      }>
    }>
  }
}

// Updated ConnectionFlight interface to include flight ID and date/time information
export interface ConnectionFlightEnhanced {
  flightId: string
  DepatureLocationCode: string
  ArrivalLocationCode: string
  departureDateTime: string
  arrivalDateTime: string
  ConnectionTime: number
}

// Flight display data for UI rendering
export interface FlightDisplayData {
  departureTime: string
  departureDate: string
  departureCode: string
  totalDuration: string
  connectionStops: string[]
  arrivalTime: string
  arrivalDate: string
  arrivalCode: string
  operators: Array<{
    code: string
    name: string
    flight: string
  }>
  aircraft: Array<{
    code: string
    name: string
  }>
  operatorText: string
  flightNumbers: string
}
