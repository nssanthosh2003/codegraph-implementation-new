import { GraphQLResolveInfo, GraphQLScalarType, GraphQLScalarTypeConfig } from 'graphql';
export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]?: Maybe<T[SubKey]> };
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]: Maybe<T[SubKey]> };
export type MakeEmpty<T extends { [key: string]: unknown }, K extends keyof T> = { [_ in K]?: never };
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type Omit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
  dataListJson: { input: any; output: any; }
  _FieldSet: { input: any; output: any; }
  _Any: { input: any; output: any; }
};

export type Query = {
  __typename?: 'Query';
  retrieveOrder: Response;
  _service: _Service;
};


export type QueryRetrieveOrderArgs = {
  orderID?: InputMaybe<Scalars['String']['input']>;
};

export type Response = {
  __typename?: 'Response';
  warnings?: Maybe<Array<Maybe<Error>>>;
  response?: Maybe<RetrieveOrderResponse>;
};

export type Error = {
  __typename?: 'Error';
  code: Scalars['String']['output'];
  message: Scalars['String']['output'];
  severity: Scalars['String']['output'];
};

export type CreationPointOfSale = {
  __typename?: 'CreationPointOfSale';
  pointOfSaleId?: Maybe<Scalars['String']['output']>;
  countryCode?: Maybe<Scalars['String']['output']>;
};

export type RetrieveOrderResponse = {
  __typename?: 'RetrieveOrderResponse';
  id: Scalars['String']['output'];
  creationDateTime: Scalars['String']['output'];
  creationPointOfSale?: Maybe<CreationPointOfSale>;
  paymentTimeLimit?: Maybe<Scalars['String']['output']>;
  expirationDateTime?: Maybe<Scalars['String']['output']>;
  price: Price;
  connections: Array<Connections>;
  passengers: Array<Passengers>;
  services?: Maybe<Array<Maybe<Services>>>;
  seats?: Maybe<Array<Maybe<Seats>>>;
  remarks?: Maybe<Array<Maybe<Remarks>>>;
  pnrId: Scalars['String']['output'];
  eligibilities?: Maybe<Eligibility>;
  paymentInfo?: Maybe<Array<Maybe<Payment>>>;
  dataList: Scalars['dataListJson']['output'];
};

export type DataList = {
  __typename?: 'dataList';
  location?: Maybe<LocationData>;
  flights?: Maybe<FlightData>;
  currency?: Maybe<Currencydata>;
  bookingStatus?: Maybe<BookingStatusData>;
  airline?: Maybe<AirlineData>;
  country?: Maybe<CountryData>;
  aircraft?: Maybe<AircraftData>;
  tax?: Maybe<TaxData>;
  meal?: Maybe<MealData>;
};

export type Connections = {
  __typename?: 'connections';
  originLocationCode: Scalars['String']['output'];
  destinationLocationCode: Scalars['String']['output'];
  flights: Array<Flights>;
  duration: Scalars['Int']['output'];
};

export type Flights = {
  __typename?: 'flights';
  id: Scalars['String']['output'];
  cabin?: Maybe<Scalars['String']['output']>;
  bookingClass: Scalars['String']['output'];
  statusCode: Scalars['String']['output'];
  connectionTime?: Maybe<Scalars['Int']['output']>;
  fareFamilyCode: Scalars['String']['output'];
};

export type Price = {
  __typename?: 'price';
  unitPrices?: Maybe<Array<Maybe<UnitPrices>>>;
  totalPrices?: Maybe<Array<Maybe<Prices>>>;
};

export type UnitPrices = {
  __typename?: 'unitPrices';
  travelerIds: Array<Scalars['String']['output']>;
  flightIds: Array<Scalars['String']['output']>;
  prices?: Maybe<Array<Prices>>;
};

export type Prices = {
  __typename?: 'prices';
  base?: Maybe<Base>;
  total?: Maybe<Total>;
  taxes?: Maybe<Array<Taxes>>;
  totalTaxes?: Maybe<TotalTaxes>;
  totalRefundableTaxes?: Maybe<TotalRefundableTaxes>;
  fees?: Maybe<Array<Fees>>;
  totalFees?: Maybe<Totalfees>;
};

export type Base = {
  __typename?: 'base';
  value: Scalars['Float']['output'];
  currencyCode: Scalars['String']['output'];
};

export type Total = {
  __typename?: 'total';
  value: Scalars['Float']['output'];
  currencyCode: Scalars['String']['output'];
};

export type Taxes = {
  __typename?: 'taxes';
  value: Scalars['Float']['output'];
  currencyCode: Scalars['String']['output'];
  code: Scalars['String']['output'];
};

export type TotalTaxes = {
  __typename?: 'totalTaxes';
  value: Scalars['Float']['output'];
  currencyCode: Scalars['String']['output'];
};

export type TotalRefundableTaxes = {
  __typename?: 'totalRefundableTaxes';
  value: Scalars['Float']['output'];
  currencyCode: Scalars['String']['output'];
};

export type Fees = {
  __typename?: 'fees';
  value: Scalars['Float']['output'];
  currencyCode: Scalars['String']['output'];
  nature: Scalars['String']['output'];
};

export type Totalfees = {
  __typename?: 'totalfees';
  value: Scalars['Float']['output'];
  currencyCode: Scalars['String']['output'];
};

export type Passengers = {
  __typename?: 'passengers';
  id: Scalars['String']['output'];
  passengerTypeCode: Scalars['String']['output'];
  identityDetails: IdentityDetails;
  contactDetails?: Maybe<ContactDetails>;
  emergencyContactDetails?: Maybe<EmergencyContactDetails>;
};

export type EmergencyContactDetails = {
  __typename?: 'emergencyContactDetails';
  mobile?: Maybe<Array<Maybe<Mobile>>>;
  landline?: Maybe<Array<Maybe<Landline>>>;
};

export type IdentityDetails = {
  __typename?: 'identityDetails';
  firstName: Scalars['String']['output'];
  lastName: Scalars['String']['output'];
  isPreferred: Scalars['Boolean']['output'];
  title: Scalars['String']['output'];
  dateOfBirth: Scalars['String']['output'];
  nameType: Scalars['String']['output'];
  accompanyingTravelerId?: Maybe<Scalars['String']['output']>;
};

