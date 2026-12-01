import { PassengerPriceBreakdown, TotalPriceBreakdown } from '@/common/components/PriceBreakdown/PriceBreakdown.model';
export type OrderConfirmation = {
  orderId: string;
  pnrId: string;
  agentId: string;
  createdChannel: string;
  createdTime: string;
  updatedTime: string;
  overviewTab: OverViewTab;
  servicesTab: ServicesTab;
  paymentStatus: string;
  paymentDeadline: string;
  primaryContact: ContactInfo | null;
  fareSummary: FareSummary;
  passenger: Record<PassengerId, Passenger>;
  warnings: Warning[];
  sidebarData: SidebarData;
  priceBreakdownPerPassenger: PassengerPriceBreakdown[];
  totalPriceBreakdown: TotalPriceBreakdown;
  frequentFlyerCards?: FrequentFlyerCard[];
  paymentInfo?: OrderPaymentInfo[] | null;
  paidOn?: string | null;
};

export type OrderPaymentInfo = {
  id?: string;
  paymentType?: string;
  type?: string;
  amount?: string | number;
  currencyCode?: string;
  cardNumber?: string;
};

export type SidebarData = {
  priceData: SidebarPriceData;
  currencyInfo: SidebarCurrencyInfo;
  flightSegments: SidebarFlightSegment[];
  locations: SidebarLocations;
  paymentDeadlineFormatted: string;
  contactInfo: SidebarContactInfo;
};

export type SidebarPriceData = {
  FlightFare: number;
  Seats: number;
  Services: number;
  Total: number;
  ToPay: number;
  FareTaxesAndSurcharges: number;
  ServicesTaxesAndSurcharges: number;
  SeatsTaxesAndSurcharges: number;
  FeesAndAdditionalCharges: number;
};

export type SidebarCurrencyInfo = {
  actualCurrency: string;
  decimalPlaces: number;
};

export type SidebarFlightSegment = {
  departure: { locationCode: string; dateTime: string };
  arrival: { locationCode: string; dateTime: string };
  airBoundId: string;
};

export type SidebarLocations = {
  from: string;
  to: string;
};

export type SidebarContactInfo = {
  name: string;
  address: string;
  email: string;
  phone: string;
  phonecode?: string;
};

export type Warning = {
  code?: string;
  message?: string;
  title?: string;
};

export type Passenger = {
  title: string;
  firstName: string;
  lastName: string;
  type: string;
  email?: string;
  phone?: string;
  phonecode?:string;
};

export type OverViewTab = {
  connections: Connection[];
};

export type Connection = {
  originCode: string;
  destinationCode: string;
  originName: string;
  destinationName: string;
  duration: number;
  flightTab: Segment[];
};

export type PassengerId = string;

export type Segment = {
  departureAirportCode: string;
  departureDateTime: string;
  departureTerminal?: number;
  departureLocationName: string;
  departureAirportName: string;
  departureCountryName: string;
  departureCityCode: string;
  arrivalCode: string;
  arrivalDateTime: string;
  arrivalTerminal?: number;
  arrivalLocationCode: string;
  arrivalLocationName: string;
  arrivalAirportName: string;
  arrivalCountryName: string;
  arrivalCityCode: string;
  fareFamilyCode: string;
  bookingClass: string;
  fareCode: string;
  services: ServicesTab[];
  passengerTab: PassengerId[];
  flight: Flight;
  layoverDetails: string;
  seat: Seat[];
};

export type Flight = {
  id: string;
  airlineCode: string;
  flightNumber: number;
  aircraftType: string;
  aircraftName: string;
  operator: string;
  operatorName: string;
  duration: string;
};

export type Seat = {
  id: string;
  seatNumber: string;
  flightId: string;
  passengerId: PassengerId;
  statusCode: string;
  status: string;
  price: number;
  currencyCode: string;
};

export type ServicesTab = {
  passenger: Passenger;
  services: Services[];
};

export type Services = {
  count: number;
  category: string;
  categoryType: string;
  code?: string;
  serviceName: string;
  status: string;
  price: number;
  currencyCode: string;
  travelerId: string;
  flightIds: string[];
  paymentStatus?: string | null;
};

export type ContactInfo = {
  name: Passenger;
  address: string;
  mobile: string;
  mail: string;
};

export type FareSummary = {
  total: number;
  flightFare: number;
  seats: number;
  services: number;
  fareTaxes: number;
  servicesTaxes: number;
  seatsTaxes: number;
  additionalCharges: number;
  currencyCode: string;
};

export type FrequentFlyerCard = {
  travelerId: string;
  tierLevel?: string;
  priorityCode?: string;
  id: string;
  companyCode: string;
  cardNumber: string;
  allianceTierLevel?: string;
  alliancePriorityCode?: string;
};
