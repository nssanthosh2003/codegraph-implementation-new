/**
 * Order Confirmation Domain Types
 * 
 * This file contains all TypeScript type definitions for the order confirmation domain.
 * Centralizes type definitions for better maintainability and reusability.
 */

export type OrderTab = 'Overview' | 'Passengers' | 'SeatsServices' | 'Payment' | 'Refund' | 'Communications';

export interface ContactInfo {
  name: string;
  address?: string;
  email?: string;
  phone?: string;
}

export interface Warning {
  code?: string;
  message?: string;
  title?: string;
}

export interface OrderConfirmationProps {
  orderDetails?: any;
  checkoutData?: any;
  orderConfirmation?: import('../models/orderConfirmation-model').OrderConfirmation | null;
  startNewSearch?: () => void;
}

export interface OrderHeaderData {
  nevioOrderId: string;
  orderId: string;
  orderStatus: string;
  agentId?: string;
  creationDateTime?: string;
  creationChannel?: string;
}

export interface IdentityDetails {
  title?: string;
  firstName?: string;
  lastName?: string;
}

export interface PassengerData {
  identityDetails?: IdentityDetails;
}

export interface OrderResponse {
  id: string;
  pnrId: string;
  creationDateTime: string;
  passengers: PassengerData[];
  connections?: any[];
}

export interface OrderData {
  response?: OrderResponse;
}

export interface MainContentSectionProps {
  orderConfirmation: import('../models/orderConfirmation-model').OrderConfirmation;
  navbarTab: OrderTab;
  onTabChange: (tab: OrderTab) => void;
  enableAddService?: boolean;
  orderId?: string;
  isManageOrderFlow?: boolean;
  previousTab?: OrderTab | null;
  onOrderRefreshed?: (newOrderConfirmation: any) => void;
}

export interface SidebarSectionProps {
  retrieveOrderDetails: any;
  contactInfo: ContactInfo;
  onRefresh: () => void;
  navbarTab?: OrderTab;
}

export interface OrderHeaderSectionProps {
  nevioOrderId: string;
  orderId: string;
  orderStatus: string;
  agentId?: string;
  creationDateTime?: string;
  creationChannel?: string;
}

export interface PassengerDetailsProps {
  orderConfirmation: import('../models/orderConfirmation-model').OrderConfirmation;
  flightId?: string;
}

export interface ServicesProps {
  orderConfirmation: import('../models/orderConfirmation-model').OrderConfirmation;
  flightId?: string;
  retrieveOrderDetails?: import('@/shared/services/order-retrieve/api.models').RetrieveOrderResponse;
  isManageOrderFlow?: boolean;
}

export interface InnerServiceTabProps {
  orderConfirmation: import('../models/orderConfirmation-model').OrderConfirmation;
  connectionIndex: number;
  flightId?: string;
  layoverDisplay?: string;
  flightIndex?: number;
}

export interface InnerFlightDetailsProps {
  flight: import('../models/orderConfirmation-model').Segment;
  connectionIndex: number;
  flightIndex: number;
  layoverDisplay: string;
  orderConfirmation: import('../models/orderConfirmation-model').OrderConfirmation;
}

export interface FlightLabelProps {
  departureCode: string;
  arrivalCode: string;
  segmentNumber: number;
  departureTime: string;
  arrivalTime: string;
  flightNumber: string;
  terminal?: string;
  servicesCount: number;
  isNextDay?: Boolean;
}

export interface ServiceInfoProps {
  orderConfirmation: import('../models/orderConfirmation-model').OrderConfirmation;
  flightId?: string;
  boundIndex?: number;
  segment: import('../models/orderConfirmation-model').Segment;
  enableAddService?: boolean;
  orderId?: string;
  onTabChange?: (tab: OrderTab) => void;
  isManageOrderFlow?: boolean;
}

export interface LayoverLabelProps {
  layoverDisplay: string;
}

export interface OverviewTabProps {
  orderConfirmation: import('../models/orderConfirmation-model').OrderConfirmation;
  enableAddService?: boolean;
  orderId?: string;
  onTabChange?: (tab: OrderTab) => void;
  isManageOrderFlow?: boolean;
}

// =============================================================================
// FLIGHT CONNECTION TYPES
// =============================================================================

