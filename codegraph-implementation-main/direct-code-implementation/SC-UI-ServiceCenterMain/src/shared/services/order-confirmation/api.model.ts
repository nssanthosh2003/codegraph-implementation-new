import { GraphQLResolveInfo, GraphQLScalarType, GraphQLScalarTypeConfig } from 'graphql';
export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]?: Maybe<T[SubKey]> };
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]: Maybe<T[SubKey]> };
export type MakeEmpty<T extends { [key: string]: unknown }, K extends keyof T> = { [_ in K]?: never };
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
  dataListJson: { input: any; output: any; }
};

export type AircraftData = {
  __typename?: 'AircraftData';
  code?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
};

export type AirlineData = {
  __typename?: 'AirlineData';
  code?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
};

export type AmadeusResponse = {
  __typename?: 'AmadeusResponse';
  creationDateTime?: Maybe<Scalars['String']['output']>;
  expirationDateTime?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  isGroupBooking?: Maybe<Scalars['Boolean']['output']>;
  issuanceTimeLimit?: Maybe<Scalars['String']['output']>;
  lastModificationDateTime?: Maybe<Scalars['String']['output']>;
  nonAirContent?: Maybe<Scalars['Boolean']['output']>;
  paymentTimeLimit?: Maybe<Scalars['String']['output']>;
  tags?: Maybe<Scalars['String']['output']>;
};

export type CheckoutConfirmRequest = {
  checkoutID: Scalars['String']['input'];
};

export type CheckoutConfirmResponse = {
  __typename?: 'CheckoutConfirmResponse';
  air?: Maybe<Air>;
  creationDateTime?: Maybe<Scalars['String']['output']>;
  dataList?: Maybe<Scalars['dataListJson']['output']>;
  eligibilities?: Maybe<Eligibility>;
  expirationDateTime?: Maybe<Scalars['String']['output']>;
  id?: Maybe<Scalars['String']['output']>;
  passengers?: Maybe<Array<Maybe<Passengers>>>;
  paymentInfo?: Maybe<Array<Maybe<PaymentInfo>>>;
  paymentTimeLimit?: Maybe<Scalars['String']['output']>;
  pnrId?: Maybe<Scalars['String']['output']>;
  remarks?: Maybe<Array<Maybe<Remarks>>>;
  services?: Maybe<Array<Maybe<Services>>>;
};

export type CountryData = {
  __typename?: 'CountryData';
  code?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
};

export type Error = {
  __typename?: 'Error';
  code: Scalars['String']['output'];
  message: Scalars['String']['output'];
  severity: Scalars['String']['output'];
};

export type FlightData = {
  __typename?: 'FlightData';
  aircraftCode?: Maybe<Scalars['String']['output']>;
  arrival?: Maybe<FlightLocation>;
  departure?: Maybe<FlightLocation>;
  duration?: Maybe<Scalars['Int']['output']>;
  isOpenSegment?: Maybe<Scalars['Boolean']['output']>;
  isSecureFlight?: Maybe<Scalars['Boolean']['output']>;
  marketingAirlineCode?: Maybe<Scalars['String']['output']>;
  marketingFlightNumber?: Maybe<Scalars['String']['output']>;
  operatingAirlineCode?: Maybe<Scalars['String']['output']>;
};

export type FlightLocation = {
  __typename?: 'FlightLocation';
  dateTime?: Maybe<Scalars['String']['output']>;
  locationCode?: Maybe<Scalars['String']['output']>;
  terminal?: Maybe<Scalars['String']['output']>;
};

export type LocationData = {
  __typename?: 'LocationData';
  airportName?: Maybe<Scalars['String']['output']>;
  cityCode?: Maybe<Scalars['String']['output']>;
  cityName?: Maybe<Scalars['String']['output']>;
  countryCode?: Maybe<Scalars['String']['output']>;
  timeZone?: Maybe<Scalars['String']['output']>;
  type?: Maybe<Scalars['String']['output']>;
};

export type MealData = {
  __typename?: 'MealData';
  code?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
};

export type Mutation = {
  __typename?: 'Mutation';
  ConfirmCheckout?: Maybe<CheckoutConfirmResponse>;
};


export type MutationConfirmCheckoutArgs = {
  CheckoutConfirmRequest?: InputMaybe<CheckoutConfirmRequest>;
};

export type Query = {
  __typename?: 'Query';
  _empty?: Maybe<Scalars['String']['output']>;
};

export type Response = {
  __typename?: 'Response';
  response?: Maybe<CheckoutConfirmResponse>;
  warnings?: Maybe<Array<Maybe<Error>>>;
};

export type TaxData = {
  __typename?: 'TaxData';
  code?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
};

export type Acknowledge = {
  __typename?: 'acknowledge';
  airBoundId?: Maybe<Scalars['String']['output']>;
  disruption?: Maybe<Eligible>;
  seats?: Maybe<Eligible>;
  waitlistConfirmation?: Maybe<Eligible>;
};

