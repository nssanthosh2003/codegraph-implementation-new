export interface FareNoteInput {
  params: FareNoteParams
  checkoutId: string;
}

export interface FareNoteParams{
  traveller: string[];
  lastName: string | null;
}

export interface FareRule {
  category: string;
  description: string | null;
}

export interface FareBound {
  origin: string;
  destination: string;
  rules: FareRule[];
}

export interface FareRules {
  outbound: FareBound | null;
  inbound: FareBound | null;
}

export interface FareNoteResponse {
  travellerID: string;
  fareRules: FareRules;
}

export interface FareNoteMessage {
  code: string;
  title: string;
  detail: string;
}

export interface LocationData {
  type?: string;
  airportName?: string;
  cityCode?: string;
  cityName?: string;
  stateCode?: string;
  countryCode?: string;
  timeZone?: string;
}

export interface FlightLocation {
  locationCode: string;
  dateTime: string;
  terminal?: string;
}

export interface FlightData {
  marketingAirlineCode: string;
  operatingAirlineCode: string;
  marketingFlightNumber: string;
  departure: FlightLocation;
  arrival: FlightLocation;
  aircraftCode: string;
  duration: number;
}

export interface TravelerData {
  passengerTypeCode: string;
}

export interface FareNoteDataLists {
  location?: Record<string, LocationData>;
  country?: Record<string, string>;
  airline?: Record<string, string>;
  aircraft?: Record<string, string>;
  flight?: Record<string, FlightData>;
  traveler?: Record<string, TravelerData>;
  airOfferConditionCategory?: Record<string, string>;
}

export interface FareNoteData {
  response: FareNoteResponse[];
  warnings: FareNoteMessage[] | null;
  errors: FareNoteMessage[] | null;
}

export interface FareNoteResult {
  data: FareNoteData;
  dataLists: FareNoteDataLists;
}
