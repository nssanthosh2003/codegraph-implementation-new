import { GraphQLResolveInfo, GraphQLScalarType, GraphQLScalarTypeConfig } from 'graphql';
export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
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
  CountryDataJson: { input: Record<string, CountryData>; output: Record<string, CountryData>; }
  CurrencyDataJson: { input: Record<string, CurrencyData>; output: Record<string, CurrencyData>; }
  FlightDataJson: { input: Record<string, FlightData>; output: Record<string, FlightData>; }
  JSON: { input: Record<string, any>; output: Record<string, any>; }
  LocationDataJson: { input: Record<string, LocationData>; output: Record<string, LocationData>; }
  PassengerJSON: { input: Record<string, PassengerV2>; output: Record<string, PassengerV2>; }
  PassengerServiceJSON: { input: Record<string, Record<string, Unit>>; output: Record<string, Record<string, Unit>>; }
  SegmentJSON: { input: Record<string, Array<SKU>>; output: Record<string, Array<SKU>>; }
  ServiceJSON: { input: Record<string, Service>; output: Record<string, Service>; }
  TaxDataJson: { input: Record<string, TaxData>; output: Record<string, TaxData>; }
  UnitTypeJSON: { input: Record<string, Unit>; output: Record<string, Unit>; }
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

export type AvailableService = {
  __typename?: 'AvailableService';
  SKU?: Maybe<OfferSku>;
  services?: Maybe<Scalars['ServiceJSON']['output']>;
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

export type Connection = {
  __typename?: 'Connection';
  destination: Scalars['String']['output'];
  origin: Scalars['String']['output'];
  passengers?: Maybe<Array<Passenger>>;
  passengersV2?: Maybe<Scalars['PassengerServiceJSON']['output']>;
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
  country?: Maybe<Scalars['CountryDataJson']['output']>;
  currency?: Maybe<Scalars['CurrencyDataJson']['output']>;
  flights?: Maybe<Scalars['FlightDataJson']['output']>;
  location?: Maybe<Scalars['LocationDataJson']['output']>;
  tax?: Maybe<Scalars['TaxDataJson']['output']>;
};

export type Discount = {
  __typename?: 'Discount';
  discountCode?: Maybe<Scalars['String']['output']>;
  discountCodes?: Maybe<Array<Scalars['String']['output']>>;
  originalBase?: Maybe<Scalars['Float']['output']>;
  originalTotal?: Maybe<Scalars['Float']['output']>;
  originalTotalTaxes?: Maybe<Scalars['Float']['output']>;
};

export type Entertainment = {
  __typename?: 'Entertainment';
  entertainmentType?: Maybe<Scalars['String']['output']>;
  isChargeable?: Maybe<Scalars['Boolean']['output']>;
};

export type Fee = {
  __typename?: 'Fee';
  currencyCode: Scalars['String']['output'];
  value: Scalars['Float']['output'];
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
  operatingAirlineFlightNumber?: Maybe<Scalars['String']['output']>;
  operatingAirlineName?: Maybe<Scalars['String']['output']>;
};

export type FlightLocation = {
  __typename?: 'FlightLocation';
  dateTime?: Maybe<Scalars['String']['output']>;
  locationCode?: Maybe<Scalars['String']['output']>;
  terminal?: Maybe<Scalars['String']['output']>;
};

export type FlightV3 = {
  __typename?: 'FlightV3';
  destination: Scalars['String']['output'];
  id: Scalars['String']['output'];
  origin: Scalars['String']['output'];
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

export type OfferSku = {
  __typename?: 'OfferSKU';
  SKUCode: Scalars['String']['output'];
  SKUId: Scalars['String']['output'];
  SKUName: Scalars['String']['output'];
  cabinClass: Scalars['String']['output'];
  prices: SkuPrices;
  restrictions: Array<Maybe<Scalars['String']['output']>>;
  seatsLeft: Scalars['Int']['output'];
  services: Array<SkuService>;
};

export type OrderFlight = {
  arrival: Scalars['String']['input'];
  departure: Scalars['String']['input'];
  flightIds: Array<Scalars['String']['input']>;
};

export type OrderMetadata = {
  flights: Array<OrderFlight>;
};

export type Passenger = {
  __typename?: 'Passenger';
  SKUs: Array<Sku>;
  availableServices?: Maybe<AvailableService>;
  firstName?: Maybe<Scalars['String']['output']>;
  id: Scalars['String']['output'];
  lastName?: Maybe<Scalars['String']['output']>;
  segments: Array<Segment>;
  type: Scalars['String']['output'];
};

export type PassengerV2 = {
  __typename?: 'PassengerV2';
  firstName?: Maybe<Scalars['String']['output']>;
  id: Scalars['String']['output'];
  lastName?: Maybe<Scalars['String']['output']>;
  title?: Maybe<Scalars['String']['output']>;
  type: Scalars['String']['output'];
};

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

export type Price = {
  __typename?: 'Price';
  totalPrices?: Maybe<Array<PriceDetail>>;
  unitPrices?: Maybe<Array<UnitPrice>>;
};

export type PriceDetail = {
  __typename?: 'PriceDetail';
  baseAmount?: Maybe<Scalars['Float']['output']>;
  baseAmountDetails?: Maybe<Array<Surcharge>>;
  currencyCode: Scalars['String']['output'];
  discount?: Maybe<Discount>;
  fees?: Maybe<Array<Fee>>;
  surcharges?: Maybe<Array<Surcharge>>;
  taxes?: Maybe<Array<Tax>>;
  totalAmount: Scalars['Float']['output'];
  totalFees?: Maybe<Scalars['Float']['output']>;
  totalSurcharges?: Maybe<Scalars['Float']['output']>;
  totalTaxes: Scalars['Float']['output'];
};

export type Query = {
  __typename?: 'Query';
  getServicesCatalogue: Response;
  getServicesCatalogueByOrderId: Response;
};


export type QueryGetServicesCatalogueArgs = {
  checkoutId: Scalars['String']['input'];
  params?: InputMaybe<ServiceQueryParams>;
};


export type QueryGetServicesCatalogueByOrderIdArgs = {
  orderId: Scalars['String']['input'];
  orderMeta?: InputMaybe<OrderMetadata>;
  params?: InputMaybe<ServiceQueryParams>;
};

export type Response = {
  __typename?: 'Response';
  clientFactToken?: Maybe<Scalars['String']['output']>;
  connections: Array<Connection>;
  datalist: DataList;
  flights?: Maybe<Array<FlightV3>>;
  passengers?: Maybe<Scalars['PassengerJSON']['output']>;
  passengersV3?: Maybe<Array<PassengerV2>>;
  serviceTypes: Array<ServiceType>;
  system?: Maybe<Scalars['String']['output']>;
};

export type Sku = {
  __typename?: 'SKU';
  code: Scalars['String']['output'];
  id: Scalars['String']['output'];
  ignoredFlightsIfBoundLevel: Array<Scalars['String']['output']>;
  level: Scalars['String']['output'];
  name: Scalars['String']['output'];
  oncePerPassengerPerFlight?: Maybe<Scalars['Boolean']['output']>;
  price?: Maybe<Price>;
  quota?: Maybe<Scalars['Int']['output']>;
  quotaStatus?: Maybe<Scalars['String']['output']>;
  serviceCapping: Scalars['Int']['output'];
  serviceCategory: Scalars['String']['output'];
  serviceRanking: Scalars['Int']['output'];
  typeLevel: Scalars['String']['output'];
  unitCapping?: Maybe<Scalars['Int']['output']>;
  unitRanking?: Maybe<Scalars['Int']['output']>;
  unitType?: Maybe<Scalars['String']['output']>;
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

export type Segment = {
  __typename?: 'Segment';
  SKUs: Array<Sku>;
  flightId: Scalars['String']['output'];
};

export type Service = {
  __typename?: 'Service';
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

export type ServiceQueryParams = {
  lastName?: InputMaybe<Scalars['String']['input']>;
  promotionAirlineCode?: InputMaybe<Scalars['String']['input']>;
  promotionCode?: InputMaybe<Scalars['String']['input']>;
};

export type ServiceType = {
  __typename?: 'ServiceType';
  categoryTypes?: Maybe<Array<Scalars['String']['output']>>;
  unitLevel: Scalars['String']['output'];
  unitType: Scalars['String']['output'];
};

export type Surcharge = {
  __typename?: 'Surcharge';
  currencyCode: Scalars['String']['output'];
  value: Scalars['Float']['output'];
};

export type Tax = {
  __typename?: 'Tax';
  currencyCode: Scalars['String']['output'];
  value: Scalars['Float']['output'];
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

export type Unit = {
  __typename?: 'Unit';
  bound: Array<Sku>;
  segments?: Maybe<Scalars['SegmentJSON']['output']>;
  unitCapping: Scalars['Int']['output'];
  unitRanking: Scalars['Int']['output'];
  unitType?: Maybe<Scalars['String']['output']>;
};

export type UnitPrice = {
  __typename?: 'UnitPrice';
  flightIds?: Maybe<Array<Scalars['String']['output']>>;
  prices: Array<PriceDetail>;
  travelerIds?: Maybe<Array<Scalars['String']['output']>>;
};

export type Wifi = {
  __typename?: 'Wifi';
  isChargeable?: Maybe<Scalars['Boolean']['output']>;
  wifiCoverage?: Maybe<Scalars['String']['output']>;
};

export type WithIndex<TObject> = TObject & Record<string, any>;
export type ResolversObject<TObject> = WithIndex<TObject>;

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
export type ResolversTypes = ResolversObject<{
  AircraftData: ResolverTypeWrapper<AircraftData>;
  AircraftDataJson: ResolverTypeWrapper<Scalars['AircraftDataJson']['output']>;
  AirlineData: ResolverTypeWrapper<AirlineData>;
  AirlineDataJson: ResolverTypeWrapper<Scalars['AirlineDataJson']['output']>;
  AvailableService: ResolverTypeWrapper<AvailableService>;
  BaggageCharacteristics: ResolverTypeWrapper<BaggageCharacteristics>;
  Beverage: ResolverTypeWrapper<Beverage>;
  Boolean: ResolverTypeWrapper<Scalars['Boolean']['output']>;
  Connection: ResolverTypeWrapper<Connection>;
  CountryData: ResolverTypeWrapper<CountryData>;
  CountryDataJson: ResolverTypeWrapper<Scalars['CountryDataJson']['output']>;
  CurrencyData: ResolverTypeWrapper<CurrencyData>;
  CurrencyDataJson: ResolverTypeWrapper<Scalars['CurrencyDataJson']['output']>;
  DataList: ResolverTypeWrapper<DataList>;
  Discount: ResolverTypeWrapper<Discount>;
  Entertainment: ResolverTypeWrapper<Entertainment>;
  Fee: ResolverTypeWrapper<Fee>;
  FlightData: ResolverTypeWrapper<FlightData>;
  FlightDataJson: ResolverTypeWrapper<Scalars['FlightDataJson']['output']>;
  FlightLocation: ResolverTypeWrapper<FlightLocation>;
  FlightV3: ResolverTypeWrapper<FlightV3>;
  Float: ResolverTypeWrapper<Scalars['Float']['output']>;
  Food: ResolverTypeWrapper<Food>;
  Int: ResolverTypeWrapper<Scalars['Int']['output']>;
  JSON: ResolverTypeWrapper<Scalars['JSON']['output']>;
  LocationData: ResolverTypeWrapper<LocationData>;
  LocationDataJson: ResolverTypeWrapper<Scalars['LocationDataJson']['output']>;
  OfferSKU: ResolverTypeWrapper<OfferSku>;
  OrderFlight: OrderFlight;
  OrderMetadata: OrderMetadata;
  Passenger: ResolverTypeWrapper<Passenger>;
  PassengerJSON: ResolverTypeWrapper<Scalars['PassengerJSON']['output']>;
  PassengerServiceJSON: ResolverTypeWrapper<Scalars['PassengerServiceJSON']['output']>;
  PassengerV2: ResolverTypeWrapper<PassengerV2>;
  PolicyDetails: ResolverTypeWrapper<PolicyDetails>;
  Power: ResolverTypeWrapper<Power>;
  Price: ResolverTypeWrapper<Price>;
  PriceDetail: ResolverTypeWrapper<PriceDetail>;
  Query: ResolverTypeWrapper<Record<PropertyKey, never>>;
  Response: ResolverTypeWrapper<Response>;
  SKU: ResolverTypeWrapper<Sku>;
  SKUPriceDetail: ResolverTypeWrapper<SkuPriceDetail>;
  SKUPrices: ResolverTypeWrapper<SkuPrices>;
  SKUService: ResolverTypeWrapper<SkuService>;
  SKUTotalPrice: ResolverTypeWrapper<SkuTotalPrice>;
  SKUUnitPrice: ResolverTypeWrapper<SkuUnitPrice>;
  Seat: ResolverTypeWrapper<Seat>;
  Segment: ResolverTypeWrapper<Segment>;
  SegmentJSON: ResolverTypeWrapper<Scalars['SegmentJSON']['output']>;
  Service: ResolverTypeWrapper<Service>;
  ServiceDescription: ResolverTypeWrapper<ServiceDescription>;
  ServiceJSON: ResolverTypeWrapper<Scalars['ServiceJSON']['output']>;
  ServiceQueryParams: ServiceQueryParams;
  ServiceType: ResolverTypeWrapper<ServiceType>;
  String: ResolverTypeWrapper<Scalars['String']['output']>;
  Surcharge: ResolverTypeWrapper<Surcharge>;
  Tax: ResolverTypeWrapper<Tax>;
  TaxData: ResolverTypeWrapper<TaxData>;
  TaxDataJson: ResolverTypeWrapper<Scalars['TaxDataJson']['output']>;
  TaxSummary: ResolverTypeWrapper<TaxSummary>;
  Unit: ResolverTypeWrapper<Unit>;
  UnitPrice: ResolverTypeWrapper<UnitPrice>;
  UnitTypeJSON: ResolverTypeWrapper<Scalars['UnitTypeJSON']['output']>;
  Wifi: ResolverTypeWrapper<Wifi>;
}>;

/** Mapping between all available schema types and the resolvers parents */
export type ResolversParentTypes = ResolversObject<{
  AircraftData: AircraftData;
  AircraftDataJson: Scalars['AircraftDataJson']['output'];
  AirlineData: AirlineData;
  AirlineDataJson: Scalars['AirlineDataJson']['output'];
  AvailableService: AvailableService;
  BaggageCharacteristics: BaggageCharacteristics;
  Beverage: Beverage;
  Boolean: Scalars['Boolean']['output'];
  Connection: Connection;
  CountryData: CountryData;
  CountryDataJson: Scalars['CountryDataJson']['output'];
  CurrencyData: CurrencyData;
  CurrencyDataJson: Scalars['CurrencyDataJson']['output'];
  DataList: DataList;
  Discount: Discount;
  Entertainment: Entertainment;
  Fee: Fee;
  FlightData: FlightData;
  FlightDataJson: Scalars['FlightDataJson']['output'];
  FlightLocation: FlightLocation;
  FlightV3: FlightV3;
  Float: Scalars['Float']['output'];
  Food: Food;
  Int: Scalars['Int']['output'];
  JSON: Scalars['JSON']['output'];
  LocationData: LocationData;
  LocationDataJson: Scalars['LocationDataJson']['output'];
  OfferSKU: OfferSku;
  OrderFlight: OrderFlight;
  OrderMetadata: OrderMetadata;
  Passenger: Passenger;
  PassengerJSON: Scalars['PassengerJSON']['output'];
  PassengerServiceJSON: Scalars['PassengerServiceJSON']['output'];
  PassengerV2: PassengerV2;
  PolicyDetails: PolicyDetails;
  Power: Power;
  Price: Price;
  PriceDetail: PriceDetail;
  Query: Record<PropertyKey, never>;
  Response: Response;
  SKU: Sku;
  SKUPriceDetail: SkuPriceDetail;
  SKUPrices: SkuPrices;
  SKUService: SkuService;
  SKUTotalPrice: SkuTotalPrice;
  SKUUnitPrice: SkuUnitPrice;
  Seat: Seat;
  Segment: Segment;
  SegmentJSON: Scalars['SegmentJSON']['output'];
  Service: Service;
  ServiceDescription: ServiceDescription;
  ServiceJSON: Scalars['ServiceJSON']['output'];
  ServiceQueryParams: ServiceQueryParams;
  ServiceType: ServiceType;
  String: Scalars['String']['output'];
  Surcharge: Surcharge;
  Tax: Tax;
  TaxData: TaxData;
  TaxDataJson: Scalars['TaxDataJson']['output'];
  TaxSummary: TaxSummary;
  Unit: Unit;
  UnitPrice: UnitPrice;
  UnitTypeJSON: Scalars['UnitTypeJSON']['output'];
  Wifi: Wifi;
}>;

export type AircraftDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['AircraftData'] = ResolversParentTypes['AircraftData']> = ResolversObject<{
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export interface AircraftDataJsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['AircraftDataJson'], any> {
  name: 'AircraftDataJson';
}

export type AirlineDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['AirlineData'] = ResolversParentTypes['AirlineData']> = ResolversObject<{
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export interface AirlineDataJsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['AirlineDataJson'], any> {
  name: 'AirlineDataJson';
}

export type AvailableServiceResolvers<ContextType = any, ParentType extends ResolversParentTypes['AvailableService'] = ResolversParentTypes['AvailableService']> = ResolversObject<{
  SKU?: Resolver<Maybe<ResolversTypes['OfferSKU']>, ParentType, ContextType>;
  services?: Resolver<Maybe<ResolversTypes['ServiceJSON']>, ParentType, ContextType>;
}>;

export type BaggageCharacteristicsResolvers<ContextType = any, ParentType extends ResolversParentTypes['BaggageCharacteristics'] = ResolversParentTypes['BaggageCharacteristics']> = ResolversObject<{
  description?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  policyDetails?: Resolver<Array<ResolversTypes['PolicyDetails']>, ParentType, ContextType>;
}>;

export type BeverageResolvers<ContextType = any, ParentType extends ResolversParentTypes['Beverage'] = ResolversParentTypes['Beverage']> = ResolversObject<{
  beverageType?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isChargeable?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
}>;

export type ConnectionResolvers<ContextType = any, ParentType extends ResolversParentTypes['Connection'] = ResolversParentTypes['Connection']> = ResolversObject<{
  destination?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  origin?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  passengers?: Resolver<Maybe<Array<ResolversTypes['Passenger']>>, ParentType, ContextType>;
  passengersV2?: Resolver<Maybe<ResolversTypes['PassengerServiceJSON']>, ParentType, ContextType>;
}>;

export type CountryDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['CountryData'] = ResolversParentTypes['CountryData']> = ResolversObject<{
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export interface CountryDataJsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['CountryDataJson'], any> {
  name: 'CountryDataJson';
}

export type CurrencyDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['CurrencyData'] = ResolversParentTypes['CurrencyData']> = ResolversObject<{
  decimalPlaces?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export interface CurrencyDataJsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['CurrencyDataJson'], any> {
  name: 'CurrencyDataJson';
}

export type DataListResolvers<ContextType = any, ParentType extends ResolversParentTypes['DataList'] = ResolversParentTypes['DataList']> = ResolversObject<{
  aircraft?: Resolver<Maybe<ResolversTypes['AircraftDataJson']>, ParentType, ContextType>;
  airline?: Resolver<Maybe<ResolversTypes['AirlineDataJson']>, ParentType, ContextType>;
  country?: Resolver<Maybe<ResolversTypes['CountryDataJson']>, ParentType, ContextType>;
  currency?: Resolver<Maybe<ResolversTypes['CurrencyDataJson']>, ParentType, ContextType>;
  flights?: Resolver<Maybe<ResolversTypes['FlightDataJson']>, ParentType, ContextType>;
  location?: Resolver<Maybe<ResolversTypes['LocationDataJson']>, ParentType, ContextType>;
  tax?: Resolver<Maybe<ResolversTypes['TaxDataJson']>, ParentType, ContextType>;
}>;

export type DiscountResolvers<ContextType = any, ParentType extends ResolversParentTypes['Discount'] = ResolversParentTypes['Discount']> = ResolversObject<{
  discountCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  discountCodes?: Resolver<Maybe<Array<ResolversTypes['String']>>, ParentType, ContextType>;
  originalBase?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  originalTotal?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  originalTotalTaxes?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
}>;

export type EntertainmentResolvers<ContextType = any, ParentType extends ResolversParentTypes['Entertainment'] = ResolversParentTypes['Entertainment']> = ResolversObject<{
  entertainmentType?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isChargeable?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
}>;

export type FeeResolvers<ContextType = any, ParentType extends ResolversParentTypes['Fee'] = ResolversParentTypes['Fee']> = ResolversObject<{
  currencyCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  value?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
}>;

export type FlightDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['FlightData'] = ResolversParentTypes['FlightData']> = ResolversObject<{
  aircraftCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  arrival?: Resolver<Maybe<ResolversTypes['FlightLocation']>, ParentType, ContextType>;
  departure?: Resolver<Maybe<ResolversTypes['FlightLocation']>, ParentType, ContextType>;
  duration?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  isOpenSegment?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  isSecureFlight?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  marketingAirlineCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  marketingFlightNumber?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  operatingAirlineCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  operatingAirlineFlightNumber?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  operatingAirlineName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export interface FlightDataJsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['FlightDataJson'], any> {
  name: 'FlightDataJson';
}

export type FlightLocationResolvers<ContextType = any, ParentType extends ResolversParentTypes['FlightLocation'] = ResolversParentTypes['FlightLocation']> = ResolversObject<{
  dateTime?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  locationCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  terminal?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type FlightV3Resolvers<ContextType = any, ParentType extends ResolversParentTypes['FlightV3'] = ResolversParentTypes['FlightV3']> = ResolversObject<{
  destination?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  origin?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type FoodResolvers<ContextType = any, ParentType extends ResolversParentTypes['Food'] = ResolversParentTypes['Food']> = ResolversObject<{
  foodType?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isChargeable?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
}>;

export interface JsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['JSON'], any> {
  name: 'JSON';
}

export type LocationDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['LocationData'] = ResolversParentTypes['LocationData']> = ResolversObject<{
  airportName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cityCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cityName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  countryCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  timeZone?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  type?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export interface LocationDataJsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['LocationDataJson'], any> {
  name: 'LocationDataJson';
}

export type OfferSkuResolvers<ContextType = any, ParentType extends ResolversParentTypes['OfferSKU'] = ResolversParentTypes['OfferSKU']> = ResolversObject<{
  SKUCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  SKUId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  SKUName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  cabinClass?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  prices?: Resolver<ResolversTypes['SKUPrices'], ParentType, ContextType>;
  restrictions?: Resolver<Array<Maybe<ResolversTypes['String']>>, ParentType, ContextType>;
  seatsLeft?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  services?: Resolver<Array<ResolversTypes['SKUService']>, ParentType, ContextType>;
}>;

export type PassengerResolvers<ContextType = any, ParentType extends ResolversParentTypes['Passenger'] = ResolversParentTypes['Passenger']> = ResolversObject<{
  SKUs?: Resolver<Array<ResolversTypes['SKU']>, ParentType, ContextType>;
  availableServices?: Resolver<Maybe<ResolversTypes['AvailableService']>, ParentType, ContextType>;
  firstName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  lastName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  segments?: Resolver<Array<ResolversTypes['Segment']>, ParentType, ContextType>;
  type?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export interface PassengerJsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['PassengerJSON'], any> {
  name: 'PassengerJSON';
}

export interface PassengerServiceJsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['PassengerServiceJSON'], any> {
  name: 'PassengerServiceJSON';
}

export type PassengerV2Resolvers<ContextType = any, ParentType extends ResolversParentTypes['PassengerV2'] = ResolversParentTypes['PassengerV2']> = ResolversObject<{
  firstName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  lastName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  type?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type PolicyDetailsResolvers<ContextType = any, ParentType extends ResolversParentTypes['PolicyDetails'] = ResolversParentTypes['PolicyDetails']> = ResolversObject<{
  qualifier?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  type?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  unit?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  value?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type PowerResolvers<ContextType = any, ParentType extends ResolversParentTypes['Power'] = ResolversParentTypes['Power']> = ResolversObject<{
  isChargeable?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  powerType?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type PriceResolvers<ContextType = any, ParentType extends ResolversParentTypes['Price'] = ResolversParentTypes['Price']> = ResolversObject<{
  totalPrices?: Resolver<Maybe<Array<ResolversTypes['PriceDetail']>>, ParentType, ContextType>;
  unitPrices?: Resolver<Maybe<Array<ResolversTypes['UnitPrice']>>, ParentType, ContextType>;
}>;

export type PriceDetailResolvers<ContextType = any, ParentType extends ResolversParentTypes['PriceDetail'] = ResolversParentTypes['PriceDetail']> = ResolversObject<{
  baseAmount?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  baseAmountDetails?: Resolver<Maybe<Array<ResolversTypes['Surcharge']>>, ParentType, ContextType>;
  currencyCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  discount?: Resolver<Maybe<ResolversTypes['Discount']>, ParentType, ContextType>;
  fees?: Resolver<Maybe<Array<ResolversTypes['Fee']>>, ParentType, ContextType>;
  surcharges?: Resolver<Maybe<Array<ResolversTypes['Surcharge']>>, ParentType, ContextType>;
  taxes?: Resolver<Maybe<Array<ResolversTypes['Tax']>>, ParentType, ContextType>;
  totalAmount?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  totalFees?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  totalSurcharges?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  totalTaxes?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
}>;

export type QueryResolvers<ContextType = any, ParentType extends ResolversParentTypes['Query'] = ResolversParentTypes['Query']> = ResolversObject<{
  getServicesCatalogue?: Resolver<ResolversTypes['Response'], ParentType, ContextType, RequireFields<QueryGetServicesCatalogueArgs, 'checkoutId'>>;
  getServicesCatalogueByOrderId?: Resolver<ResolversTypes['Response'], ParentType, ContextType, RequireFields<QueryGetServicesCatalogueByOrderIdArgs, 'orderId'>>;
}>;

export type ResponseResolvers<ContextType = any, ParentType extends ResolversParentTypes['Response'] = ResolversParentTypes['Response']> = ResolversObject<{
  clientFactToken?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  connections?: Resolver<Array<ResolversTypes['Connection']>, ParentType, ContextType>;
  datalist?: Resolver<ResolversTypes['DataList'], ParentType, ContextType>;
  flights?: Resolver<Maybe<Array<ResolversTypes['FlightV3']>>, ParentType, ContextType>;
  passengers?: Resolver<Maybe<ResolversTypes['PassengerJSON']>, ParentType, ContextType>;
  passengersV3?: Resolver<Maybe<Array<ResolversTypes['PassengerV2']>>, ParentType, ContextType>;
  serviceTypes?: Resolver<Array<ResolversTypes['ServiceType']>, ParentType, ContextType>;
  system?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type SkuResolvers<ContextType = any, ParentType extends ResolversParentTypes['SKU'] = ResolversParentTypes['SKU']> = ResolversObject<{
  code?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  ignoredFlightsIfBoundLevel?: Resolver<Array<ResolversTypes['String']>, ParentType, ContextType>;
  level?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  oncePerPassengerPerFlight?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  price?: Resolver<Maybe<ResolversTypes['Price']>, ParentType, ContextType>;
  quota?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  quotaStatus?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  serviceCapping?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  serviceCategory?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  serviceRanking?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  typeLevel?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  unitCapping?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  unitRanking?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  unitType?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type SkuPriceDetailResolvers<ContextType = any, ParentType extends ResolversParentTypes['SKUPriceDetail'] = ResolversParentTypes['SKUPriceDetail']> = ResolversObject<{
  baseAmount?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  curCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  taxSummary?: Resolver<Array<ResolversTypes['TaxSummary']>, ParentType, ContextType>;
  totalAmount?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  totalTaxAmount?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
}>;

export type SkuPricesResolvers<ContextType = any, ParentType extends ResolversParentTypes['SKUPrices'] = ResolversParentTypes['SKUPrices']> = ResolversObject<{
  totalPrices?: Resolver<Array<ResolversTypes['SKUTotalPrice']>, ParentType, ContextType>;
  unitPrices?: Resolver<Array<ResolversTypes['SKUUnitPrice']>, ParentType, ContextType>;
}>;

export type SkuServiceResolvers<ContextType = any, ParentType extends ResolversParentTypes['SKUService'] = ResolversParentTypes['SKUService']> = ResolversObject<{
  flightId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  services?: Resolver<Array<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type SkuTotalPriceResolvers<ContextType = any, ParentType extends ResolversParentTypes['SKUTotalPrice'] = ResolversParentTypes['SKUTotalPrice']> = ResolversObject<{
  baseAmount?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  curCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  taxSummary?: Resolver<Array<ResolversTypes['TaxSummary']>, ParentType, ContextType>;
  totalAmount?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  totalTaxAmount?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
}>;

export type SkuUnitPriceResolvers<ContextType = any, ParentType extends ResolversParentTypes['SKUUnitPrice'] = ResolversParentTypes['SKUUnitPrice']> = ResolversObject<{
  paxID?: Resolver<Array<Maybe<ResolversTypes['String']>>, ParentType, ContextType>;
  prices?: Resolver<ResolversTypes['SKUPriceDetail'], ParentType, ContextType>;
}>;

export type SeatResolvers<ContextType = any, ParentType extends ResolversParentTypes['Seat'] = ResolversParentTypes['Seat']> = ResolversObject<{
  legSpace?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  legSpaceDecimalPlace?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  rowLayout?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  spaceUnit?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  tilt?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type SegmentResolvers<ContextType = any, ParentType extends ResolversParentTypes['Segment'] = ResolversParentTypes['Segment']> = ResolversObject<{
  SKUs?: Resolver<Array<ResolversTypes['SKU']>, ParentType, ContextType>;
  flightId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export interface SegmentJsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['SegmentJSON'], any> {
  name: 'SegmentJSON';
}

export type ServiceResolvers<ContextType = any, ParentType extends ResolversParentTypes['Service'] = ResolversParentTypes['Service']> = ResolversObject<{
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
}>;

export type ServiceDescriptionResolvers<ContextType = any, ParentType extends ResolversParentTypes['ServiceDescription'] = ResolversParentTypes['ServiceDescription']> = ResolversObject<{
  baggageCharacteristics?: Resolver<Array<ResolversTypes['BaggageCharacteristics']>, ParentType, ContextType>;
  quantity?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  type?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export interface ServiceJsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['ServiceJSON'], any> {
  name: 'ServiceJSON';
}

export type ServiceTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['ServiceType'] = ResolversParentTypes['ServiceType']> = ResolversObject<{
  categoryTypes?: Resolver<Maybe<Array<ResolversTypes['String']>>, ParentType, ContextType>;
  unitLevel?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  unitType?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type SurchargeResolvers<ContextType = any, ParentType extends ResolversParentTypes['Surcharge'] = ResolversParentTypes['Surcharge']> = ResolversObject<{
  currencyCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  value?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
}>;

export type TaxResolvers<ContextType = any, ParentType extends ResolversParentTypes['Tax'] = ResolversParentTypes['Tax']> = ResolversObject<{
  currencyCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  value?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
}>;

export type TaxDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['TaxData'] = ResolversParentTypes['TaxData']> = ResolversObject<{
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export interface TaxDataJsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['TaxDataJson'], any> {
  name: 'TaxDataJson';
}

export type TaxSummaryResolvers<ContextType = any, ParentType extends ResolversParentTypes['TaxSummary'] = ResolversParentTypes['TaxSummary']> = ResolversObject<{
  amount?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  taxCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  taxName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
}>;

export type UnitResolvers<ContextType = any, ParentType extends ResolversParentTypes['Unit'] = ResolversParentTypes['Unit']> = ResolversObject<{
  bound?: Resolver<Array<ResolversTypes['SKU']>, ParentType, ContextType>;
  segments?: Resolver<Maybe<ResolversTypes['SegmentJSON']>, ParentType, ContextType>;
  unitCapping?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  unitRanking?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  unitType?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type UnitPriceResolvers<ContextType = any, ParentType extends ResolversParentTypes['UnitPrice'] = ResolversParentTypes['UnitPrice']> = ResolversObject<{
  flightIds?: Resolver<Maybe<Array<ResolversTypes['String']>>, ParentType, ContextType>;
  prices?: Resolver<Array<ResolversTypes['PriceDetail']>, ParentType, ContextType>;
  travelerIds?: Resolver<Maybe<Array<ResolversTypes['String']>>, ParentType, ContextType>;
}>;

export interface UnitTypeJsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['UnitTypeJSON'], any> {
  name: 'UnitTypeJSON';
}

export type WifiResolvers<ContextType = any, ParentType extends ResolversParentTypes['Wifi'] = ResolversParentTypes['Wifi']> = ResolversObject<{
  isChargeable?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  wifiCoverage?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
}>;

export type Resolvers<ContextType = any> = ResolversObject<{
  AircraftData?: AircraftDataResolvers<ContextType>;
  AircraftDataJson?: GraphQLScalarType;
  AirlineData?: AirlineDataResolvers<ContextType>;
  AirlineDataJson?: GraphQLScalarType;
  AvailableService?: AvailableServiceResolvers<ContextType>;
  BaggageCharacteristics?: BaggageCharacteristicsResolvers<ContextType>;
  Beverage?: BeverageResolvers<ContextType>;
  Connection?: ConnectionResolvers<ContextType>;
  CountryData?: CountryDataResolvers<ContextType>;
  CountryDataJson?: GraphQLScalarType;
  CurrencyData?: CurrencyDataResolvers<ContextType>;
  CurrencyDataJson?: GraphQLScalarType;
  DataList?: DataListResolvers<ContextType>;
  Discount?: DiscountResolvers<ContextType>;
  Entertainment?: EntertainmentResolvers<ContextType>;
  Fee?: FeeResolvers<ContextType>;
  FlightData?: FlightDataResolvers<ContextType>;
  FlightDataJson?: GraphQLScalarType;
  FlightLocation?: FlightLocationResolvers<ContextType>;
  FlightV3?: FlightV3Resolvers<ContextType>;
  Food?: FoodResolvers<ContextType>;
  JSON?: GraphQLScalarType;
  LocationData?: LocationDataResolvers<ContextType>;
  LocationDataJson?: GraphQLScalarType;
  OfferSKU?: OfferSkuResolvers<ContextType>;
  Passenger?: PassengerResolvers<ContextType>;
  PassengerJSON?: GraphQLScalarType;
  PassengerServiceJSON?: GraphQLScalarType;
  PassengerV2?: PassengerV2Resolvers<ContextType>;
  PolicyDetails?: PolicyDetailsResolvers<ContextType>;
  Power?: PowerResolvers<ContextType>;
  Price?: PriceResolvers<ContextType>;
  PriceDetail?: PriceDetailResolvers<ContextType>;
  Query?: QueryResolvers<ContextType>;
  Response?: ResponseResolvers<ContextType>;
  SKU?: SkuResolvers<ContextType>;
  SKUPriceDetail?: SkuPriceDetailResolvers<ContextType>;
  SKUPrices?: SkuPricesResolvers<ContextType>;
  SKUService?: SkuServiceResolvers<ContextType>;
  SKUTotalPrice?: SkuTotalPriceResolvers<ContextType>;
  SKUUnitPrice?: SkuUnitPriceResolvers<ContextType>;
  Seat?: SeatResolvers<ContextType>;
  Segment?: SegmentResolvers<ContextType>;
  SegmentJSON?: GraphQLScalarType;
  Service?: ServiceResolvers<ContextType>;
  ServiceDescription?: ServiceDescriptionResolvers<ContextType>;
  ServiceJSON?: GraphQLScalarType;
  ServiceType?: ServiceTypeResolvers<ContextType>;
  Surcharge?: SurchargeResolvers<ContextType>;
  Tax?: TaxResolvers<ContextType>;
  TaxData?: TaxDataResolvers<ContextType>;
  TaxDataJson?: GraphQLScalarType;
  TaxSummary?: TaxSummaryResolvers<ContextType>;
  Unit?: UnitResolvers<ContextType>;
  UnitPrice?: UnitPriceResolvers<ContextType>;
  UnitTypeJSON?: GraphQLScalarType;
  Wifi?: WifiResolvers<ContextType>;
}>;

