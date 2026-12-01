export interface OrderRetrieveRequest {
  orderID: string
  lastName?: string | null
}
 
export interface Price {
  value: number
  currencyCode: string
}
 
export interface Tax {
  value: number
  currencyCode: string
  code: string
}
 
export interface Fee {
  value: number
  currencyCode: string
  nature: string
}
 
export interface PriceDetails {
  base: Price
  total: Price
  taxes: Tax[]
  totalTaxes: Price
  totalRefundableTaxes: Price
  fees: Fee[]
  totalFees: Price
}
 
export interface UnitPrice {
  travelerIds: string[]
  flightIds: string[]
  prices: PriceDetails
}
 
export interface TotalPrices {
  base: Price
  total: Price
  totalTaxes: Price
  totalRefundableTaxes: Price
  totalFees: Price
}
 
export interface OrderPrice {
  unitPrices: UnitPrice[]
  totalPrices: TotalPrices
}
 
export interface Flight {
  id: string
  cabin: string
  bookingClass: string
  statusCode: string
  connectionTime: string
  fareFamilyCode: string
}
 
export interface Connection {
  originLocationCode: string
  destinationLocationCode: string
  flights: Flight[]
  duration: string
}
 
export interface Contact {
  countryCode: string
  number: string
  purpose: string
}
 
export interface Email {
  emailAddress: string
  purpose: string
}
 
export interface Address {
  addresseeName: string
  lines: string[]
  zipCode: string
  countryCode: string
  cityName: string
  stateCode: string
  postalBox: string
  purpose: string
}
 
export interface ContactDetails {
  mobile: Contact
  landline: Contact
  email: Email
  address: Address
}
 
export interface IdentityDetails {
  firstName: string
  lastName: string
  title: string
  nameType: string
  isPreferred: boolean
  dateOfBirth: string
  accompanyingTravelerId: string
}
 
export interface EmergencyContactDetails {
  mobile: Contact
  landline: Contact
}
 
export interface Passenger {
  passengerTypeCode: string
  id: string
  identityDetails: IdentityDetails
  contactDetails: ContactDetails
  emergencyContactDetails: EmergencyContactDetails
}
 
export interface ServiceParameter {
  code: string
  value: string
}
 
export interface Service {
  name: string
  code: string
  description: string
  quantity: number
  categoryType: string
  type: string
  flightIds: string[]
  statusCode: string
  parameters: ServiceParameter[]
  travelerId: string
  isChargeable: boolean
}
 
export interface SeatSelection {
  seatNumber: string
  travelerId: string
  isChargeable: boolean
}
 
export interface Seat {
  id: string
  flightId: string
  statusCode: string
  seatSelections: SeatSelection[]
}
 
export interface Remark {
  type: string
  text: string
}
 
export interface NonEligibilityReason {
  code: string
  title: string
}
 
export interface EligibilityItem {
  isEligible: boolean
  nonEligibilityReasons?: NonEligibilityReason[]
}
 
export interface AcknowledgeEligibility {
  airBoundId: string
  disruption: EligibilityItem
  waitlistConfirmation: EligibilityItem
  seats: EligibilityItem
}
 
export interface ChangeEligibility {
  airBoundId: string
  flightIds: string[]
  isEligible: boolean
  nonEligibilityReasons: NonEligibilityReason[]
  nonEligibilityReason: string
  isPenaltyApplied: boolean
  isRouteChangeAllowed: boolean
  waiverCodes: string[]
}
 
export interface Eligibilities {
  acknowledge: AcknowledgeEligibility
  cancel: EligibilityItem
  cancelAndRefund: EligibilityItem
  change: ChangeEligibility
}
 
export interface CardPayment {
  holderName: string
  cardNumber: string
  authorization: string
}
 
export interface PaymentInfo {
  id: string
  paymentType: string
  amount: number
  currencyCode: string
  holderName?: string
  cardNumber?: string
  authorization?: string
}
 
export interface Warning {
  code: string
  message: string
  title: string
}
 
export interface OrderResponse {
  id: string
  creationDateTime: string
  pnrId: string
  expirationDateTime: string
  paymentTimeLimit: string
  price: OrderPrice
  connections: Connection[]
  passengers: Passenger[]
  services: Service[]
  seats: Seat[]
  remarks: Remark[]
  eligibilities: Eligibilities
  paymentInfo: PaymentInfo[]
  dataList: any[]
}
 
export interface OrderRetrieveResponse {
  retrieveOrder: {
    response: OrderResponse
    warnings: Warning[]
  }
}
 
export interface OrderRetrieveApiResponse {
  data: OrderRetrieveResponse
  errors?: Array<{ message: string }>
}