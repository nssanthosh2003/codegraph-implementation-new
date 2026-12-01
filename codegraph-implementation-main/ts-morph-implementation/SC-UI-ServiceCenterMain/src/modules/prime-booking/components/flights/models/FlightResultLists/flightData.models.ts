import { OfferRequest } from "../services/flights.models";
import { FiltersData } from "../FlightResultFilter/flightFilter.models";
import { FareFamiliesResponse } from "./fareFamilies.models";

export interface Offers {
  connections: Connection[];
  info?: OfferInfo[];
}

export interface OfferInfo {
  message: string;
  type: string;
}

export interface Connection {
  refresh: boolean;
  origin: string;
  destination: string;
  request: OfferRequest;
  selectedFlightId: SelectedFlightIds[] | null;
  response: FlightOption[];
  boundIndex?: number;
  cartResponse?: any;
  isCartCreated?: boolean;
  filters?: FiltersData;
  passengerData?: PassengersData[];
  fareFamiliesResponse?: FareFamiliesResponse;
  searchParams?: {
    tripType: "OW" | "RT";
    departureDateTime: string;
    returnDateTime?: string;
    fareTypes: string[];
    passengers: any[];
    promoCode?: string;
  };
  next: (nextIndex: number | string[]) => void;
}

export interface SelectedFlightIds {
  FlightIdSlected: string;
}

// Overall Flight Lists Data's
export interface FlightOption {
  ranking: number;
  duration: number;
  formattedDuration: string;
  daysIndication: string; // API returns "" or "+1" as strings
  isSelectedFlightId: string;
  isSlectedCabin: string;
  segments: FlightSegment[];
  cabins: Cabin[];
  // passengerCodes removed - now stored at Connection level as passengerData
}

export interface FlightStop {
  locationCode: string;
  cityName: string;
  airportName: string;
  countryName: string;
  departureTerminal: string;
  duration: string | null; // pre-formatted by API, e.g. "45m"
  arrivalTime: string;
  departureTime: string;
  arrivalDateTime: string;
  departureDateTime: string;
  isChangeOfGauge: boolean;
}

export interface FlightSegment {
  flightId: string;
  stops?: FlightStop[];
  depatureLocationCode: string;
  depatureOperatorCode: string;
  depatureFormatedDate: string;
  depatureFormatedDay: string;
  depatureFormatedTime: string;
  departureAirportName: string;
  departureCountry: string;
  departureTerminal: string;
  depatureCityName: string;
  arrivalLocationCode: string;
  arrivalOperatorCode: string;
  arrivalFormatedDate: string;
  arrivalFormatedDay: string;
  arrivalFormatedTime: string;
  arrivalAirportName: string;
  arrivalCountry: string;
  arrivalTerminal: string;
  arrivalCityName: string;
  marketingAirlineCode: string;
  operatorAirlineCode: string;
  marketingFlightNumber: string;
  operatorAirlineName: string;
  depatureOperatorName: string; // Mapped from dataLists.airline using depatureOperatorCode
  arrivalOperatorName: string; // Mapped from dataLists.airline using arrivalOperatorCode
  flightNumber: string;
  aircraftCode: string;
  aircraftName: string;
  connectionTime: number | null;
  formatedConnectionTime: string | null; // API can return null
  dateandTime: string;
  arrivalDateTime?: string;
  formatDuration?: string; // Individual flight duration from API flights section
}

export interface Cabin {
  cabinClass: string;
  priceRanges: string;
  flightSKUs: FlightSKU[];
}

// Farecards and Prices
export interface FlightSKU {
  SKUId: string;
  SKUCode: string;
  SKUName: string;
  cabinClass: string;
  seatsLeft: number;
  lowestFairIndication: boolean;
  prices: SKUPrices;
  isSelected: boolean;
  services: SKUService[];
  restrictions: string[];
}

// Prices lists
export interface SKUPrices {
  unitPrices: SKUUnitPrice[];
  totalPrices: SKUTotalPrice[];
  previousSelectedBound: PreviousSelectedBound;
}

// Prices based on passengers
export interface SKUUnitPrice {
  passengers: PaxId[];
  baseFare: number;
  curCode: string;
  discount: string;
  taxes: PriceAmount[];
  totalFare: number;
}

// Individual Passengers Id's
export interface PaxId {
  passengersTypes: string;
}

// Total passengers Prices
export interface SKUTotalPrice {
  baseFare: number;
  curCode: string;
  discount: string;
  discountReasonCode: string;
  originalPrice: number | null;
  totalFare: number;
  taxes: PriceAmount[];
}

// Price taxes
export interface PriceAmount {
  amount: number;
  taxCode: string;
  taxName: string;
}

export interface PreviousSelectedBound {
  priceDifference: number;
}

export interface PassengersData {
  passengerCode: string; // passengerTypeCode from anonymousTraveler (ADT, CHD, INF, etc.)
  passengerCounts: string; // Count of passengers with this type
}

// Flight Farecards Services Values
export interface SKUService {
  flightId: string;
  services: ServicesId[];
}

// Farecard ServiceId's
export interface ServicesId {
  services: string;
  servicesData: ServiceData[];
}

// Farecard Services datalists
export interface ServiceData {
  serviceCode: string;
  serviceType: string;
  serviceDescription: ServiceDescription[];
  isAmentity: boolean;
}

// Farecard Services Descriptions
export interface ServiceDescription {
  type: string;
  quantity: number;
}

/**
 * Displays: Flight segments, passenger data, operator names, airport details, etc.
 * @param connections Array of all connection objects with mapped data from API
 */
/**
 * Legacy function for backward compatibility
 * @deprecated Use logCompleteFlightModelData instead
 */
export function logCompleteConnectionsData(connections: Connection[]): void {}