export type ContactDetails = {
  __typename?: 'contactDetails';
  travelerIds?: Maybe<Scalars['String']['output']>;
  mobile?: Maybe<Array<Maybe<Mobile>>>;
  landline?: Maybe<Array<Maybe<Landline>>>;
  email?: Maybe<Array<Maybe<Email>>>;
  address?: Maybe<Array<Maybe<Address>>>;
};

export type Email = {
  __typename?: 'email';
  emailAddress: Scalars['String']['output'];
  purpose: Scalars['String']['output'];
};

export type Mobile = {
  __typename?: 'mobile';
  countryCode?: Maybe<Scalars['String']['output']>;
  number: Scalars['String']['output'];
  purpose: Scalars['String']['output'];
};

export type Landline = {
  __typename?: 'landline';
  countryCode?: Maybe<Scalars['String']['output']>;
  number: Scalars['String']['output'];
  purpose: Scalars['String']['output'];
};

export type Address = {
  __typename?: 'address';
  addresseeName?: Maybe<Scalars['String']['output']>;
  lines: Array<Scalars['String']['output']>;
  zipCode?: Maybe<Scalars['String']['output']>;
  countryCode?: Maybe<Scalars['String']['output']>;
  cityName?: Maybe<Scalars['String']['output']>;
  stateCode?: Maybe<Scalars['String']['output']>;
  postalBox?: Maybe<Scalars['String']['output']>;
  purpose?: Maybe<Scalars['String']['output']>;
};

export type Services = {
  __typename?: 'services';
  name: Scalars['String']['output'];
  code: Scalars['String']['output'];
  description?: Maybe<Scalars['String']['output']>;
  quantity: Scalars['Int']['output'];
  type?: Maybe<Scalars['String']['output']>;
  categoryType?: Maybe<Scalars['String']['output']>;
  flightIds: Array<Scalars['String']['output']>;
  statusCode: Scalars['String']['output'];
  parameters?: Maybe<Array<Parameters>>;
  travelerId: Scalars['String']['output'];
  isChargeable: Scalars['Boolean']['output'];
  price?: Maybe<ServicePrice>;
  paymentStatus?: Maybe<Scalars['String']['output']>;
};

export type ServicePrice = {
  __typename?: 'ServicePrice';
  unitPrices?: Maybe<Array<ServiceUnitPrice>>;
  totalPrices?: Maybe<Array<ServicePriceDetail>>;
};

export type ServiceUnitPrice = {
  __typename?: 'ServiceUnitPrice';
  travelerIds?: Maybe<Array<Scalars['String']['output']>>;
  flightIds?: Maybe<Array<Scalars['String']['output']>>;
  prices: Array<ServicePriceDetail>;
};

export type ServicePriceDetail = {
  __typename?: 'ServicePriceDetail';
  baseAmount?: Maybe<Scalars['Float']['output']>;
  totalAmount: Scalars['Float']['output'];
  currencyCode: Scalars['String']['output'];
  baseAmountDetails?: Maybe<Array<ServiceSurcharge>>;
  taxes?: Maybe<Array<ServiceTax>>;
  totalTaxes: Scalars['Float']['output'];
  surcharges?: Maybe<Array<ServiceSurcharge>>;
  totalSurcharges?: Maybe<Scalars['Float']['output']>;
  fees?: Maybe<Array<ServiceFee>>;
  totalFees?: Maybe<Scalars['Float']['output']>;
};

export type ServiceTax = {
  __typename?: 'ServiceTax';
  value: Scalars['Float']['output'];
  currencyCode: Scalars['String']['output'];
};

export type ServiceSurcharge = {
  __typename?: 'ServiceSurcharge';
  value: Scalars['Float']['output'];
  currencyCode: Scalars['String']['output'];
};

export type ServiceFee = {
  __typename?: 'ServiceFee';
  value: Scalars['Float']['output'];
  currencyCode: Scalars['String']['output'];
};

export type Parameters = {
  __typename?: 'parameters';
  code: Scalars['String']['output'];
  value: Scalars['String']['output'];
};

export type Remarks = {
  __typename?: 'remarks';
  type: Scalars['String']['output'];
  text: Scalars['String']['output'];
};

export type Eligibility = {
  __typename?: 'eligibility';
  acknowledge: Array<Acknowledge>;
  cancel: Cancel;
  cancelAndRefund: Eligible;
  change: Array<Change>;
};

export type Payment = {
  id: Scalars['String']['output'];
  paymentType: Scalars['String']['output'];
  cardNumber: Scalars['String']['output'];
  amount: Scalars['Int']['output'];
  currencyCode?: Maybe<Scalars['String']['output']>;
};

export type CardPayment = Payment & {
  __typename?: 'CardPayment';
  id: Scalars['String']['output'];
  paymentType: Scalars['String']['output'];
  amount: Scalars['Int']['output'];
  currencyCode?: Maybe<Scalars['String']['output']>;
  authorization?: Maybe<Scalars['String']['output']>;
  cardNumber?: Maybe<Scalars['String']['output']>;
  holderName?: Maybe<Scalars['String']['output']>;
};

export type CashPayment = Payment & {
  __typename?: 'CashPayment';
  id: Scalars['String']['output'];
  paymentType: Scalars['String']['output'];
  amount: Scalars['Int']['output'];
  currencyCode?: Maybe<Scalars['String']['output']>;
};

export type Location = {
  __typename?: 'location';
  locationDetail?: Maybe<LocationDetail>;
};

export type Country = {
  __typename?: 'country';
  name?: Maybe<Scalars['String']['output']>;
};

export type LocationDetail = {
  __typename?: 'locationDetail';
  locationCode?: Maybe<Scalars['String']['output']>;
};

export type Acknowledge = {
  __typename?: 'acknowledge';
  airBoundId: Scalars['String']['output'];
  disruption: Eligible;
  waitlistConfirmation: Eligible;
  seats: Eligible;
};

export type Cancel = {
  __typename?: 'cancel';
  isEligible: Scalars['Boolean']['output'];
};

export type Change = {
  __typename?: 'change';
  airBoundId: Scalars['String']['output'];
  flightIds: Array<Scalars['String']['output']>;
  isEligible: Scalars['Boolean']['output'];
  nonEligibilityReasons?: Maybe<Array<Maybe<NonEligibilityReasons>>>;
  nonEligibilityReason?: Maybe<Scalars['String']['output']>;
  isPenaltyApplied?: Maybe<Scalars['Boolean']['output']>;
  isRouteChangeAllowed?: Maybe<Scalars['Boolean']['output']>;
  waiverCodes?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
};

