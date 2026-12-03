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
  DataListsJson: { input: any; output: any; }
  FlightJson: { input: any; output: any; }
  JSON: { input: any; output: any; }
  SKUDefinitionJson: { input: any; output: any; }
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

export type BaggageCharacteristics = {
  __typename?: 'BaggageCharacteristics';
  description: Scalars['String']['output'];
  policyDetails: Array<PolicyDetails>;
};

export type Beverage = {
  __typename?: 'Beverage';
  beverageType?: Maybe<Scalars['String']['output']>;
  isChargeable?: Maybe<Scalars['Boolean']['output']>;
};

export type ConnectionData = {
  __typename?: 'ConnectionData';
  arrivalLocationCode: Scalars['String']['output'];
  departureLocationCode: Scalars['String']['output'];
  flightProducts: Array<FlightProductData>;
};

export type CountryData = {
  __typename?: 'CountryData';
  code?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
};

export type DataLists = {
  __typename?: 'DataLists';
  SKUDefinition?: Maybe<{ [key: string]: SkuDefinition }>;
  aircraft?: Maybe<{ [key: string]: AircraftData }>;
  airline?: Maybe<{ [key: string]: AirlineData }>;
  bookingStatus?: Maybe<{ [key: string]: BookingStatusData }>;
  cabins: Maybe<Array<Scalars['String']['output']>>
  country?: Maybe<{ [key: string]: CountryData }>;
  currency?: Maybe<{ [key: string]: Currencydata }>;
  flights?: Maybe<{ [key: string]: FlightData }>;
  location?: Maybe<{ [key: string]: LocationData }>;
  meal?: Maybe<{ [key: string]: MealData }>;
  restrictions: Array<Maybe<RestrictionData>>;
  services: Array<Maybe<{ [key: string]: ServiceData }>>;
  tax?: Maybe<{ [key: string]: TaxData }>;
};

export type Entertainment = {
  __typename?: 'Entertainment';
  entertainmentType?: Maybe<Scalars['String']['output']>;
  isChargeable?: Maybe<Scalars['Boolean']['output']>;
};

export type FlightData = {
  __typename?: 'FlightData';
  aircraftCode: Scalars['String']['output'];
  arrival: FlightLocation;
  departure: FlightLocation;
  duration: Scalars['Int']['output'];
  isOpenSegment: Scalars['Boolean']['output'];
  isSecureFlight: Scalars['Boolean']['output'];
  marketingAirlineCode: Scalars['String']['output'];
  marketingFlightNumber: Scalars['String']['output'];
  operatingAirlineCode: Scalars['String']['output'];
};

export type FlightLocation = {
  __typename?: 'FlightLocation';
  dateTime: Scalars['String']['output'];
  locationCode: Scalars['String']['output'];
  terminal?: Maybe<Scalars['String']['output']>;
};

export type FlightProductData = {
  __typename?: 'FlightProductData';
  duration: Scalars['Int']['output'];
  flightSKUs: Array<FlightSku>;
  ranking: Scalars['Int']['output'];
  segments: Array<FlightSegment>;
};

export type FlightSku = {
  __typename?: 'FlightSKU';
  SKUCode: Scalars['String']['output'];
  SKUId: Scalars['String']['output'];
  SKUName: Scalars['String']['output'];
  cabinClass: Scalars['String']['output'];
  prices: SkuPrices;
  restrictions: Array<Maybe<Scalars['String']['output']>>;
  seatsLeft: Scalars['Int']['output'];
  services: Array<SkuService>;
};

export type FlightSegment = {
  __typename?: 'FlightSegment';
  connectionTime?: Maybe<Scalars['Int']['output']>;
  flightId: Scalars['String']['output'];
};