export interface FlightSegment {
  id: string;
  fareFamilyCode?: string;
}

export interface FlightConnection {
  flights: FlightSegment[];
  duration: number;
  originLocationCode: string;
  destinationLocationCode: string;
}

// Location and flight related types
export interface LocationData {
  cityName?: string;
  cityCode?: string;
}

export interface AirlineData {
  [key: string]: string;
}

export interface DataLists {
  airline?: AirlineData;
  [key: string]: any;
}

// API related types
export interface OrderRefreshParams {
  orderId: string;
  pnrId: string;
}

// Store related types  
export interface OrderConfirmationState {
  activeTab: OrderTab;
  isRefreshing: boolean;
  contactInfo: ContactInfo | null;
  error: string | null;
  lastRefreshed: Date | null;
}

export interface OrderConfirmationActions {
  setActiveTab: (tab: OrderTab) => void;
  setIsRefreshing: (isRefreshing: boolean) => void;
  setContactInfo: (contactInfo: ContactInfo | null) => void;
  setError: (error: string | null) => void;
  setLastRefreshed: (date: Date | null) => void;
  resetStore: () => void;
}

// Hook related types
export interface UseOrderConfirmationProps {
  orderDetails?: any;
  checkoutData?: any;
  retrieveOrderDetails?: any;
  startNewSearch?: () => void;
  phone?: string;
  email?: string;
  address?: string;
  orderId?: string;  // Add orderId to props for error checking
}

export interface UseOrderConfirmationReturn {
  orderDetails: any;
  checkoutData: any;
  retrieveOrderDetails: any;
  startNewSearch: () => void;
  getAdultPassenger: () => any | null;
  hasOrderData: boolean;
  contactInfo: ContactInfo;
}

export interface UseOrderNavigationReturn {
  activeTab: OrderTab;
  handleTabChange: (tab: OrderTab) => void;
  setActiveTab: (tab: OrderTab) => void;
}

export interface OrderConfirmationError {
  message: string;
  code: string;
  timestamp?: string;
  context?: string;
  stack?: string;
}

// =============================================================================
// MAIN CONTENT TYPES (Migrated from components/FlightDetails/types.ts)
// =============================================================================

export interface RouteInformation {
  routeDepCityName: string;
  routeArrCityName: string;
}

export interface PriceInformation {
  value: number;
  currencyCode: string;
}

export interface LocationParts {
  parts: string[];
}

export interface SegmentDisplayData {
  depAirportName: string;
  depCityName: string;
  arrAirportName: string;
  arrCityName: string;
  aircraftName: string;
  layoverDisplay: string;
}

export interface FlightSegment {
  id: string;
  departure?: {
    locationCode: string;
    dateTime: string;
    terminal?: string;
  };
  arrival?: {
    locationCode: string;
    dateTime: string;
    terminal?: string;
  };
  duration?: number;
  marketingAirlineCode?: string;
  marketingFlightNumber?: string;
  operatingAirlineCode?: string;
  aircraftCode?: string;
}

export interface ConnectionData {
  flights: FlightSegment[];
  originLocationCode: string;
  destinationLocationCode: string;
}

// =============================================================================
// PASSENGER DETAILS TYPES (Migrated from components/PassengerDetails/types.ts)
// =============================================================================

export interface Service {
  from: string;
  to: string;
  baggage: string;
  amount: number;
}

export interface Passenger {
  name: string;
  dob: string;
  phone?: string;
  services?: Service[];
  originalIndex?: number;
  dateOfBirth?: string;
}

export interface SeatData {
  name: string;
  seatNumber: string; 
  status: string;
  amount: number;
  From: string;
  To: string;
}

export interface PassengerEditFormProps {
  index: number;
  passengerFormData: PassengerFormData;
  onUpdateField: (field: keyof PassengerFormData, value: any) => void;
  onClose: () => void;
}

export interface PassengerFormData {
  title: string;
  firstName: string;
  lastName: string;
  gender: string;
  dob: string;
  loyaltyProgram: string;
  memberId: string;
  category: string;
  contactPurpose: string;
  deviceType: string;
  countryCode: string;
  contactNumber: string;
  email: string;
  addressCategory: string;
  street: string;
  city: string;
  state: string;
  country: string;
  zipcode: string;
  isPrimary: boolean;
}