export type Eligible = {
  __typename?: 'eligible';
  isEligible?: Maybe<Scalars['Boolean']['output']>;
  nonEligibilityReasons?: Maybe<Array<Maybe<NonEligibilityReasons>>>;
};

export type NonEligibilityReasons = {
  __typename?: 'nonEligibilityReasons';
  code?: Maybe<Scalars['String']['output']>;
  title?: Maybe<Scalars['String']['output']>;
};

export type AircraftData = {
  __typename?: 'AircraftData';
  code?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
};

export type TaxData = {
  __typename?: 'TaxData';
  code?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
};

export type MealData = {
  __typename?: 'MealData';
  code?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
};

export type LocationData = {
  __typename?: 'LocationData';
  type?: Maybe<Scalars['String']['output']>;
  airportName?: Maybe<Scalars['String']['output']>;
  cityName?: Maybe<Scalars['String']['output']>;
  cityCode?: Maybe<Scalars['String']['output']>;
  CountryCode?: Maybe<Scalars['String']['output']>;
  timeZone?: Maybe<Scalars['String']['output']>;
};

export type FlightData = {
  __typename?: 'FlightData';
  marketingAirlineCode?: Maybe<Scalars['String']['output']>;
  operatingAirlineCode?: Maybe<Scalars['String']['output']>;
  marketingFlightNumber?: Maybe<Scalars['String']['output']>;
  departure?: Maybe<FlightLocation>;
  arrival?: Maybe<FlightLocation>;
  aircraftCode?: Maybe<Scalars['String']['output']>;
  duration?: Maybe<Scalars['Int']['output']>;
  isOpenSegment?: Maybe<Scalars['Boolean']['output']>;
  isSecureFlight?: Maybe<Scalars['Boolean']['output']>;
};

export type CountryData = {
  __typename?: 'CountryData';
  code?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
};

export type AirlineData = {
  __typename?: 'AirlineData';
  code?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
};

export type FlightLocation = {
  __typename?: 'FlightLocation';
  locationCode?: Maybe<Scalars['String']['output']>;
  dateTime?: Maybe<Scalars['String']['output']>;
  terminal?: Maybe<Scalars['String']['output']>;
};

export type Currencydata = {
  __typename?: 'currencydata';
  name?: Maybe<Scalars['String']['output']>;
  decimalPlaces?: Maybe<Scalars['Int']['output']>;
};

export type BookingStatusData = {
  __typename?: 'bookingStatusData';
  name?: Maybe<Scalars['String']['output']>;
};

export type Seats = {
  __typename?: 'seats';
  id: Scalars['String']['output'];
  flightId: Scalars['String']['output'];
  seatSelections: Array<SeatSelections>;
  statusCode: Scalars['String']['output'];
  price?: Maybe<ServicePrice>;
  paymentStatus?: Maybe<Scalars['String']['output']>;
};

export type SeatSelections = {
  __typename?: 'seatSelections';
  seatNumber: Scalars['String']['output'];
  travelerId: Scalars['String']['output'];
  isChargeable: Scalars['Boolean']['output'];
};

export type _Service = {
  __typename?: '_Service';
  sdl?: Maybe<Scalars['String']['output']>;
};



export type ResolverTypeWrapper<T> = Promise<T> | T;


export type ResolverWithResolve<TResult, TParent, TContext, TArgs> = {
  resolve: ResolverFn<TResult, TParent, TContext, TArgs>;
};
export type Resolver<TResult, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>, TArgs = Record<PropertyKey, never>> = ResolverFn<TResult, TParent, TContext, TArgs> | ResolverWithResolve<TResult, TParent, TContext, TArgs>;

export type ResolverFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => Promise<TResult> | TResult;

export type SubscriptionSubscribeFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => AsyncIterable<TResult> | Promise<AsyncIterable<TResult>>;

export type SubscriptionResolveFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => TResult | Promise<TResult>;

export interface SubscriptionSubscriberObject<TResult, TKey extends string, TParent, TContext, TArgs> {
  subscribe: SubscriptionSubscribeFn<{ [key in TKey]: TResult }, TParent, TContext, TArgs>;
  resolve?: SubscriptionResolveFn<TResult, { [key in TKey]: TResult }, TContext, TArgs>;
}

export interface SubscriptionResolverObject<TResult, TParent, TContext, TArgs> {
  subscribe: SubscriptionSubscribeFn<any, TParent, TContext, TArgs>;
  resolve: SubscriptionResolveFn<TResult, any, TContext, TArgs>;
}

export type SubscriptionObject<TResult, TKey extends string, TParent, TContext, TArgs> =
  | SubscriptionSubscriberObject<TResult, TKey, TParent, TContext, TArgs>
  | SubscriptionResolverObject<TResult, TParent, TContext, TArgs>;

export type SubscriptionResolver<TResult, TKey extends string, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>, TArgs = Record<PropertyKey, never>> =
  | ((...args: any[]) => SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>)
  | SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>;

export type TypeResolveFn<TTypes, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>> = (
  parent: TParent,
  context: TContext,
  info: GraphQLResolveInfo
) => Maybe<TTypes> | Promise<Maybe<TTypes>>;

export type IsTypeOfResolverFn<T = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>> = (obj: T, context: TContext, info: GraphQLResolveInfo) => boolean | Promise<boolean>;

export type NextResolverFn<T> = () => Promise<T>;