export type Food = {
  __typename?: 'Food';
  foodType?: Maybe<Scalars['String']['output']>;
  isChargeable?: Maybe<Scalars['Boolean']['output']>;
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

export type OfferRequest = {
  fareTypes: Array<Scalars['String']['input']>;
  passengers: Array<Passenger>;
  selectedFlightProductId?: InputMaybe<Scalars['String']['input']>;
  tripType: TripType;
  trips: Array<Trip>;
};

export type Offers = {
  __typename?: 'Offers';
  response: OffersResponse;
  warnings: Array<Scalars['JSON']['output']>;
};

export type OffersResponse = {
  __typename?: 'OffersResponse';
  connections: Array<ConnectionData>;
  dataLists: DataLists // Scalars['DataListsJson']['output'];
};

export type Passenger = {
  discountCode?: InputMaybe<Scalars['String']['input']>;
  frequentFlyer?: InputMaybe<Scalars['String']['input']>;
  passengerTypeCode: PassengerType;
};

export enum PassengerType {
  Adt = 'ADT',
  Chd = 'CHD',
  Inf = 'INF',
  Src = 'SRC'
}

export type PolicyDetails = {
  __typename?: 'PolicyDetails';
  qualifier: Scalars['String']['output'];
  type: Scalars['String']['output'];
  unit: Scalars['String']['output'];
  value: Scalars['String']['output'];
};

export type Power = {
  __typename?: 'Power';
  isChargeable?: Maybe<Scalars['Boolean']['output']>;
  powerType?: Maybe<Scalars['String']['output']>;
};

export type Query = {
  __typename?: 'Query';
  getOffers: Offers;
};


export type QueryGetOffersArgs = {
  OfferRequest: OfferRequest;
};

export type RestrictionData = {
  __typename?: 'RestrictionData';
  restrictionCode: Scalars['String']['output'];
  restrictionDescription: Scalars['String']['output'];
};

export type SkuDefinition = {
  __typename?: 'SKUDefinition';
  services: Array<SkuServiceDefinition>;
};

export type SkuPriceDetail = {
  __typename?: 'SKUPriceDetail';
  baseAmount: Scalars['Float']['output'];
  curCode: Scalars['String']['output'];
  taxSummary: Array<TaxSummary>;
  totalAmount: Scalars['Float']['output'];
  totalTaxAmount: Scalars['Float']['output'];
};

export type SkuPrices = {
  __typename?: 'SKUPrices';
  totalPrices: Array<SkuTotalPrice>;
  unitPrices: Array<SkuUnitPrice>;
};

export type SkuService = {
  __typename?: 'SKUService';
  flightId: Scalars['String']['output'];
  services: Array<Scalars['String']['output']>;
};

export type SkuServiceDefinition = {
  __typename?: 'SKUServiceDefinition';
  applicability: Scalars['String']['output'];
  serviceCode: Scalars['String']['output'];
};

export type SkuTotalPrice = {
  __typename?: 'SKUTotalPrice';
  baseAmount: Scalars['Float']['output'];
  curCode: Scalars['String']['output'];
  taxSummary: Array<TaxSummary>;
  totalAmount: Scalars['Float']['output'];
  totalTaxAmount: Scalars['Float']['output'];
};

export type SkuUnitPrice = {
  __typename?: 'SKUUnitPrice';
  paxID: Array<Maybe<Scalars['String']['output']>>;
  prices: SkuPriceDetail;
};

export type Seat = {
  __typename?: 'Seat';
  legSpace?: Maybe<Scalars['Int']['output']>;
  legSpaceDecimalPlace?: Maybe<Scalars['Int']['output']>;
  rowLayout?: Maybe<Scalars['String']['output']>;
  spaceUnit?: Maybe<Scalars['String']['output']>;
  tilt?: Maybe<Scalars['String']['output']>;
};

export type ServiceData = {
  __typename?: 'ServiceData';
  beverage?: Maybe<Beverage>;
  entertainments?: Maybe<Array<Maybe<Entertainment>>>;
  food?: Maybe<Food>;
  isAmentity: Scalars['Boolean']['output'];
  power?: Maybe<Power>;
  seat?: Maybe<Seat>;
  serviceCode: Scalars['String']['output'];
  serviceDescription: Array<ServiceDescription>;
  serviceType: Scalars['String']['output'];
  wifi?: Maybe<Wifi>;
};

export type ServiceDescription = {
  __typename?: 'ServiceDescription';
  baggageCharacteristics: Array<BaggageCharacteristics>;
  quantity: Scalars['Int']['output'];
  type: Scalars['String']['output'];
};

export type TaxData = {
  __typename?: 'TaxData';
  code?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
};

export type TaxSummary = {
  __typename?: 'TaxSummary';
  amount: Scalars['Float']['output'];
  taxCode: Scalars['String']['output'];
  taxName: Scalars['String']['output'];
};

export type Trip = {
  arrivalLocationCode: Scalars['String']['input'];
  departureDateTime: Scalars['String']['input'];
  departureLocationCode: Scalars['String']['input'];
  isRequestedBound: Scalars['Boolean']['input'];
};

export enum TripType {
  Mc = 'MC',
  Ow = 'OW',
  Rt = 'RT'
}

export type Wifi = {
  __typename?: 'Wifi';
  isChargeable?: Maybe<Scalars['Boolean']['output']>;
  wifiCoverage?: Maybe<Scalars['String']['output']>;
};

export type BookingStatusData = {
  __typename?: 'bookingStatusData';
  name?: Maybe<Scalars['String']['output']>;
};

export type Currencydata = {
  __typename?: 'currencydata';
  decimalPlaces?: Maybe<Scalars['Int']['output']>;
  name?: Maybe<Scalars['String']['output']>;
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
  BaggageCharacteristics: ResolverTypeWrapper<BaggageCharacteristics>;
  Beverage: ResolverTypeWrapper<Beverage>;
  Boolean: ResolverTypeWrapper<Scalars['Boolean']['output']>;
  ConnectionData: ResolverTypeWrapper<ConnectionData>;
  CountryData: ResolverTypeWrapper<CountryData>;
  DataLists: ResolverTypeWrapper<DataLists>;
  DataListsJson: ResolverTypeWrapper<Scalars['DataListsJson']['output']>;
  Entertainment: ResolverTypeWrapper<Entertainment>;
  FlightData: ResolverTypeWrapper<FlightData>;
  FlightJson: ResolverTypeWrapper<Scalars['FlightJson']['output']>;
  FlightLocation: ResolverTypeWrapper<FlightLocation>;
  FlightProductData: ResolverTypeWrapper<FlightProductData>;
  FlightSKU: ResolverTypeWrapper<FlightSku>;
  FlightSegment: ResolverTypeWrapper<FlightSegment>;
  Float: ResolverTypeWrapper<Scalars['Float']['output']>;
  Food: ResolverTypeWrapper<Food>;
  Int: ResolverTypeWrapper<Scalars['Int']['output']>;
  JSON: ResolverTypeWrapper<Scalars['JSON']['output']>;
  LocationData: ResolverTypeWrapper<LocationData>;
  MealData: ResolverTypeWrapper<MealData>;
  OfferRequest: OfferRequest;
  Offers: ResolverTypeWrapper<Offers>;
  OffersResponse: ResolverTypeWrapper<OffersResponse>;
  Passenger: Passenger;
  PassengerType: PassengerType;
  PolicyDetails: ResolverTypeWrapper<PolicyDetails>;
  Power: ResolverTypeWrapper<Power>;
  Query: ResolverTypeWrapper<{}>;
  RestrictionData: ResolverTypeWrapper<RestrictionData>;
  SKUDefinition: ResolverTypeWrapper<SkuDefinition>;
  SKUDefinitionJson: ResolverTypeWrapper<Scalars['SKUDefinitionJson']['output']>;
  SKUPriceDetail: ResolverTypeWrapper<SkuPriceDetail>;
  SKUPrices: ResolverTypeWrapper<SkuPrices>;
  SKUService: ResolverTypeWrapper<SkuService>;
  SKUServiceDefinition: ResolverTypeWrapper<SkuServiceDefinition>;
  SKUTotalPrice: ResolverTypeWrapper<SkuTotalPrice>;
  SKUUnitPrice: ResolverTypeWrapper<SkuUnitPrice>;
  Seat: ResolverTypeWrapper<Seat>;
  ServiceData: ResolverTypeWrapper<ServiceData>;
  ServiceDescription: ResolverTypeWrapper<ServiceDescription>;
  String: ResolverTypeWrapper<Scalars['String']['output']>;
  TaxData: ResolverTypeWrapper<TaxData>;
  TaxSummary: ResolverTypeWrapper<TaxSummary>;
  Trip: Trip;
  TripType: TripType;
  Wifi: ResolverTypeWrapper<Wifi>;
  bookingStatusData: ResolverTypeWrapper<BookingStatusData>;
  currencydata: ResolverTypeWrapper<Currencydata>;
};

/** Mapping between all available schema types and the resolvers parents */
export type ResolversParentTypes = {
  AircraftData: AircraftData;
  AirlineData: AirlineData;
  BaggageCharacteristics: BaggageCharacteristics;
  Beverage: Beverage;
  Boolean: Scalars['Boolean']['output'];
  ConnectionData: ConnectionData;
  CountryData: CountryData;
  DataLists: DataLists;
  DataListsJson: Scalars['DataListsJson']['output'];
  Entertainment: Entertainment;
  FlightData: FlightData;
  FlightJson: Scalars['FlightJson']['output'];
  FlightLocation: FlightLocation;
  FlightProductData: FlightProductData;
  FlightSKU: FlightSku;
  FlightSegment: FlightSegment;
  Float: Scalars['Float']['output'];
  Food: Food;
  Int: Scalars['Int']['output'];
  JSON: Scalars['JSON']['output'];
  LocationData: LocationData;
  MealData: MealData;
  OfferRequest: OfferRequest;
  Offers: Offers;
  OffersResponse: OffersResponse;
  Passenger: Passenger;
  PolicyDetails: PolicyDetails;
  Power: Power;
  Query: {};
  RestrictionData: RestrictionData;
  SKUDefinition: SkuDefinition;
  SKUDefinitionJson: Scalars['SKUDefinitionJson']['output'];
  SKUPriceDetail: SkuPriceDetail;
  SKUPrices: SkuPrices;
  SKUService: SkuService;
  SKUServiceDefinition: SkuServiceDefinition;
  SKUTotalPrice: SkuTotalPrice;
  SKUUnitPrice: SkuUnitPrice;
  Seat: Seat;
  ServiceData: ServiceData;
  ServiceDescription: ServiceDescription;
  String: Scalars['String']['output'];
  TaxData: TaxData;
  TaxSummary: TaxSummary;
  Trip: Trip;
  Wifi: Wifi;
  bookingStatusData: BookingStatusData;
  currencydata: Currencydata;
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

export type BaggageCharacteristicsResolvers<ContextType = any, ParentType extends ResolversParentTypes['BaggageCharacteristics'] = ResolversParentTypes['BaggageCharacteristics']> = {
  description?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  policyDetails?: Resolver<Array<ResolversTypes['PolicyDetails']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type BeverageResolvers<ContextType = any, ParentType extends ResolversParentTypes['Beverage'] = ResolversParentTypes['Beverage']> = {
  beverageType?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isChargeable?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type ConnectionDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['ConnectionData'] = ResolversParentTypes['ConnectionData']> = {
  arrivalLocationCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  departureLocationCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  flightProducts?: Resolver<Array<ResolversTypes['FlightProductData']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type CountryDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['CountryData'] = ResolversParentTypes['CountryData']> = {
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type DataListsResolvers<ContextType = any, ParentType extends ResolversParentTypes['DataLists'] = ResolversParentTypes['DataLists']> = {
  SKUDefinition?: Resolver<Maybe<ResolversTypes['SKUDefinition']>, ParentType, ContextType>;
  aircraft?: Resolver<Maybe<ResolversTypes['AircraftData']>, ParentType, ContextType>;
  airline?: Resolver<Maybe<ResolversTypes['AirlineData']>, ParentType, ContextType>;
  bookingStatus?: Resolver<Maybe<ResolversTypes['bookingStatusData']>, ParentType, ContextType>;
  cabins?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  country?: Resolver<Maybe<ResolversTypes['CountryData']>, ParentType, ContextType>;
  currency?: Resolver<Maybe<ResolversTypes['currencydata']>, ParentType, ContextType>;
  flights?: Resolver<Maybe<ResolversTypes['FlightData']>, ParentType, ContextType>;
  location?: Resolver<Maybe<ResolversTypes['LocationData']>, ParentType, ContextType>;
  meal?: Resolver<Maybe<ResolversTypes['MealData']>, ParentType, ContextType>;
  restrictions?: Resolver<Array<Maybe<ResolversTypes['RestrictionData']>>, ParentType, ContextType>;
  services?: Resolver<Array<Maybe<ResolversTypes['ServiceData']>>, ParentType, ContextType>;
  tax?: Resolver<Maybe<ResolversTypes['TaxData']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export interface DataListsJsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['DataListsJson'], any> {
  name: 'DataListsJson';
}

export type EntertainmentResolvers<ContextType = any, ParentType extends ResolversParentTypes['Entertainment'] = ResolversParentTypes['Entertainment']> = {
  entertainmentType?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isChargeable?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type FlightDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['FlightData'] = ResolversParentTypes['FlightData']> = {
  aircraftCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  arrival?: Resolver<ResolversTypes['FlightLocation'], ParentType, ContextType>;
  departure?: Resolver<ResolversTypes['FlightLocation'], ParentType, ContextType>;
  duration?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  isOpenSegment?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  isSecureFlight?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  marketingAirlineCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  marketingFlightNumber?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  operatingAirlineCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export interface FlightJsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['FlightJson'], any> {
  name: 'FlightJson';
}

export type FlightLocationResolvers<ContextType = any, ParentType extends ResolversParentTypes['FlightLocation'] = ResolversParentTypes['FlightLocation']> = {
  dateTime?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  locationCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  terminal?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type FlightProductDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['FlightProductData'] = ResolversParentTypes['FlightProductData']> = {
  duration?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  flightSKUs?: Resolver<Array<ResolversTypes['FlightSKU']>, ParentType, ContextType>;
  ranking?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  segments?: Resolver<Array<ResolversTypes['FlightSegment']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type FlightSkuResolvers<ContextType = any, ParentType extends ResolversParentTypes['FlightSKU'] = ResolversParentTypes['FlightSKU']> = {
  SKUCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  SKUId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  SKUName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  cabinClass?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  prices?: Resolver<ResolversTypes['SKUPrices'], ParentType, ContextType>;
  restrictions?: Resolver<Array<Maybe<ResolversTypes['String']>>, ParentType, ContextType>;
  seatsLeft?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  services?: Resolver<Array<ResolversTypes['SKUService']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type FlightSegmentResolvers<ContextType = any, ParentType extends ResolversParentTypes['FlightSegment'] = ResolversParentTypes['FlightSegment']> = {
  connectionTime?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  flightId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type FoodResolvers<ContextType = any, ParentType extends ResolversParentTypes['Food'] = ResolversParentTypes['Food']> = {
  foodType?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isChargeable?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export interface JsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['JSON'], any> {
  name: 'JSON';
}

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

export type OffersResolvers<ContextType = any, ParentType extends ResolversParentTypes['Offers'] = ResolversParentTypes['Offers']> = {
  response?: Resolver<ResolversTypes['OffersResponse'], ParentType, ContextType>;
  warnings?: Resolver<Array<ResolversTypes['JSON']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type OffersResponseResolvers<ContextType = any, ParentType extends ResolversParentTypes['OffersResponse'] = ResolversParentTypes['OffersResponse']> = {
  connections?: Resolver<Array<ResolversTypes['ConnectionData']>, ParentType, ContextType>;
  dataLists?: Resolver<ResolversTypes['DataListsJson'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type PolicyDetailsResolvers<ContextType = any, ParentType extends ResolversParentTypes['PolicyDetails'] = ResolversParentTypes['PolicyDetails']> = {
  qualifier?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  type?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  unit?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  value?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type PowerResolvers<ContextType = any, ParentType extends ResolversParentTypes['Power'] = ResolversParentTypes['Power']> = {
  isChargeable?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  powerType?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type QueryResolvers<ContextType = any, ParentType extends ResolversParentTypes['Query'] = ResolversParentTypes['Query']> = {
  getOffers?: Resolver<ResolversTypes['Offers'], ParentType, ContextType, RequireFields<QueryGetOffersArgs, 'OfferRequest'>>;
};

export type RestrictionDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['RestrictionData'] = ResolversParentTypes['RestrictionData']> = {
  restrictionCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  restrictionDescription?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type SkuDefinitionResolvers<ContextType = any, ParentType extends ResolversParentTypes['SKUDefinition'] = ResolversParentTypes['SKUDefinition']> = {
  services?: Resolver<Array<ResolversTypes['SKUServiceDefinition']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export interface SkuDefinitionJsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['SKUDefinitionJson'], any> {
  name: 'SKUDefinitionJson';
}

export type SkuPriceDetailResolvers<ContextType = any, ParentType extends ResolversParentTypes['SKUPriceDetail'] = ResolversParentTypes['SKUPriceDetail']> = {
  baseAmount?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  curCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  taxSummary?: Resolver<Array<ResolversTypes['TaxSummary']>, ParentType, ContextType>;
  totalAmount?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  totalTaxAmount?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type SkuPricesResolvers<ContextType = any, ParentType extends ResolversParentTypes['SKUPrices'] = ResolversParentTypes['SKUPrices']> = {
  totalPrices?: Resolver<Array<ResolversTypes['SKUTotalPrice']>, ParentType, ContextType>;
  unitPrices?: Resolver<Array<ResolversTypes['SKUUnitPrice']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type SkuServiceResolvers<ContextType = any, ParentType extends ResolversParentTypes['SKUService'] = ResolversParentTypes['SKUService']> = {
  flightId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  services?: Resolver<Array<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type SkuServiceDefinitionResolvers<ContextType = any, ParentType extends ResolversParentTypes['SKUServiceDefinition'] = ResolversParentTypes['SKUServiceDefinition']> = {
  applicability?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  serviceCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type SkuTotalPriceResolvers<ContextType = any, ParentType extends ResolversParentTypes['SKUTotalPrice'] = ResolversParentTypes['SKUTotalPrice']> = {
  baseAmount?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  curCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  taxSummary?: Resolver<Array<ResolversTypes['TaxSummary']>, ParentType, ContextType>;
  totalAmount?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  totalTaxAmount?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type SkuUnitPriceResolvers<ContextType = any, ParentType extends ResolversParentTypes['SKUUnitPrice'] = ResolversParentTypes['SKUUnitPrice']> = {
  paxID?: Resolver<Array<Maybe<ResolversTypes['String']>>, ParentType, ContextType>;
  prices?: Resolver<ResolversTypes['SKUPriceDetail'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type SeatResolvers<ContextType = any, ParentType extends ResolversParentTypes['Seat'] = ResolversParentTypes['Seat']> = {
  legSpace?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  legSpaceDecimalPlace?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  rowLayout?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  spaceUnit?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  tilt?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type ServiceDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['ServiceData'] = ResolversParentTypes['ServiceData']> = {
  beverage?: Resolver<Maybe<ResolversTypes['Beverage']>, ParentType, ContextType>;
  entertainments?: Resolver<Maybe<Array<Maybe<ResolversTypes['Entertainment']>>>, ParentType, ContextType>;
  food?: Resolver<Maybe<ResolversTypes['Food']>, ParentType, ContextType>;
  isAmentity?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  power?: Resolver<Maybe<ResolversTypes['Power']>, ParentType, ContextType>;
  seat?: Resolver<Maybe<ResolversTypes['Seat']>, ParentType, ContextType>;
  serviceCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  serviceDescription?: Resolver<Array<ResolversTypes['ServiceDescription']>, ParentType, ContextType>;
  serviceType?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  wifi?: Resolver<Maybe<ResolversTypes['Wifi']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type ServiceDescriptionResolvers<ContextType = any, ParentType extends ResolversParentTypes['ServiceDescription'] = ResolversParentTypes['ServiceDescription']> = {
  baggageCharacteristics?: Resolver<Array<ResolversTypes['BaggageCharacteristics']>, ParentType, ContextType>;
  quantity?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  type?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type TaxDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['TaxData'] = ResolversParentTypes['TaxData']> = {
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type TaxSummaryResolvers<ContextType = any, ParentType extends ResolversParentTypes['TaxSummary'] = ResolversParentTypes['TaxSummary']> = {
  amount?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  taxCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  taxName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type WifiResolvers<ContextType = any, ParentType extends ResolversParentTypes['Wifi'] = ResolversParentTypes['Wifi']> = {
  isChargeable?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  wifiCoverage?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type BookingStatusDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['bookingStatusData'] = ResolversParentTypes['bookingStatusData']> = {
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type CurrencydataResolvers<ContextType = any, ParentType extends ResolversParentTypes['currencydata'] = ResolversParentTypes['currencydata']> = {
  decimalPlaces?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type Resolvers<ContextType = any> = {
  AircraftData?: AircraftDataResolvers<ContextType>;
  AirlineData?: AirlineDataResolvers<ContextType>;
  BaggageCharacteristics?: BaggageCharacteristicsResolvers<ContextType>;
  Beverage?: BeverageResolvers<ContextType>;
  ConnectionData?: ConnectionDataResolvers<ContextType>;
  CountryData?: CountryDataResolvers<ContextType>;
  DataLists?: DataListsResolvers<ContextType>;
  DataListsJson?: GraphQLScalarType;
  Entertainment?: EntertainmentResolvers<ContextType>;
  FlightData?: FlightDataResolvers<ContextType>;
  FlightJson?: GraphQLScalarType;
  FlightLocation?: FlightLocationResolvers<ContextType>;
  FlightProductData?: FlightProductDataResolvers<ContextType>;
  FlightSKU?: FlightSkuResolvers<ContextType>;
  FlightSegment?: FlightSegmentResolvers<ContextType>;
  Food?: FoodResolvers<ContextType>;
  JSON?: GraphQLScalarType;
  LocationData?: LocationDataResolvers<ContextType>;
  MealData?: MealDataResolvers<ContextType>;
  Offers?: OffersResolvers<ContextType>;
  OffersResponse?: OffersResponseResolvers<ContextType>;
  PolicyDetails?: PolicyDetailsResolvers<ContextType>;
  Power?: PowerResolvers<ContextType>;
  Query?: QueryResolvers<ContextType>;
  RestrictionData?: RestrictionDataResolvers<ContextType>;
  SKUDefinition?: SkuDefinitionResolvers<ContextType>;
  SKUDefinitionJson?: GraphQLScalarType;
  SKUPriceDetail?: SkuPriceDetailResolvers<ContextType>;
  SKUPrices?: SkuPricesResolvers<ContextType>;
  SKUService?: SkuServiceResolvers<ContextType>;
  SKUServiceDefinition?: SkuServiceDefinitionResolvers<ContextType>;
  SKUTotalPrice?: SkuTotalPriceResolvers<ContextType>;
  SKUUnitPrice?: SkuUnitPriceResolvers<ContextType>;
  Seat?: SeatResolvers<ContextType>;
  ServiceData?: ServiceDataResolvers<ContextType>;
  ServiceDescription?: ServiceDescriptionResolvers<ContextType>;
  TaxData?: TaxDataResolvers<ContextType>;
  TaxSummary?: TaxSummaryResolvers<ContextType>;
  Wifi?: WifiResolvers<ContextType>;
  bookingStatusData?: BookingStatusDataResolvers<ContextType>;
  currencydata?: CurrencydataResolvers<ContextType>;
};