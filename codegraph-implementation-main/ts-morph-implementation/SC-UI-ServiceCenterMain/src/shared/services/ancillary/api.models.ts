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
  JSON: { input: Record<string, any>; output: Record<string, any>; }
  /** The `JSON` scalar type represents JSON values as specified by [ECMA-404](http://www.ecma-international.org/publications/files/ECMA-ST/ECMA-404.pdf). */
  ServiceJSON: { input: Record<string, Service>; output: Record<string, Service>; }
  LocationDataJson: { input: Record<string, LocationData>; output: Record<string, LocationData>; }
  FlightDataJson: { input: Record<string, FlightData>; output: Record<string, FlightData>; }
  CurrencyDataJson: { input: Record<string, CurrencyData>; output: Record<string, CurrencyData>; }
  AirlineDataJson: { input: Record<string, AirlineData>; output: Record<string, AirlineData>; }
  CountryDataJson: { input: Record<string, CountryData>; output: Record<string, CountryData>; }
  AircraftDataJson: { input: Record<string, AircraftData>; output: Record<string, AircraftData>; }
  TaxDataJson: { input: Record<string, TaxData>; output: Record<string, TaxData>; }
  PassengerServiceJSON: { input: Record<string, Record<string, Unit>>; output: Record<string, Record<string, Unit>>; }
  UnitTypeJSON: { input: Record<string, Unit>; output: Record<string, Unit>; }
  SegmentJSON: { input: Record<string, Array<SKU>>; output: Record<string, Array<SKU>>; }
  PassengerJSON: { input: Record<string, PassengerV2>; output: Record<string, PassengerV2>; }
  _FieldSet: { input: any; output: any; }
  _Any: { input: any; output: any; }
};

export type ServiceQueryParams = {
  promotionCode?: InputMaybe<Scalars['String']['input']>;
  promotionAirlineCode?: InputMaybe<Scalars['String']['input']>;
  lastName?: InputMaybe<Scalars['String']['input']>;
};

export type OrderMetadata = {
  flights: Array<OrderFlight>;
};

export type OrderFlight = {
  departure: Scalars['String']['input'];
  arrival: Scalars['String']['input'];
  flightIds: Array<Scalars['String']['input']>;
};

export type Query = {
  __typename?: 'Query';
  getServicesCatalogue: Response;
  getServicesCatalogueByOrderId: Response;
  _service: _Service;
};


export type QueryGetServicesCatalogueArgs = {
  checkoutId: Scalars['String']['input'];
  params?: InputMaybe<ServiceQueryParams>;
};


export type QueryGetServicesCatalogueByOrderIdArgs = {
  orderId: Scalars['String']['input'];
  params?: InputMaybe<ServiceQueryParams>;
  orderMeta?: InputMaybe<OrderMetadata>;
};

export type Response = {
  __typename?: 'Response';
  system?: Maybe<Scalars['String']['output']>;
  clientFactToken?: Maybe<Scalars['String']['output']>;
  connections: Array<Connection>;
  passengers?: Maybe<Scalars['PassengerJSON']['output']>;
  passengersV3?: Maybe<Array<PassengerV2>>;
  flights?: Maybe<Array<FlightV3>>;
  serviceTypes: Array<ServiceType>;
  datalist: DataList;
};

export type ServiceType = {
  __typename?: 'ServiceType';
  unitType: Scalars['String']['output'];
  unitLevel: Scalars['String']['output'];
  categoryTypes?: Maybe<Array<Scalars['String']['output']>>;
};

export type Connection = {
  __typename?: 'Connection';
  origin: Scalars['String']['output'];
  destination: Scalars['String']['output'];
  passengers?: Maybe<Array<Passenger>>;
  passengersV2?: Maybe<Scalars['PassengerServiceJSON']['output']>;
};

export type Passenger = {
  __typename?: 'Passenger';
  id: Scalars['String']['output'];
  firstName?: Maybe<Scalars['String']['output']>;
  lastName?: Maybe<Scalars['String']['output']>;
  type: Scalars['String']['output'];
  availableServices?: Maybe<AvailableService>;
  SKUs: Array<Sku>;
  serviceBundles?: Maybe<Array<Maybe<ServiceBundles>>>;
  segments: Array<Segment>;
};

export type AvailableService = {
  __typename?: 'AvailableService';
  services?: Maybe<Scalars['ServiceJSON']['output']>;
  SKU?: Maybe<OfferSku>;
};

export type Sku = {
  __typename?: 'SKU';
  id: Scalars['String']['output'];
  name: Scalars['String']['output'];
  unitType?: Maybe<Scalars['String']['output']>;
  serviceCategory: Scalars['String']['output'];
  unitCapping?: Maybe<Scalars['Int']['output']>;
  unitRanking?: Maybe<Scalars['Int']['output']>;
  serviceCapping: Scalars['Int']['output'];
  serviceRanking: Scalars['Int']['output'];
  quotaStatus?: Maybe<Scalars['String']['output']>;
  quota?: Maybe<Scalars['Int']['output']>;
  oncePerPassengerPerFlight?: Maybe<Scalars['Boolean']['output']>;
  price?: Maybe<Price>;
  level: Scalars['String']['output'];
  typeLevel: Scalars['String']['output'];
  ignoredFlightsIfBoundLevel: Array<Scalars['String']['output']>;
  code: Scalars['String']['output'];
};

export type Segment = {
  __typename?: 'Segment';
  flightId: Scalars['String']['output'];
  SKUs: Array<Sku>;
  serviceBundles?: Maybe<Array<Maybe<ServiceBundles>>>;
};

export type ServiceBundles = {
  __typename?: 'ServiceBundles';
  id?: Maybe<Scalars['String']['output']>;
  travelerId?: Maybe<Scalars['String']['output']>;
  flightIds?: Maybe<Array<Scalars['String']['output']>>;
  code?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  products?: Maybe<Array<BundleProduct>>;
  quotaStatus?: Maybe<Scalars['String']['output']>;
  prices?: Maybe<Price>;
};