export type DirectiveResolverFn<TResult = Record<PropertyKey, never>, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>, TArgs = Record<PropertyKey, never>> = (
  next: NextResolverFn<TResult>,
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => TResult | Promise<TResult>;




/** Mapping of interface types */
export type ResolversInterfaceTypes<_RefType extends Record<string, unknown>> = {
  Payment:
    | ( CardPayment )
    | ( CashPayment )
  ;
};

/** Mapping between all available schema types and the resolvers types */
export type ResolversTypes = {
  Query: ResolverTypeWrapper<Record<PropertyKey, never>>;
  dataListJson: ResolverTypeWrapper<Scalars['dataListJson']['output']>;
  Response: ResolverTypeWrapper<Omit<Response, 'response'> & { response?: Maybe<ResolversTypes['RetrieveOrderResponse']> }>;
  Error: ResolverTypeWrapper<Error>;
  RetrieveOrderResponse: ResolverTypeWrapper<Omit<RetrieveOrderResponse, 'remarks' | 'paymentInfo'> & { remarks?: Maybe<Array<Maybe<ResolversTypes['remarks']>>>, paymentInfo?: Maybe<Array<Maybe<ResolversTypes['Payment']>>> }>;
  dataList: ResolverTypeWrapper<DataList>;
  connections: ResolverTypeWrapper<Connections>;
  Int: ResolverTypeWrapper<Scalars['Int']['output']>;
  flights: ResolverTypeWrapper<Flights>;
  price: ResolverTypeWrapper<Price>;
  unitPrices: ResolverTypeWrapper<UnitPrices>;
  prices: ResolverTypeWrapper<Prices>;
  base: ResolverTypeWrapper<Base>;
  Float: ResolverTypeWrapper<Scalars['Float']['output']>;
  total: ResolverTypeWrapper<Total>;
  taxes: ResolverTypeWrapper<Taxes>;
  totalTaxes: ResolverTypeWrapper<TotalTaxes>;
  totalRefundableTaxes: ResolverTypeWrapper<TotalRefundableTaxes>;
  fees: ResolverTypeWrapper<Fees>;
  totalfees: ResolverTypeWrapper<Totalfees>;
  passengers: ResolverTypeWrapper<Passengers>;
  emergencyContactDetails: ResolverTypeWrapper<EmergencyContactDetails>;
  identityDetails: ResolverTypeWrapper<IdentityDetails>;
  contactDetails: ResolverTypeWrapper<ContactDetails>;
  email: ResolverTypeWrapper<Email>;
  mobile: ResolverTypeWrapper<Mobile>;
  landline: ResolverTypeWrapper<Landline>;
  address: ResolverTypeWrapper<Address>;
  services: ResolverTypeWrapper<Services>;
  ServicePrice: ResolverTypeWrapper<ServicePrice>;
  ServiceUnitPrice: ResolverTypeWrapper<ServiceUnitPrice>;
  ServicePriceDetail: ResolverTypeWrapper<ServicePriceDetail>;
  ServiceTax: ResolverTypeWrapper<ServiceTax>;
  ServiceSurcharge: ResolverTypeWrapper<ServiceSurcharge>;
  ServiceFee: ResolverTypeWrapper<ServiceFee>;
  parameters: ResolverTypeWrapper<Parameters>;
  remarks: ResolverTypeWrapper<Remarks>;
  eligibility: ResolverTypeWrapper<Eligibility>;
  Payment: ResolverTypeWrapper<ResolversInterfaceTypes<ResolversTypes>['Payment']>;
  CardPayment: ResolverTypeWrapper<CardPayment>;
  CashPayment: ResolverTypeWrapper<CashPayment>;
  location: ResolverTypeWrapper<Location>;
  country: ResolverTypeWrapper<Country>;
  locationDetail: ResolverTypeWrapper<LocationDetail>;
  acknowledge: ResolverTypeWrapper<Acknowledge>;
  cancel: ResolverTypeWrapper<Cancel>;
  change: ResolverTypeWrapper<Change>;
  eligible: ResolverTypeWrapper<Eligible>;
  nonEligibilityReasons: ResolverTypeWrapper<NonEligibilityReasons>;
  AircraftData: ResolverTypeWrapper<AircraftData>;
  TaxData: ResolverTypeWrapper<TaxData>;
  MealData: ResolverTypeWrapper<MealData>;
  LocationData: ResolverTypeWrapper<LocationData>;
  FlightData: ResolverTypeWrapper<FlightData>;
  CountryData: ResolverTypeWrapper<CountryData>;
  AirlineData: ResolverTypeWrapper<AirlineData>;
  FlightLocation: ResolverTypeWrapper<FlightLocation>;
  currencydata: ResolverTypeWrapper<Currencydata>;
  bookingStatusData: ResolverTypeWrapper<BookingStatusData>;
  seats: ResolverTypeWrapper<Seats>;
  seatSelections: ResolverTypeWrapper<SeatSelections>;
  _FieldSet: ResolverTypeWrapper<Scalars['_FieldSet']['output']>;
  _Any: ResolverTypeWrapper<Scalars['_Any']['output']>;
  _Service: ResolverTypeWrapper<_Service>;
  Boolean: ResolverTypeWrapper<Scalars['Boolean']['output']>;
  String: ResolverTypeWrapper<Scalars['String']['output']>;
};

/** Mapping between all available schema types and the resolvers parents */
export type ResolversParentTypes = {
  Query: Record<PropertyKey, never>;
  dataListJson: Scalars['dataListJson']['output'];
  Response: Omit<Response, 'response'> & { response?: Maybe<ResolversParentTypes['RetrieveOrderResponse']> };
  Error: Error;
  RetrieveOrderResponse: Omit<RetrieveOrderResponse, 'remarks' | 'paymentInfo'> & { remarks?: Maybe<Array<Maybe<ResolversParentTypes['remarks']>>>, paymentInfo?: Maybe<Array<Maybe<ResolversParentTypes['Payment']>>> };
  dataList: DataList;
  connections: Connections;
  Int: Scalars['Int']['output'];
  flights: Flights;
  price: Price;
  unitPrices: UnitPrices;
  prices: Prices;
  base: Base;
  Float: Scalars['Float']['output'];
  total: Total;
  taxes: Taxes;
  totalTaxes: TotalTaxes;
  totalRefundableTaxes: TotalRefundableTaxes;
  fees: Fees;
  totalfees: Totalfees;
  passengers: Passengers;
  emergencyContactDetails: EmergencyContactDetails;
  identityDetails: IdentityDetails;
  contactDetails: ContactDetails;
  email: Email;
  mobile: Mobile;
  landline: Landline;
  address: Address;
  services: Services;
  ServicePrice: ServicePrice;
  ServiceUnitPrice: ServiceUnitPrice;
  ServicePriceDetail: ServicePriceDetail;
  ServiceTax: ServiceTax;
  ServiceSurcharge: ServiceSurcharge;
  ServiceFee: ServiceFee;
  parameters: Parameters;
  remarks: Remarks;
  eligibility: Eligibility;
  Payment: ResolversInterfaceTypes<ResolversParentTypes>['Payment'];
  CardPayment: CardPayment;
  CashPayment: CashPayment;
  location: Location;
  country: Country;
  locationDetail: LocationDetail;
  acknowledge: Acknowledge;
  cancel: Cancel;
  change: Change;
  eligible: Eligible;
  nonEligibilityReasons: NonEligibilityReasons;
  AircraftData: AircraftData;
  TaxData: TaxData;
  MealData: MealData;
  LocationData: LocationData;
  FlightData: FlightData;
  CountryData: CountryData;
  AirlineData: AirlineData;
  FlightLocation: FlightLocation;
  currencydata: Currencydata;
  bookingStatusData: BookingStatusData;
  seats: Seats;
  seatSelections: SeatSelections;
  _FieldSet: Scalars['_FieldSet']['output'];
  _Any: Scalars['_Any']['output'];
  _Service: _Service;
  Boolean: Scalars['Boolean']['output'];
  String: Scalars['String']['output'];
};

export type KeyDirectiveArgs = {
  fields: Scalars['_FieldSet']['input'];
  resolvable?: Maybe<Scalars['Boolean']['input']>;
};

export type KeyDirectiveResolver<Result, Parent, ContextType = any, Args = KeyDirectiveArgs> = DirectiveResolverFn<Result, Parent, ContextType, Args>;

export type RequiresDirectiveArgs = {
  fields: Scalars['_FieldSet']['input'];
};

export type RequiresDirectiveResolver<Result, Parent, ContextType = any, Args = RequiresDirectiveArgs> = DirectiveResolverFn<Result, Parent, ContextType, Args>;

export type ProvidesDirectiveArgs = {
  fields: Scalars['_FieldSet']['input'];
};

export type ProvidesDirectiveResolver<Result, Parent, ContextType = any, Args = ProvidesDirectiveArgs> = DirectiveResolverFn<Result, Parent, ContextType, Args>;

export type ExternalDirectiveArgs = {
  reason?: Maybe<Scalars['String']['input']>;
};

export type ExternalDirectiveResolver<Result, Parent, ContextType = any, Args = ExternalDirectiveArgs> = DirectiveResolverFn<Result, Parent, ContextType, Args>;

export type TagDirectiveArgs = {
  name: Scalars['String']['input'];
};

export type TagDirectiveResolver<Result, Parent, ContextType = any, Args = TagDirectiveArgs> = DirectiveResolverFn<Result, Parent, ContextType, Args>;

export type ExtendsDirectiveArgs = { };

export type ExtendsDirectiveResolver<Result, Parent, ContextType = any, Args = ExtendsDirectiveArgs> = DirectiveResolverFn<Result, Parent, ContextType, Args>;

export type QueryResolvers<ContextType = any, ParentType extends ResolversParentTypes['Query'] = ResolversParentTypes['Query']> = {
  retrieveOrder?: Resolver<ResolversTypes['Response'], ParentType, ContextType, Partial<QueryRetrieveOrderArgs>>;
  _service?: Resolver<ResolversTypes['_Service'], ParentType, ContextType>;
};

export interface DataListJsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['dataListJson'], any> {
  name: 'dataListJson';
}

export type ResponseResolvers<ContextType = any, ParentType extends ResolversParentTypes['Response'] = ResolversParentTypes['Response']> = {
  warnings?: Resolver<Maybe<Array<Maybe<ResolversTypes['Error']>>>, ParentType, ContextType>;
  response?: Resolver<Maybe<ResolversTypes['RetrieveOrderResponse']>, ParentType, ContextType>;
};

export type ErrorResolvers<ContextType = any, ParentType extends ResolversParentTypes['Error'] = ResolversParentTypes['Error']> = {
  code?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  message?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  severity?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type RetrieveOrderResponseResolvers<ContextType = any, ParentType extends ResolversParentTypes['RetrieveOrderResponse'] = ResolversParentTypes['RetrieveOrderResponse']> = {
  id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  creationDateTime?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  paymentTimeLimit?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  expirationDateTime?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  price?: Resolver<ResolversTypes['price'], ParentType, ContextType>;
  connections?: Resolver<Array<ResolversTypes['connections']>, ParentType, ContextType>;
  passengers?: Resolver<Array<ResolversTypes['passengers']>, ParentType, ContextType>;
  services?: Resolver<Maybe<Array<Maybe<ResolversTypes['services']>>>, ParentType, ContextType>;
  seats?: Resolver<Maybe<Array<Maybe<ResolversTypes['seats']>>>, ParentType, ContextType>;
  remarks?: Resolver<Maybe<Array<Maybe<ResolversTypes['remarks']>>>, ParentType, ContextType>;
  pnrId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  eligibilities?: Resolver<Maybe<ResolversTypes['eligibility']>, ParentType, ContextType>;
  paymentInfo?: Resolver<Maybe<Array<Maybe<ResolversTypes['Payment']>>>, ParentType, ContextType>;
  dataList?: Resolver<ResolversTypes['dataListJson'], ParentType, ContextType>;
};

export type DataListResolvers<ContextType = any, ParentType extends ResolversParentTypes['dataList'] = ResolversParentTypes['dataList']> = {
  location?: Resolver<Maybe<ResolversTypes['LocationData']>, ParentType, ContextType>;
  flights?: Resolver<Maybe<ResolversTypes['FlightData']>, ParentType, ContextType>;
  currency?: Resolver<Maybe<ResolversTypes['currencydata']>, ParentType, ContextType>;
  bookingStatus?: Resolver<Maybe<ResolversTypes['bookingStatusData']>, ParentType, ContextType>;
  airline?: Resolver<Maybe<ResolversTypes['AirlineData']>, ParentType, ContextType>;
  country?: Resolver<Maybe<ResolversTypes['CountryData']>, ParentType, ContextType>;
  aircraft?: Resolver<Maybe<ResolversTypes['AircraftData']>, ParentType, ContextType>;
  tax?: Resolver<Maybe<ResolversTypes['TaxData']>, ParentType, ContextType>;
  meal?: Resolver<Maybe<ResolversTypes['MealData']>, ParentType, ContextType>;
};

export type ConnectionsResolvers<ContextType = any, ParentType extends ResolversParentTypes['connections'] = ResolversParentTypes['connections']> = {
  originLocationCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  destinationLocationCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  flights?: Resolver<Array<ResolversTypes['flights']>, ParentType, ContextType>;
  duration?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
};

export type FlightsResolvers<ContextType = any, ParentType extends ResolversParentTypes['flights'] = ResolversParentTypes['flights']> = {
  id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  cabin?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  bookingClass?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  statusCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  connectionTime?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  fareFamilyCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type PriceResolvers<ContextType = any, ParentType extends ResolversParentTypes['price'] = ResolversParentTypes['price']> = {
  unitPrices?: Resolver<Maybe<Array<Maybe<ResolversTypes['unitPrices']>>>, ParentType, ContextType>;
  totalPrices?: Resolver<Maybe<Array<Maybe<ResolversTypes['prices']>>>, ParentType, ContextType>;
};

export type UnitPricesResolvers<ContextType = any, ParentType extends ResolversParentTypes['unitPrices'] = ResolversParentTypes['unitPrices']> = {
  travelerIds?: Resolver<Array<ResolversTypes['String']>, ParentType, ContextType>;
  flightIds?: Resolver<Array<ResolversTypes['String']>, ParentType, ContextType>;
  prices?: Resolver<Maybe<Array<ResolversTypes['prices']>>, ParentType, ContextType>;
};

export type PricesResolvers<ContextType = any, ParentType extends ResolversParentTypes['prices'] = ResolversParentTypes['prices']> = {
  base?: Resolver<Maybe<ResolversTypes['base']>, ParentType, ContextType>;
  total?: Resolver<Maybe<ResolversTypes['total']>, ParentType, ContextType>;
  taxes?: Resolver<Maybe<Array<ResolversTypes['taxes']>>, ParentType, ContextType>;
  totalTaxes?: Resolver<Maybe<ResolversTypes['totalTaxes']>, ParentType, ContextType>;
  totalRefundableTaxes?: Resolver<Maybe<ResolversTypes['totalRefundableTaxes']>, ParentType, ContextType>;
  fees?: Resolver<Maybe<Array<ResolversTypes['fees']>>, ParentType, ContextType>;
  totalFees?: Resolver<Maybe<ResolversTypes['totalfees']>, ParentType, ContextType>;
};

export type BaseResolvers<ContextType = any, ParentType extends ResolversParentTypes['base'] = ResolversParentTypes['base']> = {
  value?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  currencyCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type TotalResolvers<ContextType = any, ParentType extends ResolversParentTypes['total'] = ResolversParentTypes['total']> = {
  value?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  currencyCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type TaxesResolvers<ContextType = any, ParentType extends ResolversParentTypes['taxes'] = ResolversParentTypes['taxes']> = {
  value?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  currencyCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  code?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type TotalTaxesResolvers<ContextType = any, ParentType extends ResolversParentTypes['totalTaxes'] = ResolversParentTypes['totalTaxes']> = {
  value?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  currencyCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type TotalRefundableTaxesResolvers<ContextType = any, ParentType extends ResolversParentTypes['totalRefundableTaxes'] = ResolversParentTypes['totalRefundableTaxes']> = {
  value?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  currencyCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type FeesResolvers<ContextType = any, ParentType extends ResolversParentTypes['fees'] = ResolversParentTypes['fees']> = {
  value?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  currencyCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  nature?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type TotalfeesResolvers<ContextType = any, ParentType extends ResolversParentTypes['totalfees'] = ResolversParentTypes['totalfees']> = {
  value?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  currencyCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type PassengersResolvers<ContextType = any, ParentType extends ResolversParentTypes['passengers'] = ResolversParentTypes['passengers']> = {
  id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  passengerTypeCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  identityDetails?: Resolver<ResolversTypes['identityDetails'], ParentType, ContextType>;
  contactDetails?: Resolver<Maybe<ResolversTypes['contactDetails']>, ParentType, ContextType>;
  emergencyContactDetails?: Resolver<Maybe<ResolversTypes['emergencyContactDetails']>, ParentType, ContextType>;
};

export type EmergencyContactDetailsResolvers<ContextType = any, ParentType extends ResolversParentTypes['emergencyContactDetails'] = ResolversParentTypes['emergencyContactDetails']> = {
  mobile?: Resolver<Maybe<Array<Maybe<ResolversTypes['mobile']>>>, ParentType, ContextType>;
  landline?: Resolver<Maybe<Array<Maybe<ResolversTypes['landline']>>>, ParentType, ContextType>;
};

export type IdentityDetailsResolvers<ContextType = any, ParentType extends ResolversParentTypes['identityDetails'] = ResolversParentTypes['identityDetails']> = {
  firstName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  lastName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  isPreferred?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  title?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  dateOfBirth?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  nameType?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  accompanyingTravelerId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type ContactDetailsResolvers<ContextType = any, ParentType extends ResolversParentTypes['contactDetails'] = ResolversParentTypes['contactDetails']> = {
  travelerIds?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  mobile?: Resolver<Maybe<Array<Maybe<ResolversTypes['mobile']>>>, ParentType, ContextType>;
  landline?: Resolver<Maybe<Array<Maybe<ResolversTypes['landline']>>>, ParentType, ContextType>;
  email?: Resolver<Maybe<Array<Maybe<ResolversTypes['email']>>>, ParentType, ContextType>;
  address?: Resolver<Maybe<Array<Maybe<ResolversTypes['address']>>>, ParentType, ContextType>;
};

export type EmailResolvers<ContextType = any, ParentType extends ResolversParentTypes['email'] = ResolversParentTypes['email']> = {
  emailAddress?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  purpose?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type MobileResolvers<ContextType = any, ParentType extends ResolversParentTypes['mobile'] = ResolversParentTypes['mobile']> = {
  countryCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  number?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  purpose?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type LandlineResolvers<ContextType = any, ParentType extends ResolversParentTypes['landline'] = ResolversParentTypes['landline']> = {
  countryCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  number?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  purpose?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type AddressResolvers<ContextType = any, ParentType extends ResolversParentTypes['address'] = ResolversParentTypes['address']> = {
  addresseeName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  lines?: Resolver<Array<ResolversTypes['String']>, ParentType, ContextType>;
  zipCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  countryCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cityName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  stateCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  postalBox?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  purpose?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type ServicesResolvers<ContextType = any, ParentType extends ResolversParentTypes['services'] = ResolversParentTypes['services']> = {
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  code?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  description?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  quantity?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  type?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  categoryType?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  flightIds?: Resolver<Array<ResolversTypes['String']>, ParentType, ContextType>;
  statusCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  parameters?: Resolver<Maybe<Array<ResolversTypes['parameters']>>, ParentType, ContextType>;
  travelerId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  isChargeable?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  price?: Resolver<Maybe<ResolversTypes['ServicePrice']>, ParentType, ContextType>;
};

export type ServicePriceResolvers<ContextType = any, ParentType extends ResolversParentTypes['ServicePrice'] = ResolversParentTypes['ServicePrice']> = {
  unitPrices?: Resolver<Maybe<Array<ResolversTypes['ServiceUnitPrice']>>, ParentType, ContextType>;
  totalPrices?: Resolver<Maybe<Array<ResolversTypes['ServicePriceDetail']>>, ParentType, ContextType>;
};

export type ServiceUnitPriceResolvers<ContextType = any, ParentType extends ResolversParentTypes['ServiceUnitPrice'] = ResolversParentTypes['ServiceUnitPrice']> = {
  travelerIds?: Resolver<Maybe<Array<ResolversTypes['String']>>, ParentType, ContextType>;
  flightIds?: Resolver<Maybe<Array<ResolversTypes['String']>>, ParentType, ContextType>;
  prices?: Resolver<Array<ResolversTypes['ServicePriceDetail']>, ParentType, ContextType>;
};

export type ServicePriceDetailResolvers<ContextType = any, ParentType extends ResolversParentTypes['ServicePriceDetail'] = ResolversParentTypes['ServicePriceDetail']> = {
  baseAmount?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  totalAmount?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  currencyCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  baseAmountDetails?: Resolver<Maybe<Array<ResolversTypes['ServiceSurcharge']>>, ParentType, ContextType>;
  taxes?: Resolver<Maybe<Array<ResolversTypes['ServiceTax']>>, ParentType, ContextType>;
  totalTaxes?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  surcharges?: Resolver<Maybe<Array<ResolversTypes['ServiceSurcharge']>>, ParentType, ContextType>;
  totalSurcharges?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  fees?: Resolver<Maybe<Array<ResolversTypes['ServiceFee']>>, ParentType, ContextType>;
  totalFees?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
};

export type ServiceTaxResolvers<ContextType = any, ParentType extends ResolversParentTypes['ServiceTax'] = ResolversParentTypes['ServiceTax']> = {
  value?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  currencyCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type ServiceSurchargeResolvers<ContextType = any, ParentType extends ResolversParentTypes['ServiceSurcharge'] = ResolversParentTypes['ServiceSurcharge']> = {
  value?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  currencyCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type ServiceFeeResolvers<ContextType = any, ParentType extends ResolversParentTypes['ServiceFee'] = ResolversParentTypes['ServiceFee']> = {
  value?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  currencyCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type ParametersResolvers<ContextType = any, ParentType extends ResolversParentTypes['parameters'] = ResolversParentTypes['parameters']> = {
  code?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  value?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type RemarksResolvers<ContextType = any, ParentType extends ResolversParentTypes['remarks'] = ResolversParentTypes['remarks']> = {
  type?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  text?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type EligibilityResolvers<ContextType = any, ParentType extends ResolversParentTypes['eligibility'] = ResolversParentTypes['eligibility']> = {
  acknowledge?: Resolver<Array<ResolversTypes['acknowledge']>, ParentType, ContextType>;
  cancel?: Resolver<ResolversTypes['cancel'], ParentType, ContextType>;
  cancelAndRefund?: Resolver<ResolversTypes['eligible'], ParentType, ContextType>;
  change?: Resolver<Array<ResolversTypes['change']>, ParentType, ContextType>;
};

export type PaymentResolvers<ContextType = any, ParentType extends ResolversParentTypes['Payment'] = ResolversParentTypes['Payment']> = {
  __resolveType: TypeResolveFn<'CardPayment' | 'CashPayment', ParentType, ContextType>;
};

export type CardPaymentResolvers<ContextType = any, ParentType extends ResolversParentTypes['CardPayment'] = ResolversParentTypes['CardPayment']> = {
  id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  paymentType?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  amount?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  currencyCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  authorization?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cardNumber?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  holderName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type CashPaymentResolvers<ContextType = any, ParentType extends ResolversParentTypes['CashPayment'] = ResolversParentTypes['CashPayment']> = {
  id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  paymentType?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  amount?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  currencyCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type LocationResolvers<ContextType = any, ParentType extends ResolversParentTypes['location'] = ResolversParentTypes['location']> = {
  locationDetail?: Resolver<Maybe<ResolversTypes['locationDetail']>, ParentType, ContextType>;
};

export type CountryResolvers<ContextType = any, ParentType extends ResolversParentTypes['country'] = ResolversParentTypes['country']> = {
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type LocationDetailResolvers<ContextType = any, ParentType extends ResolversParentTypes['locationDetail'] = ResolversParentTypes['locationDetail']> = {
  locationCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type AcknowledgeResolvers<ContextType = any, ParentType extends ResolversParentTypes['acknowledge'] = ResolversParentTypes['acknowledge']> = {
  airBoundId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  disruption?: Resolver<ResolversTypes['eligible'], ParentType, ContextType>;
  waitlistConfirmation?: Resolver<ResolversTypes['eligible'], ParentType, ContextType>;
  seats?: Resolver<ResolversTypes['eligible'], ParentType, ContextType>;
};

export type CancelResolvers<ContextType = any, ParentType extends ResolversParentTypes['cancel'] = ResolversParentTypes['cancel']> = {
  isEligible?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
};

export type ChangeResolvers<ContextType = any, ParentType extends ResolversParentTypes['change'] = ResolversParentTypes['change']> = {
  airBoundId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  flightIds?: Resolver<Array<ResolversTypes['String']>, ParentType, ContextType>;
  isEligible?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  nonEligibilityReasons?: Resolver<Maybe<Array<Maybe<ResolversTypes['nonEligibilityReasons']>>>, ParentType, ContextType>;
  nonEligibilityReason?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isPenaltyApplied?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  isRouteChangeAllowed?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  waiverCodes?: Resolver<Maybe<Array<Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
};

export type EligibleResolvers<ContextType = any, ParentType extends ResolversParentTypes['eligible'] = ResolversParentTypes['eligible']> = {
  isEligible?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  nonEligibilityReasons?: Resolver<Maybe<Array<Maybe<ResolversTypes['nonEligibilityReasons']>>>, ParentType, ContextType>;
};

export type NonEligibilityReasonsResolvers<ContextType = any, ParentType extends ResolversParentTypes['nonEligibilityReasons'] = ResolversParentTypes['nonEligibilityReasons']> = {
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type AircraftDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['AircraftData'] = ResolversParentTypes['AircraftData']> = {
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type TaxDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['TaxData'] = ResolversParentTypes['TaxData']> = {
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type MealDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['MealData'] = ResolversParentTypes['MealData']> = {
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type LocationDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['LocationData'] = ResolversParentTypes['LocationData']> = {
  type?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  airportName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cityName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cityCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  CountryCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  timeZone?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type FlightDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['FlightData'] = ResolversParentTypes['FlightData']> = {
  marketingAirlineCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  operatingAirlineCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  marketingFlightNumber?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  departure?: Resolver<Maybe<ResolversTypes['FlightLocation']>, ParentType, ContextType>;
  arrival?: Resolver<Maybe<ResolversTypes['FlightLocation']>, ParentType, ContextType>;
  aircraftCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  duration?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  isOpenSegment?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  isSecureFlight?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
};

export type CountryDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['CountryData'] = ResolversParentTypes['CountryData']> = {
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type AirlineDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['AirlineData'] = ResolversParentTypes['AirlineData']> = {
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type FlightLocationResolvers<ContextType = any, ParentType extends ResolversParentTypes['FlightLocation'] = ResolversParentTypes['FlightLocation']> = {
  locationCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  dateTime?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  terminal?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type CurrencydataResolvers<ContextType = any, ParentType extends ResolversParentTypes['currencydata'] = ResolversParentTypes['currencydata']> = {
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  decimalPlaces?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
};

export type BookingStatusDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['bookingStatusData'] = ResolversParentTypes['bookingStatusData']> = {
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type SeatsResolvers<ContextType = any, ParentType extends ResolversParentTypes['seats'] = ResolversParentTypes['seats']> = {
  id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  flightId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  seatSelections?: Resolver<Array<ResolversTypes['seatSelections']>, ParentType, ContextType>;
  statusCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  price?: Resolver<Maybe<ResolversTypes['ServicePrice']>, ParentType, ContextType>;
};

export type SeatSelectionsResolvers<ContextType = any, ParentType extends ResolversParentTypes['seatSelections'] = ResolversParentTypes['seatSelections']> = {
  seatNumber?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  travelerId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  isChargeable?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
};

export interface _FieldSetScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['_FieldSet'], any> {
  name: '_FieldSet';
}

export interface _AnyScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['_Any'], any> {
  name: '_Any';
}

export type _ServiceResolvers<ContextType = any, ParentType extends ResolversParentTypes['_Service'] = ResolversParentTypes['_Service']> = {
  sdl?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type Resolvers<ContextType = any> = {
  Query?: QueryResolvers<ContextType>;
  dataListJson?: GraphQLScalarType;
  Response?: ResponseResolvers<ContextType>;
  Error?: ErrorResolvers<ContextType>;
  RetrieveOrderResponse?: RetrieveOrderResponseResolvers<ContextType>;
  dataList?: DataListResolvers<ContextType>;
  connections?: ConnectionsResolvers<ContextType>;
  flights?: FlightsResolvers<ContextType>;
  price?: PriceResolvers<ContextType>;
  unitPrices?: UnitPricesResolvers<ContextType>;
  prices?: PricesResolvers<ContextType>;
  base?: BaseResolvers<ContextType>;
  total?: TotalResolvers<ContextType>;
  taxes?: TaxesResolvers<ContextType>;
  totalTaxes?: TotalTaxesResolvers<ContextType>;
  totalRefundableTaxes?: TotalRefundableTaxesResolvers<ContextType>;
  fees?: FeesResolvers<ContextType>;
  totalfees?: TotalfeesResolvers<ContextType>;
  passengers?: PassengersResolvers<ContextType>;
  emergencyContactDetails?: EmergencyContactDetailsResolvers<ContextType>;
  identityDetails?: IdentityDetailsResolvers<ContextType>;
  contactDetails?: ContactDetailsResolvers<ContextType>;
  email?: EmailResolvers<ContextType>;
  mobile?: MobileResolvers<ContextType>;
  landline?: LandlineResolvers<ContextType>;
  address?: AddressResolvers<ContextType>;
  services?: ServicesResolvers<ContextType>;
  ServicePrice?: ServicePriceResolvers<ContextType>;
  ServiceUnitPrice?: ServiceUnitPriceResolvers<ContextType>;
  ServicePriceDetail?: ServicePriceDetailResolvers<ContextType>;
  ServiceTax?: ServiceTaxResolvers<ContextType>;
  ServiceSurcharge?: ServiceSurchargeResolvers<ContextType>;
  ServiceFee?: ServiceFeeResolvers<ContextType>;
  parameters?: ParametersResolvers<ContextType>;
  remarks?: RemarksResolvers<ContextType>;
  eligibility?: EligibilityResolvers<ContextType>;
  Payment?: PaymentResolvers<ContextType>;
  CardPayment?: CardPaymentResolvers<ContextType>;
  CashPayment?: CashPaymentResolvers<ContextType>;
  location?: LocationResolvers<ContextType>;
  country?: CountryResolvers<ContextType>;
  locationDetail?: LocationDetailResolvers<ContextType>;
  acknowledge?: AcknowledgeResolvers<ContextType>;
  cancel?: CancelResolvers<ContextType>;
  change?: ChangeResolvers<ContextType>;
  eligible?: EligibleResolvers<ContextType>;
  nonEligibilityReasons?: NonEligibilityReasonsResolvers<ContextType>;
  AircraftData?: AircraftDataResolvers<ContextType>;
  TaxData?: TaxDataResolvers<ContextType>;
  MealData?: MealDataResolvers<ContextType>;
  LocationData?: LocationDataResolvers<ContextType>;
  FlightData?: FlightDataResolvers<ContextType>;
  CountryData?: CountryDataResolvers<ContextType>;
  AirlineData?: AirlineDataResolvers<ContextType>;
  FlightLocation?: FlightLocationResolvers<ContextType>;
  currencydata?: CurrencydataResolvers<ContextType>;
  bookingStatusData?: BookingStatusDataResolvers<ContextType>;
  seats?: SeatsResolvers<ContextType>;
  seatSelections?: SeatSelectionsResolvers<ContextType>;
  _FieldSet?: GraphQLScalarType;
  _Any?: GraphQLScalarType;
  _Service?: _ServiceResolvers<ContextType>;
};

export type DirectiveResolvers<ContextType = any> = {
  key?: KeyDirectiveResolver<any, any, ContextType>;
  requires?: RequiresDirectiveResolver<any, any, ContextType>;
  provides?: ProvidesDirectiveResolver<any, any, ContextType>;
  external?: ExternalDirectiveResolver<any, any, ContextType>;
  tag?: TagDirectiveResolver<any, any, ContextType>;
  extends?: ExtendsDirectiveResolver<any, any, ContextType>;
};
