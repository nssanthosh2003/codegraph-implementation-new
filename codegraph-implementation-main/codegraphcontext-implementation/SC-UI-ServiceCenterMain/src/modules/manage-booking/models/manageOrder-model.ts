import {
  PassengerPriceBreakdown,
  TotalPriceBreakdown,
} from "@/common/components/PriceBreakdown/PriceBreakdown.model";

export type ManageOrderConfirmationModel = {
  orderId: string;
  pnrId: string;
  agentId: string;
  createdChannel: string;
  createdTime: string;
  updatedTime: string;
  overviewTab: ManageOverViewTab;
  servicesTab: ManageServicesTab;
  paymentStatus: string;
  paymentDeadline: string;
  paidOn: string;
  primaryContact: ManageContactInfo | null;
  fareSummary: ManageFareSummary;
  passenger: Record<ManagePassengerId, ManagePassenger>;
  warnings: ManageWarning[];
  sidebarData: ManageSidebarData;
  priceBreakdownPerPassenger: PassengerPriceBreakdown[];
  totalPriceBreakdown: TotalPriceBreakdown;
  paymentInfo: PaymentInfoDTO[] | null;
};

export type PaymentInfoDTO = {
  id: string;
  type: string;
  amount: string;
  currencyCode: string;
  // authorization: string | null;
  cardNumber: string;
  // holderName: string;
};

export type ManageSidebarData = {
  priceData: ManageSidebarPriceData;
  currencyInfo: ManageSidebarCurrencyInfo;
  flightSegments: ManageSidebarFlightSegment[];
  locations: ManageSidebarLocations;
  paymentDeadlineFormatted: string;
  contactInfo: ManageSidebarContactInfo;
};

export type ManageSidebarPriceData = {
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

export type ManageSidebarCurrencyInfo = {
  actualCurrency: string;
  decimalPlaces: number;
};

export type ManageSidebarFlightSegment = {
  departure: { locationCode: string; dateTime: string };
  arrival: { locationCode: string; dateTime: string };
  airBoundId: string;
};

export type ManageSidebarLocations = {
  from: string;
  to: string;
};

export type ManageSidebarContactInfo = {
  name: string;
  address: string;
  email: string;
  phone: string;
};

export type ManageWarning = {
  code?: string;
  message?: string;
  title?: string;
};

export type ManagePassenger = {
  title: string;
  firstName: string;
  lastName: string;
  type: string;
};

export type ManageOverViewTab = {
  connections: ManageConnection[];
};

export type ManageConnection = {
  originCode: string;
  destinationCode: string;
  originName: string;
  destinationName: string;
  duration: number;
  flightTab: ManageSegment[];
};

export type ManagePassengerId = string;

export type ManageSegment = {
  departureAirportCode: string;
  departureDateTime: string;
  departureTerminal: number;
  departureLocationName: string;
  departureAirportName: string;
  departureCountryName: string;
  departureCityCode: string;
  arrivalCode: string;
  arrivalDateTime: string;
  arrivalTerminal: number;
  arrivalLocationCode: string;
  arrivalLocationName: string;
  arrivalAirportName: string;
  arrivalCountryName: string;
  arrivalCityCode: string;
  fareFamilyCode: string;
  bookingClass: string;
  services: ManageServicesTab[];
  passengerTab: ManagePassengerId[];
  flight: ManageFlight;
  layoverDetails: string;
  seat: ManageSeat[];
};

export type ManageFlight = {
  id: string;
  airlineCode: string;
  flightNumber: number;
  aircraftType: string;
  aircraftName: string;
  operator: string;
  operatorName: string;
  duration: string;
};

export type ManageSeat = {
  id: string;
  seatNumber: string;
  flightId: string;
  passengerId: ManagePassengerId;
  paymentStatus?: string | null;
};

export type ManageServicesTab = {
  passenger: ManagePassenger;
  services: ManageServices[];
};

export type ManageServices = {
  count: number;
  category: string;
  categoryType: string;
  code?: string;
  serviceName: string;
  status: string;
  price: number;
  currencyCode: string;
  travelerId: string;
  flightIds: string[];  paymentStatus?: string | null;};

export type ManageContactInfo = {
  name: ManagePassenger;
  address: string;
  mobile: string;
  mail: string;
};

export type ManageFareSummary = {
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