export type BundleProduct = {
  __typename?: 'BundleProduct';
  id: Scalars['String']['output'];
  flightId?: Maybe<Scalars['String']['output']>;
  productType: Scalars['String']['output'];
  descriptions: Array<ProductDescriptions>;
  quota?: Maybe<Scalars['Int']['output']>;
  quotaStatus?: Maybe<Scalars['String']['output']>;
  bundleSku?: Maybe<BundleSku>;
};

export type BundleSku = {
  __typename?: 'BundleSKU';
  name: Scalars['String']['output'];
  unitType?: Maybe<Scalars['String']['output']>;
  serviceCategory: Scalars['String']['output'];
  unitCapping?: Maybe<Scalars['Int']['output']>;
  unitRanking?: Maybe<Scalars['Int']['output']>;
  serviceCapping?: Maybe<Scalars['Int']['output']>;
  serviceRanking?: Maybe<Scalars['Int']['output']>;
  level: Scalars['String']['output'];
  typeLevel: Scalars['String']['output'];
  code: Scalars['String']['output'];
};

export type ProductDescriptions = {
  __typename?: 'ProductDescriptions';
  type: Scalars['String']['output'];
  content: Scalars['String']['output'];
};

export type Price = {
  __typename?: 'Price';
  unitPrices?: Maybe<Array<UnitPrice>>;
  totalPrices?: Maybe<Array<PriceDetail>>;
};

export type UnitPrice = {
  __typename?: 'UnitPrice';
  travelerIds?: Maybe<Array<Scalars['String']['output']>>;
  flightIds?: Maybe<Array<Scalars['String']['output']>>;
  prices: Array<PriceDetail>;
};

export type PriceDetail = {
  __typename?: 'PriceDetail';
  baseAmount?: Maybe<Scalars['Float']['output']>;
  totalAmount: Scalars['Float']['output'];
  currencyCode: Scalars['String']['output'];
  baseAmountDetails?: Maybe<Array<Surcharge>>;
  taxes?: Maybe<Array<Tax>>;
  totalTaxes: Scalars['Float']['output'];
  surcharges?: Maybe<Array<Surcharge>>;
  totalSurcharges?: Maybe<Scalars['Float']['output']>;
  fees?: Maybe<Array<Fee>>;
  totalFees?: Maybe<Scalars['Float']['output']>;
  discount?: Maybe<Discount>;
};

export type Discount = {
  __typename?: 'Discount';
  originalTotal?: Maybe<Scalars['Float']['output']>;
  originalBase?: Maybe<Scalars['Float']['output']>;
  originalTotalTaxes?: Maybe<Scalars['Float']['output']>;
  discountCode?: Maybe<Scalars['String']['output']>;
  discountCodes?: Maybe<Array<Scalars['String']['output']>>;
};

export type Tax = {
  __typename?: 'Tax';
  value: Scalars['Float']['output'];
  currencyCode: Scalars['String']['output'];
};

export type Surcharge = {
  __typename?: 'Surcharge';
  value: Scalars['Float']['output'];
  currencyCode: Scalars['String']['output'];
};

export type Fee = {
  __typename?: 'Fee';
  value: Scalars['Float']['output'];
  currencyCode: Scalars['String']['output'];
};

export type OfferSku = {
  __typename?: 'OfferSKU';
  SKUId: Scalars['String']['output'];
  SKUCode: Scalars['String']['output'];
  SKUName: Scalars['String']['output'];
  cabinClass: Scalars['String']['output'];
  seatsLeft: Scalars['Int']['output'];
  prices: SkuPrices;
  services: Array<SkuService>;
  restrictions: Array<Maybe<Scalars['String']['output']>>;
};

export type SkuPrices = {
  __typename?: 'SKUPrices';
  unitPrices: Array<SkuUnitPrice>;
  totalPrices: Array<SkuTotalPrice>;
};

export type SkuUnitPrice = {
  __typename?: 'SKUUnitPrice';
  paxID: Array<Maybe<Scalars['String']['output']>>;
  prices: SkuPriceDetail;
};

export type SkuPriceDetail = {
  __typename?: 'SKUPriceDetail';
  baseAmount: Scalars['Float']['output'];
  totalAmount: Scalars['Float']['output'];
  curCode: Scalars['String']['output'];
  totalTaxAmount: Scalars['Float']['output'];
  taxSummary: Array<TaxSummary>;
};

export type SkuTotalPrice = {
  __typename?: 'SKUTotalPrice';
  baseAmount: Scalars['Float']['output'];
  totalAmount: Scalars['Float']['output'];
  curCode: Scalars['String']['output'];
  totalTaxAmount: Scalars['Float']['output'];
  taxSummary: Array<TaxSummary>;
};

export type TaxSummary = {
  __typename?: 'TaxSummary';
  amount: Scalars['Float']['output'];
  taxCode: Scalars['String']['output'];
  taxName: Scalars['String']['output'];
};

export type SkuService = {
  __typename?: 'SKUService';
  services: Array<Scalars['String']['output']>;
  flightId: Scalars['String']['output'];
};

export type Service = {
  __typename?: 'Service';
  serviceCode: Scalars['String']['output'];
  serviceDescription: Array<ServiceDescription>;
  serviceType: Scalars['String']['output'];
  isAmentity: Scalars['Boolean']['output'];
  power?: Maybe<Power>;
  seat?: Maybe<Seat>;
  wifi?: Maybe<Wifi>;
  entertainments?: Maybe<Array<Maybe<Entertainment>>>;
  food?: Maybe<Food>;
  beverage?: Maybe<Beverage>;
};

export type ServiceDescription = {
  __typename?: 'ServiceDescription';
  type: Scalars['String']['output'];
  quantity: Scalars['Int']['output'];
  baggageCharacteristics: Array<BaggageCharacteristics>;
};

