// Core data types for the flight booking system

export interface CustomerInfo {
  name: string
  loyaltyId: string
  phone: string
  email: string
  loyaltyPoints: number
}

export interface FlightSegment {
  origin: string
  destination: string
  departureDate: string
  returnDate: string
  adults: number
  children: number
}

export interface BoundFlight {
  boundNumber: number
  flightNumbers: string[]
  route: string
  aircraft: string
}

export interface Passenger {
  id: string
  type:  "ADT" | "CHD" | "INF" | "C15" |"INS"
  title: string
  firstName: string
  lastName: string
  bookingRef: string
  specialNeeds?: string
  infantAssociation?: string
}

export interface SeatType {
  type: "regular" | "paid" | "extraLegroom" | "unavailable" | "bassinet" | "accessible"
  available: boolean
}

export interface seat extends SeatType {
  row: number
  column: string
  passengerId?: string
}

export interface FlightLeg {
  legId: string
  flightId: string
  origin: string
  destination: string
  cabinClass: "economy" | "business" | "first"
  aircraftCode?: string
  isCombined?: boolean
  boundIndex?: number
  segmentCount?: number
  fullRoute?: string
  allStops?: string[]
  displayText?: string
}

export interface CartItem {
  itemId: string
  boundNumber: number
  departureTime: string
  departureDate: string
  arrivalTime: string
  arrivalDate: string
  origin: string
  destination: string
  duration: string
  stops: string
  fareBreakdown: FareItem[]
  totalFare: number
}

export interface FareItem {
  code: string
  description: string
  quantity: number
  amount: number
}

export interface ServiceTab {
  id: string
  label: string
  icon?: string
  unitType?: string | null // Add unitType property for dynamic API-based tabs
}

export interface MealOption {
  id: string
  name: string
  description: string
  price: number
  category: string
  customizable: boolean
  travelerIds?: string[]
}

export interface MealCustomization {
  id: string
  name: string
  price: number
  category: "beverage" | "dessert" | "side"
}

export interface CustomizationSelection {
  id: string
  quantity: number
  selected: boolean
}

export interface WiFiPackage {
  id: string
  name: string
  duration: string
  price: number
  type: "browsing" | "streaming"
  travelerIds?: string[]
}

export interface OtherService {
  id: string
  name: string
  description: string
  price: number
  icon?: string
  travelerIds?: string[]
}

export interface Bundle {
  id: string
  name: string
  description: string
  price: number
  features: BundleFeature[]
}

export interface BundleFeature {
  icon: string
  title: string
  description: string
}

// Enhanced service selection item to store complete service details
export interface ServiceSelectionItem {
  id: string
  name: string
  price: number
  legIndex: number
  flightId: string // Store the flightId to identify which flight this service belongs to
  unitType?: string // Store the original unitType from API (e.g., "Baggage", "Wifi", etc.)
  tabName?: string // Store the proper tab name for cart display (e.g., "Meals", "WiFi", "Baggage")
}

export interface PassengerServiceSelection {
  passengerId: string
  seatId?: string
  seatPrice?: number
  // Enhanced service selections with detailed information
  meals: ServiceSelectionItem[]
  wifi: ServiceSelectionItem[]
  others: ServiceSelectionItem[]
  bundles: ServiceSelectionItem[]
  baggage: ServiceSelectionItem[] // ADDED: Support for baggage services
}