export type Address = {
  __typename?: 'address';
  addressName?: Maybe<Scalars['String']['output']>;
  cityName?: Maybe<Scalars['String']['output']>;
  countryCode?: Maybe<Scalars['String']['output']>;
  lines: Array<Scalars['String']['output']>;
  postalBox?: Maybe<Scalars['String']['output']>;
  purpose?: Maybe<Scalars['String']['output']>;
  stateCode?: Maybe<Scalars['String']['output']>;
  zipCode?: Maybe<Scalars['String']['output']>;
};

export type Air = {
  __typename?: 'air';
  connections?: Maybe<Array<Maybe<Connections>>>;
  price?: Maybe<Price>;
};

export type Base = {
  __typename?: 'base';
  currencyCode?: Maybe<Scalars['String']['output']>;
  value?: Maybe<Scalars['Float']['output']>;
};

export type BookingStatusData = {
  __typename?: 'bookingStatusData';
  name?: Maybe<Scalars['String']['output']>;
};

export type Cancel = {
  __typename?: 'cancel';
  isEligible?: Maybe<Scalars['Boolean']['output']>;
};

export type Change = {
  __typename?: 'change';
  airBoundId?: Maybe<Scalars['String']['output']>;
  flightIds?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  isEligible?: Maybe<Scalars['Boolean']['output']>;
  isPenaltyApplied?: Maybe<Scalars['Boolean']['output']>;
  isRouteChangeAllowed?: Maybe<Scalars['Boolean']['output']>;
  nonEligibilityReason?: Maybe<Scalars['String']['output']>;
  nonEligibilityReasons?: Maybe<Array<Maybe<NonEligibilityReasons>>>;
  waiverCodes?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
};

export type Connections = {
  __typename?: 'connections';
  destinationLocationCode?: Maybe<Scalars['String']['output']>;
  duration?: Maybe<Scalars['Int']['output']>;
  flights?: Maybe<Array<Maybe<Flights>>>;
  originLocationCode?: Maybe<Scalars['String']['output']>;
};

export type ContactDetails = {
  __typename?: 'contactDetails';
  address?: Maybe<Array<Maybe<Address>>>;
  email?: Maybe<Array<Maybe<Email>>>;
  landline?: Maybe<Array<Maybe<Landline>>>;
  mobile?: Maybe<Array<Maybe<Mobile>>>;
  travelerIds?: Maybe<Scalars['String']['output']>;
};

export type Currencydata = {
  __typename?: 'currencydata';
  decimalPlaces?: Maybe<Scalars['Int']['output']>;
  name?: Maybe<Scalars['String']['output']>;
};

export type DataList = {
  __typename?: 'dataList';
  aircraft?: Maybe<AircraftData>;
  airline?: Maybe<AirlineData>;
  bookingStatus?: Maybe<BookingStatusData>;
  country?: Maybe<CountryData>;
  currency?: Maybe<Currencydata>;
  flights?: Maybe<FlightData>;
  location?: Maybe<LocationData>;
  meal?: Maybe<MealData>;
  tax?: Maybe<TaxData>;
};

export type Eligibility = {
  __typename?: 'eligibility';
  acknowledge?: Maybe<Array<Maybe<Acknowledge>>>;
  cancel?: Maybe<Cancel>;
  cancelAndRefund?: Maybe<Eligible>;
  change?: Maybe<Array<Maybe<Change>>>;
};

export type Eligible = {
  __typename?: 'eligible';
  isEligible?: Maybe<Scalars['Boolean']['output']>;
  nonEligibilityReasons?: Maybe<Array<Maybe<NonEligibilityReasons>>>;
};

export type Email = {
  __typename?: 'email';
  emailAddress: Scalars['String']['output'];
  purpose: Scalars['String']['output'];
};

export type EmergencyContactDetails = {
  __typename?: 'emergencyContactDetails';
  landline?: Maybe<Array<Maybe<Landline>>>;
  mobile?: Maybe<Array<Maybe<Mobile>>>;
};

export type Fees = {
  __typename?: 'fees';
  currencyCode?: Maybe<Scalars['String']['output']>;
  nature?: Maybe<Scalars['String']['output']>;
  value?: Maybe<Scalars['Float']['output']>;
};

export type Flights = {
  __typename?: 'flights';
  bookingClass?: Maybe<Scalars['String']['output']>;
  cabin?: Maybe<Scalars['String']['output']>;
  connectionTime?: Maybe<Scalars['Int']['output']>;
  fareFamilyCode?: Maybe<Scalars['String']['output']>;
  id?: Maybe<Scalars['String']['output']>;
  statusCode?: Maybe<Scalars['String']['output']>;
};