export type BaggageCharacteristics = {
  __typename?: 'BaggageCharacteristics';
  description: Scalars['String']['output'];
  policyDetails: Array<PolicyDetails>;
};

export type PolicyDetails = {
  __typename?: 'PolicyDetails';
  type: Scalars['String']['output'];
  qualifier: Scalars['String']['output'];
  unit: Scalars['String']['output'];
  value: Scalars['String']['output'];
};

export type Entertainment = {
  __typename?: 'Entertainment';
  entertainmentType?: Maybe<Scalars['String']['output']>;
  isChargeable?: Maybe<Scalars['Boolean']['output']>;
};

export type Food = {
  __typename?: 'Food';
  foodType?: Maybe<Scalars['String']['output']>;
  isChargeable?: Maybe<Scalars['Boolean']['output']>;
};

export type Beverage = {
  __typename?: 'Beverage';
  beverageType?: Maybe<Scalars['String']['output']>;
  isChargeable?: Maybe<Scalars['Boolean']['output']>;
};

export type Wifi = {
  __typename?: 'Wifi';
  wifiCoverage?: Maybe<Scalars['String']['output']>;
  isChargeable?: Maybe<Scalars['Boolean']['output']>;
};

export type Power = {
  __typename?: 'Power';
  powerType?: Maybe<Scalars['String']['output']>;
  isChargeable?: Maybe<Scalars['Boolean']['output']>;
};

export type Seat = {
  __typename?: 'Seat';
  legSpace?: Maybe<Scalars['Int']['output']>;
  spaceUnit?: Maybe<Scalars['String']['output']>;
  tilt?: Maybe<Scalars['String']['output']>;
  rowLayout?: Maybe<Scalars['String']['output']>;
  legSpaceDecimalPlace?: Maybe<Scalars['Int']['output']>;
};

export type DataList = {
  __typename?: 'DataList';
  location?: Maybe<Scalars['LocationDataJson']['output']>;
  flights?: Maybe<Scalars['FlightDataJson']['output']>;
  currency?: Maybe<Scalars['CurrencyDataJson']['output']>;
  airline?: Maybe<Scalars['AirlineDataJson']['output']>;
  country?: Maybe<Scalars['CountryDataJson']['output']>;
  aircraft?: Maybe<Scalars['AircraftDataJson']['output']>;
  tax?: Maybe<Scalars['TaxDataJson']['output']>;
};

export type LocationData = {
  __typename?: 'LocationData';
  type?: Maybe<Scalars['String']['output']>;
  airportName?: Maybe<Scalars['String']['output']>;
  cityName?: Maybe<Scalars['String']['output']>;
  cityCode?: Maybe<Scalars['String']['output']>;
  countryCode?: Maybe<Scalars['String']['output']>;
  timeZone?: Maybe<Scalars['String']['output']>;
};

export type FlightData = {
  __typename?: 'FlightData';
  marketingAirlineCode?: Maybe<Scalars['String']['output']>;
  marketingFlightNumber?: Maybe<Scalars['String']['output']>;
  operatingAirlineCode?: Maybe<Scalars['String']['output']>;
  operatingAirlineName?: Maybe<Scalars['String']['output']>;
  operatingAirlineFlightNumber?: Maybe<Scalars['String']['output']>;
  departure?: Maybe<FlightLocation>;
  arrival?: Maybe<FlightLocation>;
  aircraftCode?: Maybe<Scalars['String']['output']>;
  duration?: Maybe<Scalars['Int']['output']>;
  isOpenSegment?: Maybe<Scalars['Boolean']['output']>;
  isSecureFlight?: Maybe<Scalars['Boolean']['output']>;
};

