import { GraphQLResolveInfo, GraphQLScalarType, GraphQLScalarTypeConfig } from 'graphql';
export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]?: Maybe<T[SubKey]> };
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]: Maybe<T[SubKey]> };
export type MakeEmpty<T extends { [key: string]: unknown }, K extends keyof T> = { [_ in K]?: never };
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type RequireFields<T, K extends keyof T> = Omit<T, K> & { [P in K]-?: NonNullable<T[P]> };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
  AircraftDataJson: { input: Record<string, AircraftData>; output: Record<string, AircraftData>; }
  AirlineDataJson: { input: Record<string, AirlineData>; output: Record<string, AirlineData>; }
  BookingStatusJson: { input: Record<string, BookingStatusData>; output: Record<string, BookingStatusData>; }
  CountryDataJson: { input: Record<string, CountryData>; output: Record<string, CountryData>; }
  CurrencyDataJson: { input: Record<string, CurrencyData>; output: Record<string, CurrencyData>; }
  FlightDataJson: { input: Record<string, FlightData>; output: Record<string, FlightData>; }
  LocationDataJson: { input: Record<string, LocationData>; output: Record<string, LocationData>; }
  MealDataJson: { input: Record<string, MealData>; output: Record<string, MealData>; }
  TaxDataJson: { input: Record<string, TaxData>; output: Record<string, TaxData>; }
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

export type BookingStatusData = {
  __typename?: 'BookingStatusData';
  name?: Maybe<Scalars['String']['output']>;
};

export type CountryData = {
  __typename?: 'CountryData';
  code?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
};

export type CurrencyData = {
  __typename?: 'CurrencyData';
  decimalPlaces?: Maybe<Scalars['Int']['output']>;
  name?: Maybe<Scalars['String']['output']>;
};

export type DataList = {
  __typename?: 'DataList';
  aircraft?: Maybe<Scalars['AircraftDataJson']['output']>;
  airline?: Maybe<Scalars['AirlineDataJson']['output']>;
  bookingStatus?: Maybe<Scalars['BookingStatusJson']['output']>;
  country?: Maybe<Scalars['CountryDataJson']['output']>;
  currency?: Maybe<Scalars['CurrencyDataJson']['output']>;
  flights?: Maybe<Scalars['FlightDataJson']['output']>;
  location?: Maybe<Scalars['LocationDataJson']['output']>;
  meal?: Maybe<Scalars['MealDataJson']['output']>;
  tax?: Maybe<Scalars['TaxDataJson']['output']>;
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
  formattedDuration?: Maybe<Time>;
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
  CountryCode?: Maybe<Scalars['String']['output']>;
  airportName?: Maybe<Scalars['String']['output']>;
  cityCode?: Maybe<Scalars['String']['output']>;
  cityName?: Maybe<Scalars['String']['output']>;
  timeZone?: Maybe<Scalars['String']['output']>;
  type?: Maybe<Scalars['String']['output']>;
};

export type MealData = {
  __typename?: 'MealData';
  code?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
};

export type Query = {
  __typename?: 'Query';
  retrieveCart: Response;
};


export type QueryRetrieveCartArgs = {
  checkoutID: Scalars['String']['input'];
};

export type Response = {
  __typename?: 'Response';
  dataList: DataList;
  response?: Maybe<RetrieveCartResponse>;
  warnings?: Maybe<Array<Maybe<Error>>>;
};

export type RetrieveCartResponse = {
  __typename?: 'RetrieveCartResponse';
  air?: Maybe<Air>;
  checkoutID?: Maybe<Scalars['String']['output']>;
  farePerPassengers?: Maybe<Array<Maybe<FarePerPassenger>>>;
  passengers?: Maybe<Array<Maybe<Passenger>>>;
  productCombinations?: Maybe<Array<Maybe<ProductCombination>>>;
  seats?: Maybe<Array<Maybe<Seat>>>;
  services?: Maybe<Array<Maybe<Service>>>;
};