export type IdentityDetails = {
  __typename?: 'identityDetails';
  accompanyingTravelerId?: Maybe<Scalars['String']['output']>;
  dateOfBirth?: Maybe<Scalars['String']['output']>;
  firstName?: Maybe<Scalars['String']['output']>;
  isPreferred?: Maybe<Scalars['Boolean']['output']>;
  lastName?: Maybe<Scalars['String']['output']>;
  nameType?: Maybe<Scalars['String']['output']>;
  title?: Maybe<Scalars['String']['output']>;
};

export type Landline = {
  __typename?: 'landline';
  countryCode?: Maybe<Scalars['String']['output']>;
  countryPhoneExtension?: Maybe<Scalars['String']['output']>;
  number: Scalars['String']['output'];
  purpose: Scalars['String']['output'];
};

export type Mobile = {
  __typename?: 'mobile';
  countryCode?: Maybe<Scalars['String']['output']>;
  countryPhoneExtension?: Maybe<Scalars['String']['output']>;
  number: Scalars['String']['output'];
  purpose: Scalars['String']['output'];
};

export type NonEligibilityReasons = {
  __typename?: 'nonEligibilityReasons';
  code?: Maybe<Scalars['String']['output']>;
  title?: Maybe<Scalars['String']['output']>;
};

export type Parameters = {
  __typename?: 'parameters';
  code?: Maybe<Scalars['String']['output']>;
  value?: Maybe<Scalars['String']['output']>;
};

export type Passengers = {
  __typename?: 'passengers';
  contactDetails?: Maybe<ContactDetails>;
  emergencyContactDetails?: Maybe<EmergencyContactDetails>;
  id?: Maybe<Scalars['String']['output']>;
  identityDetails?: Maybe<IdentityDetails>;
  passengerTypeCode?: Maybe<Scalars['String']['output']>;
};

export type PaymentInfo = {
  __typename?: 'paymentInfo';
  amount?: Maybe<Scalars['Int']['output']>;
  cardNumber?: Maybe<Scalars['String']['output']>;
  currencyCode?: Maybe<Scalars['String']['output']>;
  holderName?: Maybe<Scalars['String']['output']>;
  id?: Maybe<Scalars['String']['output']>;
  paymentType?: Maybe<Scalars['String']['output']>;
  status?: Maybe<Scalars['String']['output']>;
};

export type Price = {
  __typename?: 'price';
  totalPrices?: Maybe<Array<Maybe<Prices>>>;
  unitPrices?: Maybe<Array<Maybe<UnitPrices>>>;
};

export type Prices = {
  __typename?: 'prices';
  base?: Maybe<Base>;
  fees?: Maybe<Array<Maybe<Fees>>>;
  taxes?: Maybe<Array<Maybe<Taxes>>>;
  total?: Maybe<Total>;
  totalFees?: Maybe<Totalfees>;
  totalRefundableTaxes?: Maybe<TotalRefundableTaxes>;
  totalTaxes?: Maybe<TotalTaxes>;
};

export type Remarks = {
  __typename?: 'remarks';
  text?: Maybe<Scalars['String']['output']>;
  type?: Maybe<Scalars['String']['output']>;
};

export type Services = {
  __typename?: 'services';
  code?: Maybe<Scalars['String']['output']>;
  flightIds?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  isChargeable?: Maybe<Scalars['Boolean']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  parameters?: Maybe<Array<Maybe<Parameters>>>;
  quantity?: Maybe<Scalars['Int']['output']>;
  statusCode?: Maybe<Scalars['String']['output']>;
  travelerId?: Maybe<Scalars['String']['output']>;
  type?: Maybe<Scalars['String']['output']>;
};

export type Taxes = {
  __typename?: 'taxes';
  code?: Maybe<Scalars['String']['output']>;
  currencyCode?: Maybe<Scalars['String']['output']>;
  value?: Maybe<Scalars['Float']['output']>;
};

export type Total = {
  __typename?: 'total';
  currencyCode?: Maybe<Scalars['String']['output']>;
  value?: Maybe<Scalars['Float']['output']>;
};

export type TotalRefundableTaxes = {
  __typename?: 'totalRefundableTaxes';
  currencyCode?: Maybe<Scalars['String']['output']>;
  value?: Maybe<Scalars['Float']['output']>;
};

export type TotalTaxes = {
  __typename?: 'totalTaxes';
  currencyCode?: Maybe<Scalars['String']['output']>;
  value?: Maybe<Scalars['Float']['output']>;
};

export type Totalfees = {
  __typename?: 'totalfees';
  currencyCode?: Maybe<Scalars['String']['output']>;
  value?: Maybe<Scalars['Float']['output']>;
};

export type UnitPrices = {
  __typename?: 'unitPrices';
  flightIds?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  prices?: Maybe<Array<Maybe<Prices>>>;
  travelerIds?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
};



export type ResolverTypeWrapper<T> = Promise<T> | T;


export type ResolverWithResolve<TResult, TParent, TContext, TArgs> = {
  resolve: ResolverFn<TResult, TParent, TContext, TArgs>;
};
export type Resolver<TResult, TParent = {}, TContext = {}, TArgs = {}> = ResolverFn<TResult, TParent, TContext, TArgs> | ResolverWithResolve<TResult, TParent, TContext, TArgs>;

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