export type FlightLocation = {
  __typename?: 'FlightLocation';
  locationCode?: Maybe<Scalars['String']['output']>;
  dateTime?: Maybe<Scalars['String']['output']>;
  terminal?: Maybe<Scalars['String']['output']>;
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

export type CurrencyData = {
  __typename?: 'CurrencyData';
  name?: Maybe<Scalars['String']['output']>;
  decimalPlaces?: Maybe<Scalars['Int']['output']>;
};

export type PassengerV2 = {
  __typename?: 'PassengerV2';
  id: Scalars['String']['output'];
  title?: Maybe<Scalars['String']['output']>;
  firstName?: Maybe<Scalars['String']['output']>;
  lastName?: Maybe<Scalars['String']['output']>;
  type: Scalars['String']['output'];
};

export type Unit = {
  __typename?: 'Unit';
  unitType?: Maybe<Scalars['String']['output']>;
  unitCapping: Scalars['Int']['output'];
  unitRanking: Scalars['Int']['output'];
  bound: Array<Sku>;
  segments?: Maybe<Scalars['SegmentJSON']['output']>;
};

export type FlightV3 = {
  __typename?: 'FlightV3';
  id: Scalars['String']['output'];
  origin: Scalars['String']['output'];
  destination: Scalars['String']['output'];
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





/** Mapping between all available schema types and the resolvers types */
export type ResolversTypes = {
  ServiceQueryParams: ServiceQueryParams;
  OrderMetadata: OrderMetadata;
  OrderFlight: OrderFlight;
  Query: ResolverTypeWrapper<Record<PropertyKey, never>>;
  JSON: ResolverTypeWrapper<Scalars['JSON']['output']>;
  ServiceJSON: ResolverTypeWrapper<Scalars['ServiceJSON']['output']>;
  LocationDataJson: ResolverTypeWrapper<Scalars['LocationDataJson']['output']>;
  FlightDataJson: ResolverTypeWrapper<Scalars['FlightDataJson']['output']>;
  CurrencyDataJson: ResolverTypeWrapper<Scalars['CurrencyDataJson']['output']>;
  AirlineDataJson: ResolverTypeWrapper<Scalars['AirlineDataJson']['output']>;
  CountryDataJson: ResolverTypeWrapper<Scalars['CountryDataJson']['output']>;
  AircraftDataJson: ResolverTypeWrapper<Scalars['AircraftDataJson']['output']>;
  TaxDataJson: ResolverTypeWrapper<Scalars['TaxDataJson']['output']>;
  PassengerServiceJSON: ResolverTypeWrapper<Scalars['PassengerServiceJSON']['output']>;
  UnitTypeJSON: ResolverTypeWrapper<Scalars['UnitTypeJSON']['output']>;
  SegmentJSON: ResolverTypeWrapper<Scalars['SegmentJSON']['output']>;
  PassengerJSON: ResolverTypeWrapper<Scalars['PassengerJSON']['output']>;
  Response: ResolverTypeWrapper<Response>;
  ServiceType: ResolverTypeWrapper<ServiceType>;
  Connection: ResolverTypeWrapper<Connection>;
  Passenger: ResolverTypeWrapper<Passenger>;
  AvailableService: ResolverTypeWrapper<AvailableService>;
  SKU: ResolverTypeWrapper<Sku>;
  Int: ResolverTypeWrapper<Scalars['Int']['output']>;
  Segment: ResolverTypeWrapper<Segment>;
  ServiceBundles: ResolverTypeWrapper<ServiceBundles>;
  BundleProduct: ResolverTypeWrapper<BundleProduct>;
  BundleSKU: ResolverTypeWrapper<BundleSku>;
  ProductDescriptions: ResolverTypeWrapper<ProductDescriptions>;
  Price: ResolverTypeWrapper<Price>;
  UnitPrice: ResolverTypeWrapper<UnitPrice>;
  PriceDetail: ResolverTypeWrapper<PriceDetail>;
  Float: ResolverTypeWrapper<Scalars['Float']['output']>;
  Discount: ResolverTypeWrapper<Discount>;
  Tax: ResolverTypeWrapper<Tax>;
  Surcharge: ResolverTypeWrapper<Surcharge>;
  Fee: ResolverTypeWrapper<Fee>;
  OfferSKU: ResolverTypeWrapper<OfferSku>;
  SKUPrices: ResolverTypeWrapper<SkuPrices>;
  SKUUnitPrice: ResolverTypeWrapper<SkuUnitPrice>;
  SKUPriceDetail: ResolverTypeWrapper<SkuPriceDetail>;
  SKUTotalPrice: ResolverTypeWrapper<SkuTotalPrice>;
  TaxSummary: ResolverTypeWrapper<TaxSummary>;
  SKUService: ResolverTypeWrapper<SkuService>;
  Service: ResolverTypeWrapper<Service>;
  ServiceDescription: ResolverTypeWrapper<ServiceDescription>;
  BaggageCharacteristics: ResolverTypeWrapper<BaggageCharacteristics>;
  PolicyDetails: ResolverTypeWrapper<PolicyDetails>;
  Entertainment: ResolverTypeWrapper<Entertainment>;
  Food: ResolverTypeWrapper<Food>;
  Beverage: ResolverTypeWrapper<Beverage>;
  Wifi: ResolverTypeWrapper<Wifi>;
  Power: ResolverTypeWrapper<Power>;
  Seat: ResolverTypeWrapper<Seat>;
  DataList: ResolverTypeWrapper<DataList>;
  LocationData: ResolverTypeWrapper<LocationData>;
  FlightData: ResolverTypeWrapper<FlightData>;
  FlightLocation: ResolverTypeWrapper<FlightLocation>;
  CountryData: ResolverTypeWrapper<CountryData>;
  AirlineData: ResolverTypeWrapper<AirlineData>;
  AircraftData: ResolverTypeWrapper<AircraftData>;
  TaxData: ResolverTypeWrapper<TaxData>;
  CurrencyData: ResolverTypeWrapper<CurrencyData>;
  PassengerV2: ResolverTypeWrapper<PassengerV2>;
  Unit: ResolverTypeWrapper<Unit>;
  FlightV3: ResolverTypeWrapper<FlightV3>;
  _FieldSet: ResolverTypeWrapper<Scalars['_FieldSet']['output']>;
  _Any: ResolverTypeWrapper<Scalars['_Any']['output']>;
  _Service: ResolverTypeWrapper<_Service>;
  Boolean: ResolverTypeWrapper<Scalars['Boolean']['output']>;
  String: ResolverTypeWrapper<Scalars['String']['output']>;
};

/** Mapping between all available schema types and the resolvers parents */
export type ResolversParentTypes = {
  ServiceQueryParams: ServiceQueryParams;
  OrderMetadata: OrderMetadata;
  OrderFlight: OrderFlight;
  Query: Record<PropertyKey, never>;
  JSON: Scalars['JSON']['output'];
  ServiceJSON: Scalars['ServiceJSON']['output'];
  LocationDataJson: Scalars['LocationDataJson']['output'];
  FlightDataJson: Scalars['FlightDataJson']['output'];
  CurrencyDataJson: Scalars['CurrencyDataJson']['output'];
  AirlineDataJson: Scalars['AirlineDataJson']['output'];
  CountryDataJson: Scalars['CountryDataJson']['output'];
  AircraftDataJson: Scalars['AircraftDataJson']['output'];
  TaxDataJson: Scalars['TaxDataJson']['output'];
  PassengerServiceJSON: Scalars['PassengerServiceJSON']['output'];
  UnitTypeJSON: Scalars['UnitTypeJSON']['output'];
  SegmentJSON: Scalars['SegmentJSON']['output'];
  PassengerJSON: Scalars['PassengerJSON']['output'];
  Response: Response;
  ServiceType: ServiceType;
  Connection: Connection;
  Passenger: Passenger;
  AvailableService: AvailableService;
  SKU: Sku;
  Int: Scalars['Int']['output'];
  Segment: Segment;
  ServiceBundles: ServiceBundles;
  BundleProduct: BundleProduct;
  BundleSKU: BundleSku;
  ProductDescriptions: ProductDescriptions;
  Price: Price;
  UnitPrice: UnitPrice;
  PriceDetail: PriceDetail;
  Float: Scalars['Float']['output'];
  Discount: Discount;
  Tax: Tax;
  Surcharge: Surcharge;
  Fee: Fee;
  OfferSKU: OfferSku;
  SKUPrices: SkuPrices;
  SKUUnitPrice: SkuUnitPrice;
  SKUPriceDetail: SkuPriceDetail;
  SKUTotalPrice: SkuTotalPrice;
  TaxSummary: TaxSummary;
  SKUService: SkuService;
  Service: Service;
  ServiceDescription: ServiceDescription;
  BaggageCharacteristics: BaggageCharacteristics;
  PolicyDetails: PolicyDetails;
  Entertainment: Entertainment;
  Food: Food;
  Beverage: Beverage;
  Wifi: Wifi;
  Power: Power;
  Seat: Seat;
  DataList: DataList;
  LocationData: LocationData;
  FlightData: FlightData;
  FlightLocation: FlightLocation;
  CountryData: CountryData;
  AirlineData: AirlineData;
  AircraftData: AircraftData;
  TaxData: TaxData;
  CurrencyData: CurrencyData;
  PassengerV2: PassengerV2;
  Unit: Unit;
  FlightV3: FlightV3;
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
  getServicesCatalogue?: Resolver<ResolversTypes['Response'], ParentType, ContextType, RequireFields<QueryGetServicesCatalogueArgs, 'checkoutId'>>;
  getServicesCatalogueByOrderId?: Resolver<ResolversTypes['Response'], ParentType, ContextType, RequireFields<QueryGetServicesCatalogueByOrderIdArgs, 'orderId'>>;
  _service?: Resolver<ResolversTypes['_Service'], ParentType, ContextType>;
};

export interface JsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['JSON'], any> {
  name: 'JSON';
}

export interface ServiceJsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['ServiceJSON'], any> {
  name: 'ServiceJSON';
}

export interface LocationDataJsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['LocationDataJson'], any> {
  name: 'LocationDataJson';
}

export interface FlightDataJsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['FlightDataJson'], any> {
  name: 'FlightDataJson';
}

export interface CurrencyDataJsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['CurrencyDataJson'], any> {
  name: 'CurrencyDataJson';
}

export interface AirlineDataJsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['AirlineDataJson'], any> {
  name: 'AirlineDataJson';
}

export interface CountryDataJsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['CountryDataJson'], any> {
  name: 'CountryDataJson';
}

export interface AircraftDataJsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['AircraftDataJson'], any> {
  name: 'AircraftDataJson';
}

export interface TaxDataJsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['TaxDataJson'], any> {
  name: 'TaxDataJson';
}

export interface PassengerServiceJsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['PassengerServiceJSON'], any> {
  name: 'PassengerServiceJSON';
}

export interface UnitTypeJsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['UnitTypeJSON'], any> {
  name: 'UnitTypeJSON';
}

export interface SegmentJsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['SegmentJSON'], any> {
  name: 'SegmentJSON';
}

export interface PassengerJsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['PassengerJSON'], any> {
  name: 'PassengerJSON';
}

export type ResponseResolvers<ContextType = any, ParentType extends ResolversParentTypes['Response'] = ResolversParentTypes['Response']> = {
  system?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  clientFactToken?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  connections?: Resolver<Array<ResolversTypes['Connection']>, ParentType, ContextType>;
  passengers?: Resolver<Maybe<ResolversTypes['PassengerJSON']>, ParentType, ContextType>;
  passengersV3?: Resolver<Maybe<Array<ResolversTypes['PassengerV2']>>, ParentType, ContextType>;
  flights?: Resolver<Maybe<Array<ResolversTypes['FlightV3']>>, ParentType, ContextType>;
  serviceTypes?: Resolver<Array<ResolversTypes['ServiceType']>, ParentType, ContextType>;
  datalist?: Resolver<ResolversTypes['DataList'], ParentType, ContextType>;
};

export type ServiceTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['ServiceType'] = ResolversParentTypes['ServiceType']> = {
  unitType?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  unitLevel?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  categoryTypes?: Resolver<Maybe<Array<ResolversTypes['String']>>, ParentType, ContextType>;
};

export type ConnectionResolvers<ContextType = any, ParentType extends ResolversParentTypes['Connection'] = ResolversParentTypes['Connection']> = {
  origin?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  destination?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  passengers?: Resolver<Maybe<Array<ResolversTypes['Passenger']>>, ParentType, ContextType>;
  passengersV2?: Resolver<Maybe<ResolversTypes['PassengerServiceJSON']>, ParentType, ContextType>;
};

export type PassengerResolvers<ContextType = any, ParentType extends ResolversParentTypes['Passenger'] = ResolversParentTypes['Passenger']> = {
  id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  firstName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  lastName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  type?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  availableServices?: Resolver<Maybe<ResolversTypes['AvailableService']>, ParentType, ContextType>;
  SKUs?: Resolver<Array<ResolversTypes['SKU']>, ParentType, ContextType>;
  serviceBundles?: Resolver<Maybe<Array<Maybe<ResolversTypes['ServiceBundles']>>>, ParentType, ContextType>;
  segments?: Resolver<Array<ResolversTypes['Segment']>, ParentType, ContextType>;
};

export type AvailableServiceResolvers<ContextType = any, ParentType extends ResolversParentTypes['AvailableService'] = ResolversParentTypes['AvailableService']> = {
  services?: Resolver<Maybe<ResolversTypes['ServiceJSON']>, ParentType, ContextType>;
  SKU?: Resolver<Maybe<ResolversTypes['OfferSKU']>, ParentType, ContextType>;
};

export type SkuResolvers<ContextType = any, ParentType extends ResolversParentTypes['SKU'] = ResolversParentTypes['SKU']> = {
  id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  unitType?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  serviceCategory?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  unitCapping?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  unitRanking?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  serviceCapping?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  serviceRanking?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  quotaStatus?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  quota?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  oncePerPassengerPerFlight?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  price?: Resolver<Maybe<ResolversTypes['Price']>, ParentType, ContextType>;
  level?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  typeLevel?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  ignoredFlightsIfBoundLevel?: Resolver<Array<ResolversTypes['String']>, ParentType, ContextType>;
  code?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type SegmentResolvers<ContextType = any, ParentType extends ResolversParentTypes['Segment'] = ResolversParentTypes['Segment']> = {
  flightId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  SKUs?: Resolver<Array<ResolversTypes['SKU']>, ParentType, ContextType>;
  serviceBundles?: Resolver<Maybe<Array<Maybe<ResolversTypes['ServiceBundles']>>>, ParentType, ContextType>;
};

export type ServiceBundlesResolvers<ContextType = any, ParentType extends ResolversParentTypes['ServiceBundles'] = ResolversParentTypes['ServiceBundles']> = {
  id?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  travelerId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  flightIds?: Resolver<Maybe<Array<ResolversTypes['String']>>, ParentType, ContextType>;
  code?: Resolver<Maybe<Array<Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  products?: Resolver<Maybe<Array<ResolversTypes['BundleProduct']>>, ParentType, ContextType>;
  quotaStatus?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  prices?: Resolver<Maybe<ResolversTypes['Price']>, ParentType, ContextType>;
};

export type BundleProductResolvers<ContextType = any, ParentType extends ResolversParentTypes['BundleProduct'] = ResolversParentTypes['BundleProduct']> = {
  id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  flightId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  productType?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  descriptions?: Resolver<Array<ResolversTypes['ProductDescriptions']>, ParentType, ContextType>;
  quota?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  quotaStatus?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  bundleSku?: Resolver<Maybe<ResolversTypes['BundleSKU']>, ParentType, ContextType>;
};

export type BundleSkuResolvers<ContextType = any, ParentType extends ResolversParentTypes['BundleSKU'] = ResolversParentTypes['BundleSKU']> = {
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  unitType?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  serviceCategory?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  unitCapping?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  unitRanking?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  serviceCapping?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  serviceRanking?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  level?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  typeLevel?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  code?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type ProductDescriptionsResolvers<ContextType = any, ParentType extends ResolversParentTypes['ProductDescriptions'] = ResolversParentTypes['ProductDescriptions']> = {
  type?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  content?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type PriceResolvers<ContextType = any, ParentType extends ResolversParentTypes['Price'] = ResolversParentTypes['Price']> = {
  unitPrices?: Resolver<Maybe<Array<ResolversTypes['UnitPrice']>>, ParentType, ContextType>;
  totalPrices?: Resolver<Maybe<Array<ResolversTypes['PriceDetail']>>, ParentType, ContextType>;
};

export type UnitPriceResolvers<ContextType = any, ParentType extends ResolversParentTypes['UnitPrice'] = ResolversParentTypes['UnitPrice']> = {
  travelerIds?: Resolver<Maybe<Array<ResolversTypes['String']>>, ParentType, ContextType>;
  flightIds?: Resolver<Maybe<Array<ResolversTypes['String']>>, ParentType, ContextType>;
  prices?: Resolver<Array<ResolversTypes['PriceDetail']>, ParentType, ContextType>;
};

export type PriceDetailResolvers<ContextType = any, ParentType extends ResolversParentTypes['PriceDetail'] = ResolversParentTypes['PriceDetail']> = {
  baseAmount?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  totalAmount?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  currencyCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  baseAmountDetails?: Resolver<Maybe<Array<ResolversTypes['Surcharge']>>, ParentType, ContextType>;
  taxes?: Resolver<Maybe<Array<ResolversTypes['Tax']>>, ParentType, ContextType>;
  totalTaxes?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  surcharges?: Resolver<Maybe<Array<ResolversTypes['Surcharge']>>, ParentType, ContextType>;
  totalSurcharges?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  fees?: Resolver<Maybe<Array<ResolversTypes['Fee']>>, ParentType, ContextType>;
  totalFees?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  discount?: Resolver<Maybe<ResolversTypes['Discount']>, ParentType, ContextType>;
};

export type DiscountResolvers<ContextType = any, ParentType extends ResolversParentTypes['Discount'] = ResolversParentTypes['Discount']> = {
  originalTotal?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  originalBase?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  originalTotalTaxes?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  discountCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  discountCodes?: Resolver<Maybe<Array<ResolversTypes['String']>>, ParentType, ContextType>;
};

export type TaxResolvers<ContextType = any, ParentType extends ResolversParentTypes['Tax'] = ResolversParentTypes['Tax']> = {
  value?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  currencyCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type SurchargeResolvers<ContextType = any, ParentType extends ResolversParentTypes['Surcharge'] = ResolversParentTypes['Surcharge']> = {
  value?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  currencyCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type FeeResolvers<ContextType = any, ParentType extends ResolversParentTypes['Fee'] = ResolversParentTypes['Fee']> = {
  value?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  currencyCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type OfferSkuResolvers<ContextType = any, ParentType extends ResolversParentTypes['OfferSKU'] = ResolversParentTypes['OfferSKU']> = {
  SKUId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  SKUCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  SKUName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  cabinClass?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  seatsLeft?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  prices?: Resolver<ResolversTypes['SKUPrices'], ParentType, ContextType>;
  services?: Resolver<Array<ResolversTypes['SKUService']>, ParentType, ContextType>;
  restrictions?: Resolver<Array<Maybe<ResolversTypes['String']>>, ParentType, ContextType>;
};

export type SkuPricesResolvers<ContextType = any, ParentType extends ResolversParentTypes['SKUPrices'] = ResolversParentTypes['SKUPrices']> = {
  unitPrices?: Resolver<Array<ResolversTypes['SKUUnitPrice']>, ParentType, ContextType>;
  totalPrices?: Resolver<Array<ResolversTypes['SKUTotalPrice']>, ParentType, ContextType>;
};

export type SkuUnitPriceResolvers<ContextType = any, ParentType extends ResolversParentTypes['SKUUnitPrice'] = ResolversParentTypes['SKUUnitPrice']> = {
  paxID?: Resolver<Array<Maybe<ResolversTypes['String']>>, ParentType, ContextType>;
  prices?: Resolver<ResolversTypes['SKUPriceDetail'], ParentType, ContextType>;
};

export type SkuPriceDetailResolvers<ContextType = any, ParentType extends ResolversParentTypes['SKUPriceDetail'] = ResolversParentTypes['SKUPriceDetail']> = {
  baseAmount?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  totalAmount?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  curCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  totalTaxAmount?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  taxSummary?: Resolver<Array<ResolversTypes['TaxSummary']>, ParentType, ContextType>;
};

export type SkuTotalPriceResolvers<ContextType = any, ParentType extends ResolversParentTypes['SKUTotalPrice'] = ResolversParentTypes['SKUTotalPrice']> = {
  baseAmount?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  totalAmount?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  curCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  totalTaxAmount?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  taxSummary?: Resolver<Array<ResolversTypes['TaxSummary']>, ParentType, ContextType>;
};

export type TaxSummaryResolvers<ContextType = any, ParentType extends ResolversParentTypes['TaxSummary'] = ResolversParentTypes['TaxSummary']> = {
  amount?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  taxCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  taxName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type SkuServiceResolvers<ContextType = any, ParentType extends ResolversParentTypes['SKUService'] = ResolversParentTypes['SKUService']> = {
  services?: Resolver<Array<ResolversTypes['String']>, ParentType, ContextType>;
  flightId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type ServiceResolvers<ContextType = any, ParentType extends ResolversParentTypes['Service'] = ResolversParentTypes['Service']> = {
  serviceCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  serviceDescription?: Resolver<Array<ResolversTypes['ServiceDescription']>, ParentType, ContextType>;
  serviceType?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  isAmentity?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  power?: Resolver<Maybe<ResolversTypes['Power']>, ParentType, ContextType>;
  seat?: Resolver<Maybe<ResolversTypes['Seat']>, ParentType, ContextType>;
  wifi?: Resolver<Maybe<ResolversTypes['Wifi']>, ParentType, ContextType>;
  entertainments?: Resolver<Maybe<Array<Maybe<ResolversTypes['Entertainment']>>>, ParentType, ContextType>;
  food?: Resolver<Maybe<ResolversTypes['Food']>, ParentType, ContextType>;
  beverage?: Resolver<Maybe<ResolversTypes['Beverage']>, ParentType, ContextType>;
};

export type ServiceDescriptionResolvers<ContextType = any, ParentType extends ResolversParentTypes['ServiceDescription'] = ResolversParentTypes['ServiceDescription']> = {
  type?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  quantity?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  baggageCharacteristics?: Resolver<Array<ResolversTypes['BaggageCharacteristics']>, ParentType, ContextType>;
};

export type BaggageCharacteristicsResolvers<ContextType = any, ParentType extends ResolversParentTypes['BaggageCharacteristics'] = ResolversParentTypes['BaggageCharacteristics']> = {
  description?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  policyDetails?: Resolver<Array<ResolversTypes['PolicyDetails']>, ParentType, ContextType>;
};

export type PolicyDetailsResolvers<ContextType = any, ParentType extends ResolversParentTypes['PolicyDetails'] = ResolversParentTypes['PolicyDetails']> = {
  type?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  qualifier?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  unit?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  value?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type EntertainmentResolvers<ContextType = any, ParentType extends ResolversParentTypes['Entertainment'] = ResolversParentTypes['Entertainment']> = {
  entertainmentType?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isChargeable?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
};

export type FoodResolvers<ContextType = any, ParentType extends ResolversParentTypes['Food'] = ResolversParentTypes['Food']> = {
  foodType?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isChargeable?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
};

export type BeverageResolvers<ContextType = any, ParentType extends ResolversParentTypes['Beverage'] = ResolversParentTypes['Beverage']> = {
  beverageType?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isChargeable?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
};

export type WifiResolvers<ContextType = any, ParentType extends ResolversParentTypes['Wifi'] = ResolversParentTypes['Wifi']> = {
  wifiCoverage?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isChargeable?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
};

export type PowerResolvers<ContextType = any, ParentType extends ResolversParentTypes['Power'] = ResolversParentTypes['Power']> = {
  powerType?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isChargeable?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
};

export type SeatResolvers<ContextType = any, ParentType extends ResolversParentTypes['Seat'] = ResolversParentTypes['Seat']> = {
  legSpace?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  spaceUnit?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  tilt?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  rowLayout?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  legSpaceDecimalPlace?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
};

export type DataListResolvers<ContextType = any, ParentType extends ResolversParentTypes['DataList'] = ResolversParentTypes['DataList']> = {
  location?: Resolver<Maybe<ResolversTypes['LocationDataJson']>, ParentType, ContextType>;
  flights?: Resolver<Maybe<ResolversTypes['FlightDataJson']>, ParentType, ContextType>;
  currency?: Resolver<Maybe<ResolversTypes['CurrencyDataJson']>, ParentType, ContextType>;
  airline?: Resolver<Maybe<ResolversTypes['AirlineDataJson']>, ParentType, ContextType>;
  country?: Resolver<Maybe<ResolversTypes['CountryDataJson']>, ParentType, ContextType>;
  aircraft?: Resolver<Maybe<ResolversTypes['AircraftDataJson']>, ParentType, ContextType>;
  tax?: Resolver<Maybe<ResolversTypes['TaxDataJson']>, ParentType, ContextType>;
};

export type LocationDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['LocationData'] = ResolversParentTypes['LocationData']> = {
  type?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  airportName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cityName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cityCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  countryCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  timeZone?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type FlightDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['FlightData'] = ResolversParentTypes['FlightData']> = {
  marketingAirlineCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  marketingFlightNumber?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  operatingAirlineCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  operatingAirlineName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  operatingAirlineFlightNumber?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  departure?: Resolver<Maybe<ResolversTypes['FlightLocation']>, ParentType, ContextType>;
  arrival?: Resolver<Maybe<ResolversTypes['FlightLocation']>, ParentType, ContextType>;
  aircraftCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  duration?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  isOpenSegment?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  isSecureFlight?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
};

export type FlightLocationResolvers<ContextType = any, ParentType extends ResolversParentTypes['FlightLocation'] = ResolversParentTypes['FlightLocation']> = {
  locationCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  dateTime?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  terminal?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type CountryDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['CountryData'] = ResolversParentTypes['CountryData']> = {
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type AirlineDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['AirlineData'] = ResolversParentTypes['AirlineData']> = {
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type AircraftDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['AircraftData'] = ResolversParentTypes['AircraftData']> = {
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type TaxDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['TaxData'] = ResolversParentTypes['TaxData']> = {
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type CurrencyDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['CurrencyData'] = ResolversParentTypes['CurrencyData']> = {
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  decimalPlaces?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
};

export type PassengerV2Resolvers<ContextType = any, ParentType extends ResolversParentTypes['PassengerV2'] = ResolversParentTypes['PassengerV2']> = {
  id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  title?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  firstName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  lastName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  type?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type UnitResolvers<ContextType = any, ParentType extends ResolversParentTypes['Unit'] = ResolversParentTypes['Unit']> = {
  unitType?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  unitCapping?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  unitRanking?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  bound?: Resolver<Array<ResolversTypes['SKU']>, ParentType, ContextType>;
  segments?: Resolver<Maybe<ResolversTypes['SegmentJSON']>, ParentType, ContextType>;
};

export type FlightV3Resolvers<ContextType = any, ParentType extends ResolversParentTypes['FlightV3'] = ResolversParentTypes['FlightV3']> = {
  id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  origin?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  destination?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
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
  JSON?: GraphQLScalarType;
  ServiceJSON?: GraphQLScalarType;
  LocationDataJson?: GraphQLScalarType;
  FlightDataJson?: GraphQLScalarType;
  CurrencyDataJson?: GraphQLScalarType;
  AirlineDataJson?: GraphQLScalarType;
  CountryDataJson?: GraphQLScalarType;
  AircraftDataJson?: GraphQLScalarType;
  TaxDataJson?: GraphQLScalarType;
  PassengerServiceJSON?: GraphQLScalarType;
  UnitTypeJSON?: GraphQLScalarType;
  SegmentJSON?: GraphQLScalarType;
  PassengerJSON?: GraphQLScalarType;
  Response?: ResponseResolvers<ContextType>;
  ServiceType?: ServiceTypeResolvers<ContextType>;
  Connection?: ConnectionResolvers<ContextType>;
  Passenger?: PassengerResolvers<ContextType>;
  AvailableService?: AvailableServiceResolvers<ContextType>;
  SKU?: SkuResolvers<ContextType>;
  Segment?: SegmentResolvers<ContextType>;
  ServiceBundles?: ServiceBundlesResolvers<ContextType>;
  BundleProduct?: BundleProductResolvers<ContextType>;
  BundleSKU?: BundleSkuResolvers<ContextType>;
  ProductDescriptions?: ProductDescriptionsResolvers<ContextType>;
  Price?: PriceResolvers<ContextType>;
  UnitPrice?: UnitPriceResolvers<ContextType>;
  PriceDetail?: PriceDetailResolvers<ContextType>;
  Discount?: DiscountResolvers<ContextType>;
  Tax?: TaxResolvers<ContextType>;
  Surcharge?: SurchargeResolvers<ContextType>;
  Fee?: FeeResolvers<ContextType>;
  OfferSKU?: OfferSkuResolvers<ContextType>;
  SKUPrices?: SkuPricesResolvers<ContextType>;
  SKUUnitPrice?: SkuUnitPriceResolvers<ContextType>;
  SKUPriceDetail?: SkuPriceDetailResolvers<ContextType>;
  SKUTotalPrice?: SkuTotalPriceResolvers<ContextType>;
  TaxSummary?: TaxSummaryResolvers<ContextType>;
  SKUService?: SkuServiceResolvers<ContextType>;
  Service?: ServiceResolvers<ContextType>;
  ServiceDescription?: ServiceDescriptionResolvers<ContextType>;
  BaggageCharacteristics?: BaggageCharacteristicsResolvers<ContextType>;
  PolicyDetails?: PolicyDetailsResolvers<ContextType>;
  Entertainment?: EntertainmentResolvers<ContextType>;
  Food?: FoodResolvers<ContextType>;
  Beverage?: BeverageResolvers<ContextType>;
  Wifi?: WifiResolvers<ContextType>;
  Power?: PowerResolvers<ContextType>;
  Seat?: SeatResolvers<ContextType>;
  DataList?: DataListResolvers<ContextType>;
  LocationData?: LocationDataResolvers<ContextType>;
  FlightData?: FlightDataResolvers<ContextType>;
  FlightLocation?: FlightLocationResolvers<ContextType>;
  CountryData?: CountryDataResolvers<ContextType>;
  AirlineData?: AirlineDataResolvers<ContextType>;
  AircraftData?: AircraftDataResolvers<ContextType>;
  TaxData?: TaxDataResolvers<ContextType>;
  CurrencyData?: CurrencyDataResolvers<ContextType>;
  PassengerV2?: PassengerV2Resolvers<ContextType>;
  Unit?: UnitResolvers<ContextType>;
  FlightV3?: FlightV3Resolvers<ContextType>;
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
