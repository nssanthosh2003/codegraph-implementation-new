/**
 * Type definitions for farePerPassenger structure from order-retrieve response
 */
export interface FarePerPassengerTax {
  value: number;
  code: string | null;
  category: string | null;
}

export interface FarePerPassengerFee {
  value: number;
  code: string | null;
  nature: string;
}

export interface FarePerPassengerTotalPrice {
  base: number;
  total: number;
  taxes: FarePerPassengerTax[] | null;
  totalTaxes: number | null;
  totalRefundableTaxes: number | null;
  fees: FarePerPassengerFee[] | null;
  totalFees: number | null;
  totalSurcharges: number | null;
  surcharges: any[] | null;
  discount: any | null;
  currencyCode: string | null;
}

export interface FarePerPassengerPrice {
  unitPrices: any | null;
  totalPrices: FarePerPassengerTotalPrice[] | null;
}

export interface FarePerPassengerSeatSelection {
  seatNumber: string;
  travelerId: string;
  isChargeable: boolean;
}

export interface FarePerPassengerSeat {
  id: string;
  flightId: string;
  seatSelections: FarePerPassengerSeatSelection[];
  statusCode: string;
  price: FarePerPassengerPrice;
}

export interface FarePerPassengerService {
  name: string;
  code: string;
  quantity: number;
  type: string;
  flightIds: string[];
  statusCode: string;
  parameters: any[];
  travelerId: string;
  isChargeable: boolean;
  price: FarePerPassengerPrice;
}

export interface FarePerPassengerAir {
  price: FarePerPassengerPrice;
  connections: Array<{
    originLocationCode: string;
    destinationLocationCode: string;
    flights: any[] | null;
    duration: number;
    formattedDuration: string | null;
  }>;
}

export interface FarePerPassenger {
  id: string;
  air: FarePerPassengerAir;
  passengerType: string;
  price: FarePerPassengerPrice;
  seats: FarePerPassengerSeat[];
  services: FarePerPassengerService[];
}

export interface OrderRetrievePassenger {
  id: string;
  passengerTypeCode: string;
  identityDetails: {
    firstName: string;
    lastName: string;
    title: string;
    nameType: string;
    isPreferred: boolean;
    dateOfBirth: string;
    accompanyingTravelerId: string | null;
  };
}

export interface OrderRetrieveDataList {
  flights?: Record<string, {
    marketingAirlineCode: string;
    operatingAirlineCode: string;
    marketingFlightNumber: string;
    departure: { locationCode: string; dateTime: string };
    arrival: { locationCode: string; dateTime: string };
  }>;
  currency?: Record<string, { name: string; decimalPlaces: number }>;
  tax?: Record<string, string>;
}

export interface OrderRetrieveResponse {
  farePerPassenger?: FarePerPassenger[];
  passengers?: OrderRetrievePassenger[];
  dataList?: OrderRetrieveDataList;
}