export type TaxData = {
  __typename?: 'TaxData';
  code?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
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

export type Bundle = {
  __typename?: 'bundle';
  associatedService?: Maybe<Array<Maybe<Service>>>;
  code: Scalars['String']['output'];
  flightIds: Array<Scalars['String']['output']>;
  isChargeable: Scalars['Boolean']['output'];
  name: Scalars['String']['output'];
  parameters: Array<Parameter>;
  price?: Maybe<Price>;
  quantity: Scalars['Int']['output'];
  statusCode: Scalars['String']['output'];
  travelerId: Scalars['String']['output'];
  type?: Maybe<Scalars['String']['output']>;
};

export type Connections = {
  __typename?: 'connections';
  destinationLocationCode?: Maybe<Scalars['String']['output']>;
  duration?: Maybe<Scalars['Int']['output']>;
  flights?: Maybe<Array<Maybe<Flights>>>;
  formattedDuration?: Maybe<Time>;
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

export type Discount = {
  __typename?: 'discount';
  discountCode?: Maybe<Scalars['String']['output']>;
  discountCodes?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  originalBase?: Maybe<Scalars['Float']['output']>;
  originalTotal?: Maybe<Scalars['Float']['output']>;
  originalTotalTaxes?: Maybe<Scalars['Float']['output']>;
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

export type FarePerPassenger = {
  __typename?: 'farePerPassenger';
  air?: Maybe<Air>;
  bundles?: Maybe<Array<Maybe<Bundle>>>;
  id?: Maybe<Scalars['String']['output']>;
  passengerType?: Maybe<Scalars['String']['output']>;
  price?: Maybe<Price>;
  productCombinations?: Maybe<Array<Maybe<ProductCombination>>>;
  seats?: Maybe<Array<Maybe<Seat>>>;
  services?: Maybe<Array<Maybe<Service>>>;
};

export type Fees = {
  __typename?: 'fees';
  code?: Maybe<Scalars['String']['output']>;
  nature?: Maybe<Scalars['String']['output']>;
  value?: Maybe<Scalars['Float']['output']>;
};

export type Flights = {
  __typename?: 'flights';
  bookingClass?: Maybe<Scalars['String']['output']>;
  cabin?: Maybe<Scalars['String']['output']>;
  connectionTime?: Maybe<Scalars['Int']['output']>;
  fareFamilyCode?: Maybe<Scalars['String']['output']>;
  formattedConnectionTime?: Maybe<Time>;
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

export type Parameter = {
  __typename?: 'parameter';
  code: Scalars['String']['output'];
  value: Scalars['String']['output'];
};

export type Passenger = {
  __typename?: 'passenger';
  contactDetails?: Maybe<ContactDetails>;
  emergencyContactDetails?: Maybe<EmergencyContactDetails>;
  id?: Maybe<Scalars['String']['output']>;
  identityDetails?: Maybe<IdentityDetails>;
  passengerTypeCode?: Maybe<Scalars['String']['output']>;
};

export type Price = {
  __typename?: 'price';
  totalPrices?: Maybe<Array<Maybe<Prices>>>;
  unitPrices?: Maybe<Array<Maybe<UnitPrices>>>;
};

export type Prices = {
  __typename?: 'prices';
  base?: Maybe<Scalars['Float']['output']>;
  currencyCode?: Maybe<Scalars['String']['output']>;
  discount?: Maybe<Discount>;
  fees?: Maybe<Array<Maybe<Fees>>>;
  surcharges?: Maybe<Array<Maybe<Surcharges>>>;
  taxes?: Maybe<Array<Maybe<Taxes>>>;
  total?: Maybe<Scalars['Float']['output']>;
  totalFees?: Maybe<Scalars['Float']['output']>;
  totalRefundableTaxes?: Maybe<Scalars['Float']['output']>;
  totalSurcharges?: Maybe<Scalars['Float']['output']>;
  totalTaxes?: Maybe<Scalars['Float']['output']>;
};

export type ProductCombination = {
  __typename?: 'productCombination';
  flightIds?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  id?: Maybe<Scalars['String']['output']>;
  price?: Maybe<Price>;
  products?: Maybe<Array<Maybe<ProductService>>>;
  rules?: Maybe<Array<Maybe<ProductCombinationRule>>>;
  tid?: Maybe<Scalars['String']['output']>;
  travelerId?: Maybe<Scalars['String']['output']>;
};

export type ProductCombinationRule = {
  __typename?: 'productCombinationRule';
  name?: Maybe<Scalars['String']['output']>;
  ruleType?: Maybe<Scalars['String']['output']>;
};

export type ProductDescription = {
  __typename?: 'productDescription';
  content?: Maybe<Scalars['String']['output']>;
  type?: Maybe<Scalars['String']['output']>;
};

export type ProductService = {
  __typename?: 'productService';
  code?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  productType?: Maybe<Scalars['String']['output']>;
};

export type Seat = {
  __typename?: 'seat';
  flightId?: Maybe<Scalars['String']['output']>;
  id: Scalars['String']['output'];
  price?: Maybe<Price>;
  seatSelections: Array<SeatSelection>;
  statusCode: Scalars['String']['output'];
};

export type SeatSelection = {
  __typename?: 'seatSelection';
  isChargeable: Scalars['Boolean']['output'];
  seatNumber: Scalars['String']['output'];
  travelerId: Scalars['String']['output'];
};

export type Service = {
  __typename?: 'service';
  code: Scalars['String']['output'];
  flightIds: Array<Scalars['String']['output']>;
  isChargeable: Scalars['Boolean']['output'];
  name: Scalars['String']['output'];
  parameters: Array<Parameter>;
  price?: Maybe<Price>;
  quantity: Scalars['Int']['output'];
  statusCode: Scalars['String']['output'];
  travelerId: Scalars['String']['output'];
  type?: Maybe<Scalars['String']['output']>;
};

export type Surcharges = {
  __typename?: 'surcharges';
  category?: Maybe<Scalars['String']['output']>;
  code?: Maybe<Scalars['String']['output']>;
  value?: Maybe<Scalars['Float']['output']>;
};

export type Taxes = {
  __typename?: 'taxes';
  category?: Maybe<Scalars['String']['output']>;
  code?: Maybe<Scalars['String']['output']>;
  value?: Maybe<Scalars['Float']['output']>;
};

export type Time = {
  __typename?: 'time';
  hours?: Maybe<Scalars['Int']['output']>;
  minutes?: Maybe<Scalars['Int']['output']>;
  seconds?: Maybe<Scalars['Int']['output']>;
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





/** Mapping between all available schema types and the resolvers types */
export type ResolversTypes = {
  AircraftData: ResolverTypeWrapper<AircraftData>;
  AircraftDataJson: ResolverTypeWrapper<Scalars['AircraftDataJson']['output']>;
  AirlineData: ResolverTypeWrapper<AirlineData>;
  AirlineDataJson: ResolverTypeWrapper<Scalars['AirlineDataJson']['output']>;
  BookingStatusData: ResolverTypeWrapper<BookingStatusData>;
  BookingStatusJson: ResolverTypeWrapper<Scalars['BookingStatusJson']['output']>;
  Boolean: ResolverTypeWrapper<Scalars['Boolean']['output']>;
  CountryData: ResolverTypeWrapper<CountryData>;
  CountryDataJson: ResolverTypeWrapper<Scalars['CountryDataJson']['output']>;
  CurrencyData: ResolverTypeWrapper<CurrencyData>;
  CurrencyDataJson: ResolverTypeWrapper<Scalars['CurrencyDataJson']['output']>;
  DataList: ResolverTypeWrapper<DataList>;
  Error: ResolverTypeWrapper<Error>;
  FlightData: ResolverTypeWrapper<FlightData>;
  FlightDataJson: ResolverTypeWrapper<Scalars['FlightDataJson']['output']>;
  FlightLocation: ResolverTypeWrapper<FlightLocation>;
  Float: ResolverTypeWrapper<Scalars['Float']['output']>;
  Int: ResolverTypeWrapper<Scalars['Int']['output']>;
  LocationData: ResolverTypeWrapper<LocationData>;
  LocationDataJson: ResolverTypeWrapper<Scalars['LocationDataJson']['output']>;
  MealData: ResolverTypeWrapper<MealData>;
  MealDataJson: ResolverTypeWrapper<Scalars['MealDataJson']['output']>;
  Query: ResolverTypeWrapper<Record<PropertyKey, never>>;
  Response: ResolverTypeWrapper<Response>;
  RetrieveCartResponse: ResolverTypeWrapper<RetrieveCartResponse>;
  String: ResolverTypeWrapper<Scalars['String']['output']>;
  TaxData: ResolverTypeWrapper<TaxData>;
  TaxDataJson: ResolverTypeWrapper<Scalars['TaxDataJson']['output']>;
  address: ResolverTypeWrapper<Address>;
  air: ResolverTypeWrapper<Air>;
  bundle: ResolverTypeWrapper<Bundle>;
  connections: ResolverTypeWrapper<Connections>;
  contactDetails: ResolverTypeWrapper<ContactDetails>;
  discount: ResolverTypeWrapper<Discount>;
  email: ResolverTypeWrapper<Email>;
  emergencyContactDetails: ResolverTypeWrapper<EmergencyContactDetails>;
  farePerPassenger: ResolverTypeWrapper<FarePerPassenger>;
  fees: ResolverTypeWrapper<Fees>;
  flights: ResolverTypeWrapper<Flights>;
  identityDetails: ResolverTypeWrapper<IdentityDetails>;
  landline: ResolverTypeWrapper<Landline>;
  mobile: ResolverTypeWrapper<Mobile>;
  parameter: ResolverTypeWrapper<Parameter>;
  passenger: ResolverTypeWrapper<Passenger>;
  price: ResolverTypeWrapper<Price>;
  prices: ResolverTypeWrapper<Prices>;
  productCombination: ResolverTypeWrapper<ProductCombination>;
  productCombinationRule: ResolverTypeWrapper<ProductCombinationRule>;
  productDescription: ResolverTypeWrapper<ProductDescription>;
  productService: ResolverTypeWrapper<ProductService>;
  seat: ResolverTypeWrapper<Seat>;
  seatSelection: ResolverTypeWrapper<SeatSelection>;
  service: ResolverTypeWrapper<Service>;
  surcharges: ResolverTypeWrapper<Surcharges>;
  taxes: ResolverTypeWrapper<Taxes>;
  time: ResolverTypeWrapper<Time>;
  unitPrices: ResolverTypeWrapper<UnitPrices>;
};

/** Mapping between all available schema types and the resolvers parents */
export type ResolversParentTypes = {
  AircraftData: AircraftData;
  AircraftDataJson: Scalars['AircraftDataJson']['output'];
  AirlineData: AirlineData;
  AirlineDataJson: Scalars['AirlineDataJson']['output'];
  BookingStatusData: BookingStatusData;
  BookingStatusJson: Scalars['BookingStatusJson']['output'];
  Boolean: Scalars['Boolean']['output'];
  CountryData: CountryData;
  CountryDataJson: Scalars['CountryDataJson']['output'];
  CurrencyData: CurrencyData;
  CurrencyDataJson: Scalars['CurrencyDataJson']['output'];
  DataList: DataList;
  Error: Error;
  FlightData: FlightData;
  FlightDataJson: Scalars['FlightDataJson']['output'];
  FlightLocation: FlightLocation;
  Float: Scalars['Float']['output'];
  Int: Scalars['Int']['output'];
  LocationData: LocationData;
  LocationDataJson: Scalars['LocationDataJson']['output'];
  MealData: MealData;
  MealDataJson: Scalars['MealDataJson']['output'];
  Query: Record<PropertyKey, never>;
  Response: Response;
  RetrieveCartResponse: RetrieveCartResponse;
  String: Scalars['String']['output'];
  TaxData: TaxData;
  TaxDataJson: Scalars['TaxDataJson']['output'];
  address: Address;
  air: Air;
  bundle: Bundle;
  connections: Connections;
  contactDetails: ContactDetails;
  discount: Discount;
  email: Email;
  emergencyContactDetails: EmergencyContactDetails;
  farePerPassenger: FarePerPassenger;
  fees: Fees;
  flights: Flights;
  identityDetails: IdentityDetails;
  landline: Landline;
  mobile: Mobile;
  parameter: Parameter;
  passenger: Passenger;
  price: Price;
  prices: Prices;
  productCombination: ProductCombination;
  productCombinationRule: ProductCombinationRule;
  productDescription: ProductDescription;
  productService: ProductService;
  seat: Seat;
  seatSelection: SeatSelection;
  service: Service;
  surcharges: Surcharges;
  taxes: Taxes;
  time: Time;
  unitPrices: UnitPrices;
};

export type AircraftDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['AircraftData'] = ResolversParentTypes['AircraftData']> = {
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export interface AircraftDataJsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['AircraftDataJson'], any> {
  name: 'AircraftDataJson';
}

export type AirlineDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['AirlineData'] = ResolversParentTypes['AirlineData']> = {
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export interface AirlineDataJsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['AirlineDataJson'], any> {
  name: 'AirlineDataJson';
}

export type BookingStatusDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['BookingStatusData'] = ResolversParentTypes['BookingStatusData']> = {
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export interface BookingStatusJsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['BookingStatusJson'], any> {
  name: 'BookingStatusJson';
}

export type CountryDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['CountryData'] = ResolversParentTypes['CountryData']> = {
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export interface CountryDataJsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['CountryDataJson'], any> {
  name: 'CountryDataJson';
}

export type CurrencyDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['CurrencyData'] = ResolversParentTypes['CurrencyData']> = {
  decimalPlaces?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export interface CurrencyDataJsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['CurrencyDataJson'], any> {
  name: 'CurrencyDataJson';
}

export type DataListResolvers<ContextType = any, ParentType extends ResolversParentTypes['DataList'] = ResolversParentTypes['DataList']> = {
  aircraft?: Resolver<Maybe<ResolversTypes['AircraftDataJson']>, ParentType, ContextType>;
  airline?: Resolver<Maybe<ResolversTypes['AirlineDataJson']>, ParentType, ContextType>;
  bookingStatus?: Resolver<Maybe<ResolversTypes['BookingStatusJson']>, ParentType, ContextType>;
  country?: Resolver<Maybe<ResolversTypes['CountryDataJson']>, ParentType, ContextType>;
  currency?: Resolver<Maybe<ResolversTypes['CurrencyDataJson']>, ParentType, ContextType>;
  flights?: Resolver<Maybe<ResolversTypes['FlightDataJson']>, ParentType, ContextType>;
  location?: Resolver<Maybe<ResolversTypes['LocationDataJson']>, ParentType, ContextType>;
  meal?: Resolver<Maybe<ResolversTypes['MealDataJson']>, ParentType, ContextType>;
  tax?: Resolver<Maybe<ResolversTypes['TaxDataJson']>, ParentType, ContextType>;
};

export type ErrorResolvers<ContextType = any, ParentType extends ResolversParentTypes['Error'] = ResolversParentTypes['Error']> = {
  code?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  message?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  severity?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type FlightDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['FlightData'] = ResolversParentTypes['FlightData']> = {
  aircraftCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  arrival?: Resolver<Maybe<ResolversTypes['FlightLocation']>, ParentType, ContextType>;
  departure?: Resolver<Maybe<ResolversTypes['FlightLocation']>, ParentType, ContextType>;
  duration?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  formattedDuration?: Resolver<Maybe<ResolversTypes['time']>, ParentType, ContextType>;
  isOpenSegment?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  isSecureFlight?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  marketingAirlineCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  marketingFlightNumber?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  operatingAirlineCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export interface FlightDataJsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['FlightDataJson'], any> {
  name: 'FlightDataJson';
}

export type FlightLocationResolvers<ContextType = any, ParentType extends ResolversParentTypes['FlightLocation'] = ResolversParentTypes['FlightLocation']> = {
  dateTime?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  locationCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  terminal?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type LocationDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['LocationData'] = ResolversParentTypes['LocationData']> = {
  CountryCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  airportName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cityCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cityName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  timeZone?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  type?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export interface LocationDataJsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['LocationDataJson'], any> {
  name: 'LocationDataJson';
}

export type MealDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['MealData'] = ResolversParentTypes['MealData']> = {
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export interface MealDataJsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['MealDataJson'], any> {
  name: 'MealDataJson';
}

export type QueryResolvers<ContextType = any, ParentType extends ResolversParentTypes['Query'] = ResolversParentTypes['Query']> = {
  retrieveCart?: Resolver<ResolversTypes['Response'], ParentType, ContextType, RequireFields<QueryRetrieveCartArgs, 'checkoutID'>>;
};

export type ResponseResolvers<ContextType = any, ParentType extends ResolversParentTypes['Response'] = ResolversParentTypes['Response']> = {
  dataList?: Resolver<ResolversTypes['DataList'], ParentType, ContextType>;
  response?: Resolver<Maybe<ResolversTypes['RetrieveCartResponse']>, ParentType, ContextType>;
  warnings?: Resolver<Maybe<Array<Maybe<ResolversTypes['Error']>>>, ParentType, ContextType>;
};

export type RetrieveCartResponseResolvers<ContextType = any, ParentType extends ResolversParentTypes['RetrieveCartResponse'] = ResolversParentTypes['RetrieveCartResponse']> = {
  air?: Resolver<Maybe<ResolversTypes['air']>, ParentType, ContextType>;
  checkoutID?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  farePerPassengers?: Resolver<Maybe<Array<Maybe<ResolversTypes['farePerPassenger']>>>, ParentType, ContextType>;
  passengers?: Resolver<Maybe<Array<Maybe<ResolversTypes['passenger']>>>, ParentType, ContextType>;
  productCombinations?: Resolver<Maybe<Array<Maybe<ResolversTypes['productCombination']>>>, ParentType, ContextType>;
  seats?: Resolver<Maybe<Array<Maybe<ResolversTypes['seat']>>>, ParentType, ContextType>;
  services?: Resolver<Maybe<Array<Maybe<ResolversTypes['service']>>>, ParentType, ContextType>;
};

export type TaxDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['TaxData'] = ResolversParentTypes['TaxData']> = {
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export interface TaxDataJsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['TaxDataJson'], any> {
  name: 'TaxDataJson';
}

export type AddressResolvers<ContextType = any, ParentType extends ResolversParentTypes['address'] = ResolversParentTypes['address']> = {
  addressName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cityName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  countryCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  lines?: Resolver<Array<ResolversTypes['String']>, ParentType, ContextType>;
  postalBox?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  purpose?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  stateCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  zipCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type AirResolvers<ContextType = any, ParentType extends ResolversParentTypes['air'] = ResolversParentTypes['air']> = {
  connections?: Resolver<Maybe<Array<Maybe<ResolversTypes['connections']>>>, ParentType, ContextType>;
  price?: Resolver<Maybe<ResolversTypes['price']>, ParentType, ContextType>;
};

export type BundleResolvers<ContextType = any, ParentType extends ResolversParentTypes['bundle'] = ResolversParentTypes['bundle']> = {
  associatedService?: Resolver<Maybe<Array<Maybe<ResolversTypes['service']>>>, ParentType, ContextType>;
  code?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  flightIds?: Resolver<Array<ResolversTypes['String']>, ParentType, ContextType>;
  isChargeable?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  parameters?: Resolver<Array<ResolversTypes['parameter']>, ParentType, ContextType>;
  price?: Resolver<Maybe<ResolversTypes['price']>, ParentType, ContextType>;
  quantity?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  statusCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  travelerId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  type?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type ConnectionsResolvers<ContextType = any, ParentType extends ResolversParentTypes['connections'] = ResolversParentTypes['connections']> = {
  destinationLocationCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  duration?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  flights?: Resolver<Maybe<Array<Maybe<ResolversTypes['flights']>>>, ParentType, ContextType>;
  formattedDuration?: Resolver<Maybe<ResolversTypes['time']>, ParentType, ContextType>;
  originLocationCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type ContactDetailsResolvers<ContextType = any, ParentType extends ResolversParentTypes['contactDetails'] = ResolversParentTypes['contactDetails']> = {
  address?: Resolver<Maybe<Array<Maybe<ResolversTypes['address']>>>, ParentType, ContextType>;
  email?: Resolver<Maybe<Array<Maybe<ResolversTypes['email']>>>, ParentType, ContextType>;
  landline?: Resolver<Maybe<Array<Maybe<ResolversTypes['landline']>>>, ParentType, ContextType>;
  mobile?: Resolver<Maybe<Array<Maybe<ResolversTypes['mobile']>>>, ParentType, ContextType>;
  travelerIds?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type DiscountResolvers<ContextType = any, ParentType extends ResolversParentTypes['discount'] = ResolversParentTypes['discount']> = {
  discountCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  discountCodes?: Resolver<Maybe<Array<Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  originalBase?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  originalTotal?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  originalTotalTaxes?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
};

export type EmailResolvers<ContextType = any, ParentType extends ResolversParentTypes['email'] = ResolversParentTypes['email']> = {
  emailAddress?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  purpose?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type EmergencyContactDetailsResolvers<ContextType = any, ParentType extends ResolversParentTypes['emergencyContactDetails'] = ResolversParentTypes['emergencyContactDetails']> = {
  landline?: Resolver<Maybe<Array<Maybe<ResolversTypes['landline']>>>, ParentType, ContextType>;
  mobile?: Resolver<Maybe<Array<Maybe<ResolversTypes['mobile']>>>, ParentType, ContextType>;
};

export type FarePerPassengerResolvers<ContextType = any, ParentType extends ResolversParentTypes['farePerPassenger'] = ResolversParentTypes['farePerPassenger']> = {
  air?: Resolver<Maybe<ResolversTypes['air']>, ParentType, ContextType>;
  bundles?: Resolver<Maybe<Array<Maybe<ResolversTypes['bundle']>>>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  passengerType?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  price?: Resolver<Maybe<ResolversTypes['price']>, ParentType, ContextType>;
  productCombinations?: Resolver<Maybe<Array<Maybe<ResolversTypes['productCombination']>>>, ParentType, ContextType>;
  seats?: Resolver<Maybe<Array<Maybe<ResolversTypes['seat']>>>, ParentType, ContextType>;
  services?: Resolver<Maybe<Array<Maybe<ResolversTypes['service']>>>, ParentType, ContextType>;
};

export type FeesResolvers<ContextType = any, ParentType extends ResolversParentTypes['fees'] = ResolversParentTypes['fees']> = {
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  nature?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  value?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
};

export type FlightsResolvers<ContextType = any, ParentType extends ResolversParentTypes['flights'] = ResolversParentTypes['flights']> = {
  bookingClass?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cabin?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  connectionTime?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  fareFamilyCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  formattedConnectionTime?: Resolver<Maybe<ResolversTypes['time']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  statusCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type IdentityDetailsResolvers<ContextType = any, ParentType extends ResolversParentTypes['identityDetails'] = ResolversParentTypes['identityDetails']> = {
  accompanyingTravelerId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  dateOfBirth?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  firstName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isPreferred?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  lastName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  nameType?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type LandlineResolvers<ContextType = any, ParentType extends ResolversParentTypes['landline'] = ResolversParentTypes['landline']> = {
  countryCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  countryPhoneExtension?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  number?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  purpose?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type MobileResolvers<ContextType = any, ParentType extends ResolversParentTypes['mobile'] = ResolversParentTypes['mobile']> = {
  countryCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  countryPhoneExtension?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  number?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  purpose?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type ParameterResolvers<ContextType = any, ParentType extends ResolversParentTypes['parameter'] = ResolversParentTypes['parameter']> = {
  code?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  value?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type PassengerResolvers<ContextType = any, ParentType extends ResolversParentTypes['passenger'] = ResolversParentTypes['passenger']> = {
  contactDetails?: Resolver<Maybe<ResolversTypes['contactDetails']>, ParentType, ContextType>;
  emergencyContactDetails?: Resolver<Maybe<ResolversTypes['emergencyContactDetails']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  identityDetails?: Resolver<Maybe<ResolversTypes['identityDetails']>, ParentType, ContextType>;
  passengerTypeCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type PriceResolvers<ContextType = any, ParentType extends ResolversParentTypes['price'] = ResolversParentTypes['price']> = {
  totalPrices?: Resolver<Maybe<Array<Maybe<ResolversTypes['prices']>>>, ParentType, ContextType>;
  unitPrices?: Resolver<Maybe<Array<Maybe<ResolversTypes['unitPrices']>>>, ParentType, ContextType>;
};

export type PricesResolvers<ContextType = any, ParentType extends ResolversParentTypes['prices'] = ResolversParentTypes['prices']> = {
  base?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  currencyCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  discount?: Resolver<Maybe<ResolversTypes['discount']>, ParentType, ContextType>;
  fees?: Resolver<Maybe<Array<Maybe<ResolversTypes['fees']>>>, ParentType, ContextType>;
  surcharges?: Resolver<Maybe<Array<Maybe<ResolversTypes['surcharges']>>>, ParentType, ContextType>;
  taxes?: Resolver<Maybe<Array<Maybe<ResolversTypes['taxes']>>>, ParentType, ContextType>;
  total?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  totalFees?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  totalRefundableTaxes?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  totalSurcharges?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  totalTaxes?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
};

export type ProductCombinationResolvers<ContextType = any, ParentType extends ResolversParentTypes['productCombination'] = ResolversParentTypes['productCombination']> = {
  flightIds?: Resolver<Maybe<Array<Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  price?: Resolver<Maybe<ResolversTypes['price']>, ParentType, ContextType>;
  products?: Resolver<Maybe<Array<Maybe<ResolversTypes['productService']>>>, ParentType, ContextType>;
  rules?: Resolver<Maybe<Array<Maybe<ResolversTypes['productCombinationRule']>>>, ParentType, ContextType>;
  tid?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  travelerId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type ProductCombinationRuleResolvers<ContextType = any, ParentType extends ResolversParentTypes['productCombinationRule'] = ResolversParentTypes['productCombinationRule']> = {
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ruleType?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type ProductDescriptionResolvers<ContextType = any, ParentType extends ResolversParentTypes['productDescription'] = ResolversParentTypes['productDescription']> = {
  content?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  type?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type ProductServiceResolvers<ContextType = any, ParentType extends ResolversParentTypes['productService'] = ResolversParentTypes['productService']> = {
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  productType?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type SeatResolvers<ContextType = any, ParentType extends ResolversParentTypes['seat'] = ResolversParentTypes['seat']> = {
  flightId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  price?: Resolver<Maybe<ResolversTypes['price']>, ParentType, ContextType>;
  seatSelections?: Resolver<Array<ResolversTypes['seatSelection']>, ParentType, ContextType>;
  statusCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type SeatSelectionResolvers<ContextType = any, ParentType extends ResolversParentTypes['seatSelection'] = ResolversParentTypes['seatSelection']> = {
  isChargeable?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  seatNumber?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  travelerId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type ServiceResolvers<ContextType = any, ParentType extends ResolversParentTypes['service'] = ResolversParentTypes['service']> = {
  code?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  flightIds?: Resolver<Array<ResolversTypes['String']>, ParentType, ContextType>;
  isChargeable?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  parameters?: Resolver<Array<ResolversTypes['parameter']>, ParentType, ContextType>;
  price?: Resolver<Maybe<ResolversTypes['price']>, ParentType, ContextType>;
  quantity?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  statusCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  travelerId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  type?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type SurchargesResolvers<ContextType = any, ParentType extends ResolversParentTypes['surcharges'] = ResolversParentTypes['surcharges']> = {
  category?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  value?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
};

export type TaxesResolvers<ContextType = any, ParentType extends ResolversParentTypes['taxes'] = ResolversParentTypes['taxes']> = {
  category?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  value?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
};

export type TimeResolvers<ContextType = any, ParentType extends ResolversParentTypes['time'] = ResolversParentTypes['time']> = {
  hours?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  minutes?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  seconds?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
};

export type UnitPricesResolvers<ContextType = any, ParentType extends ResolversParentTypes['unitPrices'] = ResolversParentTypes['unitPrices']> = {
  flightIds?: Resolver<Maybe<Array<Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  prices?: Resolver<Maybe<Array<Maybe<ResolversTypes['prices']>>>, ParentType, ContextType>;
  travelerIds?: Resolver<Maybe<Array<Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
};

export type Resolvers<ContextType = any> = {
  AircraftData?: AircraftDataResolvers<ContextType>;
  AircraftDataJson?: GraphQLScalarType;
  AirlineData?: AirlineDataResolvers<ContextType>;
  AirlineDataJson?: GraphQLScalarType;
  BookingStatusData?: BookingStatusDataResolvers<ContextType>;
  BookingStatusJson?: GraphQLScalarType;
  CountryData?: CountryDataResolvers<ContextType>;
  CountryDataJson?: GraphQLScalarType;
  CurrencyData?: CurrencyDataResolvers<ContextType>;
  CurrencyDataJson?: GraphQLScalarType;
  DataList?: DataListResolvers<ContextType>;
  Error?: ErrorResolvers<ContextType>;
  FlightData?: FlightDataResolvers<ContextType>;
  FlightDataJson?: GraphQLScalarType;
  FlightLocation?: FlightLocationResolvers<ContextType>;
  LocationData?: LocationDataResolvers<ContextType>;
  LocationDataJson?: GraphQLScalarType;
  MealData?: MealDataResolvers<ContextType>;
  MealDataJson?: GraphQLScalarType;
  Query?: QueryResolvers<ContextType>;
  Response?: ResponseResolvers<ContextType>;
  RetrieveCartResponse?: RetrieveCartResponseResolvers<ContextType>;
  TaxData?: TaxDataResolvers<ContextType>;
  TaxDataJson?: GraphQLScalarType;
  address?: AddressResolvers<ContextType>;
  air?: AirResolvers<ContextType>;
  bundle?: BundleResolvers<ContextType>;
  connections?: ConnectionsResolvers<ContextType>;
  contactDetails?: ContactDetailsResolvers<ContextType>;
  discount?: DiscountResolvers<ContextType>;
  email?: EmailResolvers<ContextType>;
  emergencyContactDetails?: EmergencyContactDetailsResolvers<ContextType>;
  farePerPassenger?: FarePerPassengerResolvers<ContextType>;
  fees?: FeesResolvers<ContextType>;
  flights?: FlightsResolvers<ContextType>;
  identityDetails?: IdentityDetailsResolvers<ContextType>;
  landline?: LandlineResolvers<ContextType>;
  mobile?: MobileResolvers<ContextType>;
  parameter?: ParameterResolvers<ContextType>;
  passenger?: PassengerResolvers<ContextType>;
  price?: PriceResolvers<ContextType>;
  prices?: PricesResolvers<ContextType>;
  productCombination?: ProductCombinationResolvers<ContextType>;
  productCombinationRule?: ProductCombinationRuleResolvers<ContextType>;
  productDescription?: ProductDescriptionResolvers<ContextType>;
  productService?: ProductServiceResolvers<ContextType>;
  seat?: SeatResolvers<ContextType>;
  seatSelection?: SeatSelectionResolvers<ContextType>;
  service?: ServiceResolvers<ContextType>;
  surcharges?: SurchargesResolvers<ContextType>;
  taxes?: TaxesResolvers<ContextType>;
  time?: TimeResolvers<ContextType>;
  unitPrices?: UnitPricesResolvers<ContextType>;
};