export type SubscriptionResolver<TResult, TKey extends string, TParent = {}, TContext = {}, TArgs = {}> =
  | ((...args: any[]) => SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>)
  | SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>;

export type TypeResolveFn<TTypes, TParent = {}, TContext = {}> = (
  parent: TParent,
  context: TContext,
  info: GraphQLResolveInfo
) => Maybe<TTypes> | Promise<Maybe<TTypes>>;

export type IsTypeOfResolverFn<T = {}, TContext = {}> = (obj: T, context: TContext, info: GraphQLResolveInfo) => boolean | Promise<boolean>;

export type NextResolverFn<T> = () => Promise<T>;

export type DirectiveResolverFn<TResult = {}, TParent = {}, TContext = {}, TArgs = {}> = (
  next: NextResolverFn<TResult>,
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => TResult | Promise<TResult>;



/** Mapping between all available schema types and the resolvers types */
export type ResolversTypes = {
  AircraftData: ResolverTypeWrapper<AircraftData>;
  AirlineData: ResolverTypeWrapper<AirlineData>;
  AmadeusResponse: ResolverTypeWrapper<AmadeusResponse>;
  Boolean: ResolverTypeWrapper<Scalars['Boolean']['output']>;
  CheckoutConfirmRequest: CheckoutConfirmRequest;
  CheckoutConfirmResponse: ResolverTypeWrapper<CheckoutConfirmResponse>;
  CountryData: ResolverTypeWrapper<CountryData>;
  Error: ResolverTypeWrapper<Error>;
  FlightData: ResolverTypeWrapper<FlightData>;
  FlightLocation: ResolverTypeWrapper<FlightLocation>;
  Float: ResolverTypeWrapper<Scalars['Float']['output']>;
  ID: ResolverTypeWrapper<Scalars['ID']['output']>;
  Int: ResolverTypeWrapper<Scalars['Int']['output']>;
  LocationData: ResolverTypeWrapper<LocationData>;
  MealData: ResolverTypeWrapper<MealData>;
  Mutation: ResolverTypeWrapper<{}>;
  Query: ResolverTypeWrapper<{}>;
  Response: ResolverTypeWrapper<Response>;
  String: ResolverTypeWrapper<Scalars['String']['output']>;
  TaxData: ResolverTypeWrapper<TaxData>;
  acknowledge: ResolverTypeWrapper<Acknowledge>;
  address: ResolverTypeWrapper<Address>;
  air: ResolverTypeWrapper<Air>;
  base: ResolverTypeWrapper<Base>;
  bookingStatusData: ResolverTypeWrapper<BookingStatusData>;
  cancel: ResolverTypeWrapper<Cancel>;
  change: ResolverTypeWrapper<Change>;
  connections: ResolverTypeWrapper<Connections>;
  contactDetails: ResolverTypeWrapper<ContactDetails>;
  currencydata: ResolverTypeWrapper<Currencydata>;
  dataList: ResolverTypeWrapper<DataList>;
  dataListJson: ResolverTypeWrapper<Scalars['dataListJson']['output']>;
  eligibility: ResolverTypeWrapper<Eligibility>;
  eligible: ResolverTypeWrapper<Eligible>;
  email: ResolverTypeWrapper<Email>;
  emergencyContactDetails: ResolverTypeWrapper<EmergencyContactDetails>;
  fees: ResolverTypeWrapper<Fees>;
  flights: ResolverTypeWrapper<Flights>;
  identityDetails: ResolverTypeWrapper<IdentityDetails>;
  landline: ResolverTypeWrapper<Landline>;
  mobile: ResolverTypeWrapper<Mobile>;
  nonEligibilityReasons: ResolverTypeWrapper<NonEligibilityReasons>;
  parameters: ResolverTypeWrapper<Parameters>;
  passengers: ResolverTypeWrapper<Passengers>;
  paymentInfo: ResolverTypeWrapper<PaymentInfo>;
  price: ResolverTypeWrapper<Price>;
  prices: ResolverTypeWrapper<Prices>;
  remarks: ResolverTypeWrapper<Remarks>;
  services: ResolverTypeWrapper<Services>;
  taxes: ResolverTypeWrapper<Taxes>;
  total: ResolverTypeWrapper<Total>;
  totalRefundableTaxes: ResolverTypeWrapper<TotalRefundableTaxes>;
  totalTaxes: ResolverTypeWrapper<TotalTaxes>;
  totalfees: ResolverTypeWrapper<Totalfees>;
  unitPrices: ResolverTypeWrapper<UnitPrices>;
};

/** Mapping between all available schema types and the resolvers parents */
export type ResolversParentTypes = {
  AircraftData: AircraftData;
  AirlineData: AirlineData;
  AmadeusResponse: AmadeusResponse;
  Boolean: Scalars['Boolean']['output'];
  CheckoutConfirmRequest: CheckoutConfirmRequest;
  CheckoutConfirmResponse: CheckoutConfirmResponse;
  CountryData: CountryData;
  Error: Error;
  FlightData: FlightData;
  FlightLocation: FlightLocation;
  Float: Scalars['Float']['output'];
  ID: Scalars['ID']['output'];
  Int: Scalars['Int']['output'];
  LocationData: LocationData;
  MealData: MealData;
  Mutation: {};
  Query: {};
  Response: Response;
  String: Scalars['String']['output'];
  TaxData: TaxData;
  acknowledge: Acknowledge;
  address: Address;
  air: Air;
  base: Base;
  bookingStatusData: BookingStatusData;
  cancel: Cancel;
  change: Change;
  connections: Connections;
  contactDetails: ContactDetails;
  currencydata: Currencydata;
  dataList: DataList;
  dataListJson: Scalars['dataListJson']['output'];
  eligibility: Eligibility;
  eligible: Eligible;
  email: Email;
  emergencyContactDetails: EmergencyContactDetails;
  fees: Fees;
  flights: Flights;
  identityDetails: IdentityDetails;
  landline: Landline;
  mobile: Mobile;
  nonEligibilityReasons: NonEligibilityReasons;
  parameters: Parameters;
  passengers: Passengers;
  paymentInfo: PaymentInfo;
  price: Price;
  prices: Prices;
  remarks: Remarks;
  services: Services;
  taxes: Taxes;
  total: Total;
  totalRefundableTaxes: TotalRefundableTaxes;
  totalTaxes: TotalTaxes;
  totalfees: Totalfees;
  unitPrices: UnitPrices;
};

export type AircraftDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['AircraftData'] = ResolversParentTypes['AircraftData']> = {
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type AirlineDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['AirlineData'] = ResolversParentTypes['AirlineData']> = {
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type AmadeusResponseResolvers<ContextType = any, ParentType extends ResolversParentTypes['AmadeusResponse'] = ResolversParentTypes['AmadeusResponse']> = {
  creationDateTime?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  expirationDateTime?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  isGroupBooking?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  issuanceTimeLimit?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  lastModificationDateTime?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  nonAirContent?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  paymentTimeLimit?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  tags?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type CheckoutConfirmResponseResolvers<ContextType = any, ParentType extends ResolversParentTypes['CheckoutConfirmResponse'] = ResolversParentTypes['CheckoutConfirmResponse']> = {
  air?: Resolver<Maybe<ResolversTypes['air']>, ParentType, ContextType>;
  creationDateTime?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  dataList?: Resolver<Maybe<ResolversTypes['dataListJson']>, ParentType, ContextType>;
  eligibilities?: Resolver<Maybe<ResolversTypes['eligibility']>, ParentType, ContextType>;
  expirationDateTime?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  passengers?: Resolver<Maybe<Array<Maybe<ResolversTypes['passengers']>>>, ParentType, ContextType>;
  paymentInfo?: Resolver<Maybe<Array<Maybe<ResolversTypes['paymentInfo']>>>, ParentType, ContextType>;
  paymentTimeLimit?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  pnrId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  remarks?: Resolver<Maybe<Array<Maybe<ResolversTypes['remarks']>>>, ParentType, ContextType>;
  services?: Resolver<Maybe<Array<Maybe<ResolversTypes['services']>>>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type CountryDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['CountryData'] = ResolversParentTypes['CountryData']> = {
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type ErrorResolvers<ContextType = any, ParentType extends ResolversParentTypes['Error'] = ResolversParentTypes['Error']> = {
  code?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  message?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  severity?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type FlightDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['FlightData'] = ResolversParentTypes['FlightData']> = {
  aircraftCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  arrival?: Resolver<Maybe<ResolversTypes['FlightLocation']>, ParentType, ContextType>;
  departure?: Resolver<Maybe<ResolversTypes['FlightLocation']>, ParentType, ContextType>;
  duration?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  isOpenSegment?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  isSecureFlight?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  marketingAirlineCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  marketingFlightNumber?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  operatingAirlineCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type FlightLocationResolvers<ContextType = any, ParentType extends ResolversParentTypes['FlightLocation'] = ResolversParentTypes['FlightLocation']> = {
  dateTime?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  locationCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  terminal?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type LocationDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['LocationData'] = ResolversParentTypes['LocationData']> = {
  airportName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cityCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cityName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  countryCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  timeZone?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  type?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type MealDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['MealData'] = ResolversParentTypes['MealData']> = {
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type MutationResolvers<ContextType = any, ParentType extends ResolversParentTypes['Mutation'] = ResolversParentTypes['Mutation']> = {
  ConfirmCheckout?: Resolver<Maybe<ResolversTypes['CheckoutConfirmResponse']>, ParentType, ContextType, Partial<MutationConfirmCheckoutArgs>>;
};

export type QueryResolvers<ContextType = any, ParentType extends ResolversParentTypes['Query'] = ResolversParentTypes['Query']> = {
  _empty?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type ResponseResolvers<ContextType = any, ParentType extends ResolversParentTypes['Response'] = ResolversParentTypes['Response']> = {
  response?: Resolver<Maybe<ResolversTypes['CheckoutConfirmResponse']>, ParentType, ContextType>;
  warnings?: Resolver<Maybe<Array<Maybe<ResolversTypes['Error']>>>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type TaxDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['TaxData'] = ResolversParentTypes['TaxData']> = {
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type AcknowledgeResolvers<ContextType = any, ParentType extends ResolversParentTypes['acknowledge'] = ResolversParentTypes['acknowledge']> = {
  airBoundId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  disruption?: Resolver<Maybe<ResolversTypes['eligible']>, ParentType, ContextType>;
  seats?: Resolver<Maybe<ResolversTypes['eligible']>, ParentType, ContextType>;
  waitlistConfirmation?: Resolver<Maybe<ResolversTypes['eligible']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type AddressResolvers<ContextType = any, ParentType extends ResolversParentTypes['address'] = ResolversParentTypes['address']> = {
  addressName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cityName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  countryCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  lines?: Resolver<Array<ResolversTypes['String']>, ParentType, ContextType>;
  postalBox?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  purpose?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  stateCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  zipCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type AirResolvers<ContextType = any, ParentType extends ResolversParentTypes['air'] = ResolversParentTypes['air']> = {
  connections?: Resolver<Maybe<Array<Maybe<ResolversTypes['connections']>>>, ParentType, ContextType>;
  price?: Resolver<Maybe<ResolversTypes['price']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type BaseResolvers<ContextType = any, ParentType extends ResolversParentTypes['base'] = ResolversParentTypes['base']> = {
  currencyCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  value?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type BookingStatusDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['bookingStatusData'] = ResolversParentTypes['bookingStatusData']> = {
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type CancelResolvers<ContextType = any, ParentType extends ResolversParentTypes['cancel'] = ResolversParentTypes['cancel']> = {
  isEligible?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type ChangeResolvers<ContextType = any, ParentType extends ResolversParentTypes['change'] = ResolversParentTypes['change']> = {
  airBoundId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  flightIds?: Resolver<Maybe<Array<Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  isEligible?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  isPenaltyApplied?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  isRouteChangeAllowed?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  nonEligibilityReason?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  nonEligibilityReasons?: Resolver<Maybe<Array<Maybe<ResolversTypes['nonEligibilityReasons']>>>, ParentType, ContextType>;
  waiverCodes?: Resolver<Maybe<Array<Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type ConnectionsResolvers<ContextType = any, ParentType extends ResolversParentTypes['connections'] = ResolversParentTypes['connections']> = {
  destinationLocationCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  duration?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  flights?: Resolver<Maybe<Array<Maybe<ResolversTypes['flights']>>>, ParentType, ContextType>;
  originLocationCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type ContactDetailsResolvers<ContextType = any, ParentType extends ResolversParentTypes['contactDetails'] = ResolversParentTypes['contactDetails']> = {
  address?: Resolver<Maybe<Array<Maybe<ResolversTypes['address']>>>, ParentType, ContextType>;
  email?: Resolver<Maybe<Array<Maybe<ResolversTypes['email']>>>, ParentType, ContextType>;
  landline?: Resolver<Maybe<Array<Maybe<ResolversTypes['landline']>>>, ParentType, ContextType>;
  mobile?: Resolver<Maybe<Array<Maybe<ResolversTypes['mobile']>>>, ParentType, ContextType>;
  travelerIds?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type CurrencydataResolvers<ContextType = any, ParentType extends ResolversParentTypes['currencydata'] = ResolversParentTypes['currencydata']> = {
  decimalPlaces?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type DataListResolvers<ContextType = any, ParentType extends ResolversParentTypes['dataList'] = ResolversParentTypes['dataList']> = {
  aircraft?: Resolver<Maybe<ResolversTypes['AircraftData']>, ParentType, ContextType>;
  airline?: Resolver<Maybe<ResolversTypes['AirlineData']>, ParentType, ContextType>;
  bookingStatus?: Resolver<Maybe<ResolversTypes['bookingStatusData']>, ParentType, ContextType>;
  country?: Resolver<Maybe<ResolversTypes['CountryData']>, ParentType, ContextType>;
  currency?: Resolver<Maybe<ResolversTypes['currencydata']>, ParentType, ContextType>;
  flights?: Resolver<Maybe<ResolversTypes['FlightData']>, ParentType, ContextType>;
  location?: Resolver<Maybe<ResolversTypes['LocationData']>, ParentType, ContextType>;
  meal?: Resolver<Maybe<ResolversTypes['MealData']>, ParentType, ContextType>;
  tax?: Resolver<Maybe<ResolversTypes['TaxData']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export interface DataListJsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['dataListJson'], any> {
  name: 'dataListJson';
}

export type EligibilityResolvers<ContextType = any, ParentType extends ResolversParentTypes['eligibility'] = ResolversParentTypes['eligibility']> = {
  acknowledge?: Resolver<Maybe<Array<Maybe<ResolversTypes['acknowledge']>>>, ParentType, ContextType>;
  cancel?: Resolver<Maybe<ResolversTypes['cancel']>, ParentType, ContextType>;
  cancelAndRefund?: Resolver<Maybe<ResolversTypes['eligible']>, ParentType, ContextType>;
  change?: Resolver<Maybe<Array<Maybe<ResolversTypes['change']>>>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type EligibleResolvers<ContextType = any, ParentType extends ResolversParentTypes['eligible'] = ResolversParentTypes['eligible']> = {
  isEligible?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  nonEligibilityReasons?: Resolver<Maybe<Array<Maybe<ResolversTypes['nonEligibilityReasons']>>>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type EmailResolvers<ContextType = any, ParentType extends ResolversParentTypes['email'] = ResolversParentTypes['email']> = {
  emailAddress?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  purpose?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type EmergencyContactDetailsResolvers<ContextType = any, ParentType extends ResolversParentTypes['emergencyContactDetails'] = ResolversParentTypes['emergencyContactDetails']> = {
  landline?: Resolver<Maybe<Array<Maybe<ResolversTypes['landline']>>>, ParentType, ContextType>;
  mobile?: Resolver<Maybe<Array<Maybe<ResolversTypes['mobile']>>>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type FeesResolvers<ContextType = any, ParentType extends ResolversParentTypes['fees'] = ResolversParentTypes['fees']> = {
  currencyCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  nature?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  value?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type FlightsResolvers<ContextType = any, ParentType extends ResolversParentTypes['flights'] = ResolversParentTypes['flights']> = {
  bookingClass?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cabin?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  connectionTime?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  fareFamilyCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  statusCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type IdentityDetailsResolvers<ContextType = any, ParentType extends ResolversParentTypes['identityDetails'] = ResolversParentTypes['identityDetails']> = {
  accompanyingTravelerId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  dateOfBirth?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  firstName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isPreferred?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  lastName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  nameType?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type LandlineResolvers<ContextType = any, ParentType extends ResolversParentTypes['landline'] = ResolversParentTypes['landline']> = {
  countryCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  countryPhoneExtension?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  number?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  purpose?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type MobileResolvers<ContextType = any, ParentType extends ResolversParentTypes['mobile'] = ResolversParentTypes['mobile']> = {
  countryCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  countryPhoneExtension?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  number?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  purpose?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type NonEligibilityReasonsResolvers<ContextType = any, ParentType extends ResolversParentTypes['nonEligibilityReasons'] = ResolversParentTypes['nonEligibilityReasons']> = {
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type ParametersResolvers<ContextType = any, ParentType extends ResolversParentTypes['parameters'] = ResolversParentTypes['parameters']> = {
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  value?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type PassengersResolvers<ContextType = any, ParentType extends ResolversParentTypes['passengers'] = ResolversParentTypes['passengers']> = {
  contactDetails?: Resolver<Maybe<ResolversTypes['contactDetails']>, ParentType, ContextType>;
  emergencyContactDetails?: Resolver<Maybe<ResolversTypes['emergencyContactDetails']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  identityDetails?: Resolver<Maybe<ResolversTypes['identityDetails']>, ParentType, ContextType>;
  passengerTypeCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type PaymentInfoResolvers<ContextType = any, ParentType extends ResolversParentTypes['paymentInfo'] = ResolversParentTypes['paymentInfo']> = {
  amount?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  cardNumber?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  currencyCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  holderName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  paymentType?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  status?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type PriceResolvers<ContextType = any, ParentType extends ResolversParentTypes['price'] = ResolversParentTypes['price']> = {
  totalPrices?: Resolver<Maybe<Array<Maybe<ResolversTypes['prices']>>>, ParentType, ContextType>;
  unitPrices?: Resolver<Maybe<Array<Maybe<ResolversTypes['unitPrices']>>>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type PricesResolvers<ContextType = any, ParentType extends ResolversParentTypes['prices'] = ResolversParentTypes['prices']> = {
  base?: Resolver<Maybe<ResolversTypes['base']>, ParentType, ContextType>;
  fees?: Resolver<Maybe<Array<Maybe<ResolversTypes['fees']>>>, ParentType, ContextType>;
  taxes?: Resolver<Maybe<Array<Maybe<ResolversTypes['taxes']>>>, ParentType, ContextType>;
  total?: Resolver<Maybe<ResolversTypes['total']>, ParentType, ContextType>;
  totalFees?: Resolver<Maybe<ResolversTypes['totalfees']>, ParentType, ContextType>;
  totalRefundableTaxes?: Resolver<Maybe<ResolversTypes['totalRefundableTaxes']>, ParentType, ContextType>;
  totalTaxes?: Resolver<Maybe<ResolversTypes['totalTaxes']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type RemarksResolvers<ContextType = any, ParentType extends ResolversParentTypes['remarks'] = ResolversParentTypes['remarks']> = {
  text?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  type?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type ServicesResolvers<ContextType = any, ParentType extends ResolversParentTypes['services'] = ResolversParentTypes['services']> = {
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  flightIds?: Resolver<Maybe<Array<Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  isChargeable?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  parameters?: Resolver<Maybe<Array<Maybe<ResolversTypes['parameters']>>>, ParentType, ContextType>;
  quantity?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  statusCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  travelerId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  type?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type TaxesResolvers<ContextType = any, ParentType extends ResolversParentTypes['taxes'] = ResolversParentTypes['taxes']> = {
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  currencyCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  value?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type TotalResolvers<ContextType = any, ParentType extends ResolversParentTypes['total'] = ResolversParentTypes['total']> = {
  currencyCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  value?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type TotalRefundableTaxesResolvers<ContextType = any, ParentType extends ResolversParentTypes['totalRefundableTaxes'] = ResolversParentTypes['totalRefundableTaxes']> = {
  currencyCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  value?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type TotalTaxesResolvers<ContextType = any, ParentType extends ResolversParentTypes['totalTaxes'] = ResolversParentTypes['totalTaxes']> = {
  currencyCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  value?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type TotalfeesResolvers<ContextType = any, ParentType extends ResolversParentTypes['totalfees'] = ResolversParentTypes['totalfees']> = {
  currencyCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  value?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type UnitPricesResolvers<ContextType = any, ParentType extends ResolversParentTypes['unitPrices'] = ResolversParentTypes['unitPrices']> = {
  flightIds?: Resolver<Maybe<Array<Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  prices?: Resolver<Maybe<Array<Maybe<ResolversTypes['prices']>>>, ParentType, ContextType>;
  travelerIds?: Resolver<Maybe<Array<Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type Resolvers<ContextType = any> = {
  AircraftData?: AircraftDataResolvers<ContextType>;
  AirlineData?: AirlineDataResolvers<ContextType>;
  AmadeusResponse?: AmadeusResponseResolvers<ContextType>;
  CheckoutConfirmResponse?: CheckoutConfirmResponseResolvers<ContextType>;
  CountryData?: CountryDataResolvers<ContextType>;
  Error?: ErrorResolvers<ContextType>;
  FlightData?: FlightDataResolvers<ContextType>;
  FlightLocation?: FlightLocationResolvers<ContextType>;
  LocationData?: LocationDataResolvers<ContextType>;
  MealData?: MealDataResolvers<ContextType>;
  Mutation?: MutationResolvers<ContextType>;
  Query?: QueryResolvers<ContextType>;
  Response?: ResponseResolvers<ContextType>;
  TaxData?: TaxDataResolvers<ContextType>;
  acknowledge?: AcknowledgeResolvers<ContextType>;
  address?: AddressResolvers<ContextType>;
  air?: AirResolvers<ContextType>;
  base?: BaseResolvers<ContextType>;
  bookingStatusData?: BookingStatusDataResolvers<ContextType>;
  cancel?: CancelResolvers<ContextType>;
  change?: ChangeResolvers<ContextType>;
  connections?: ConnectionsResolvers<ContextType>;
  contactDetails?: ContactDetailsResolvers<ContextType>;
  currencydata?: CurrencydataResolvers<ContextType>;
  dataList?: DataListResolvers<ContextType>;
  dataListJson?: GraphQLScalarType;
  eligibility?: EligibilityResolvers<ContextType>;
  eligible?: EligibleResolvers<ContextType>;
  email?: EmailResolvers<ContextType>;
  emergencyContactDetails?: EmergencyContactDetailsResolvers<ContextType>;
  fees?: FeesResolvers<ContextType>;
  flights?: FlightsResolvers<ContextType>;
  identityDetails?: IdentityDetailsResolvers<ContextType>;
  landline?: LandlineResolvers<ContextType>;
  mobile?: MobileResolvers<ContextType>;
  nonEligibilityReasons?: NonEligibilityReasonsResolvers<ContextType>;
  parameters?: ParametersResolvers<ContextType>;
  passengers?: PassengersResolvers<ContextType>;
  paymentInfo?: PaymentInfoResolvers<ContextType>;
  price?: PriceResolvers<ContextType>;
  prices?: PricesResolvers<ContextType>;
  remarks?: RemarksResolvers<ContextType>;
  services?: ServicesResolvers<ContextType>;
  taxes?: TaxesResolvers<ContextType>;
  total?: TotalResolvers<ContextType>;
  totalRefundableTaxes?: TotalRefundableTaxesResolvers<ContextType>;
  totalTaxes?: TotalTaxesResolvers<ContextType>;
  totalfees?: TotalfeesResolvers<ContextType>;
  unitPrices?: UnitPricesResolvers<ContextType>;
};

