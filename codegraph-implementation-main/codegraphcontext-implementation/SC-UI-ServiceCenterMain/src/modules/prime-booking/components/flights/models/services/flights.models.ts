import {
  GraphQLResolveInfo,
  GraphQLScalarType,
  GraphQLScalarTypeConfig,
} from "graphql";
export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Exact<T extends { [key: string]: unknown }> = {
  [K in keyof T]: T[K];
};
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & {
  [SubKey in K]?: Maybe<T[SubKey]>;
};
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & {
  [SubKey in K]: Maybe<T[SubKey]>;
};
export type MakeEmpty<
  T extends { [key: string]: unknown },
  K extends keyof T,
> = { [_ in K]?: never };
export type Incremental<T> =
  | T
  | {
      [P in keyof T]?: P extends " $fragmentName" | "__typename" ? T[P] : never;
    };
export type RequireFields<T, K extends keyof T> = Omit<T, K> & {
  [P in K]-?: NonNullable<T[P]>;
};
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string };
  String: { input: string; output: string };
  Boolean: { input: boolean; output: boolean };
  Int: { input: number; output: number };
  Float: { input: number; output: number };
  JSON: { input: any; output: any };
  FlightJson: { input: any; output: any };
  /** The `JSON` scalar type represents JSON values as specified by [ECMA-404](http://www.ecma-international.org/publications/files/ECMA-ST/ECMA-404.pdf). */
  SKUDefinitionJson: { input: any; output: any };
  DataListsJson: { input: any; output: any };
  _FieldSet: { input: any; output: any };
  _Any: { input: any; output: any };
};

export type OfferRequest = {
  tripType: TripType;
  trips: Array<Trip>;
  passengers: Array<Passenger>;
  selectedFlightProductId?: InputMaybe<Scalars["String"]["input"]>;
  selectedFlightIds?: InputMaybe<Array<InputMaybe<Scalars["String"]["input"]>>>;
  fareTypes: Array<Scalars["String"]["input"]>;
  promoCode?: InputMaybe<Scalars["String"]["input"]>;
};

export type Trip = {
  departureLocationCode: Scalars["String"]["input"];
  arrivalLocationCode: Scalars["String"]["input"];
  departureDateTime: Scalars["String"]["input"];
  isRequestedBound: Scalars["Boolean"]["input"];
};

export type Passenger = {
  passengerTypeCode: PassengerType;
  frequentFlyer?: InputMaybe<FrequentFlyer>;
  discountCode?: InputMaybe<Scalars["String"]["input"]>;
};

export type FrequentFlyer = {
  code: Scalars["String"]["input"];
  number: Scalars["String"]["input"];
};

export enum TripType {
  Ow = "OW",
  Rt = "RT",
  Mc = "MC",
}

export enum PassengerType {
  Adt = "ADT",
  Chd = "CHD",
  Inf = "INF",
  Src = "SRC",
  C15 = "C15",
  Ins = "INS",
}

export type Query = {
  __typename?: "Query";
  getOffers: Offers;
  _service: _Service;
};

export type QueryGetOffersArgs = {
  OfferRequest: OfferRequest;
};

export type Offers = {
  __typename?: "Offers";
  warnings: Array<Scalars["JSON"]["output"]>;
  response: OffersResponse;
};

export type OffersResponse = {
  __typename?: "OffersResponse";
  dataLists: Scalars["DataListsJson"]["output"];
  connections: Array<ConnectionData>;
};

export type DataLists = {
  __typename?: "DataLists";
  cabins?: Maybe<Array<Maybe<Scalars["String"]["output"]>>>;
  flights?: Maybe<FlightData>;
  SKUDefinition?: Maybe<SkuDefinition>;
  services: Array<Maybe<ServiceData>>;
  restrictions: Array<Maybe<RestrictionData>>;
  location?: Maybe<LocationData>;
  currency?: Maybe<Currencydata>;
  bookingStatus?: Maybe<BookingStatusData>;
  airline?: Maybe<AirlineData>;
  country?: Maybe<CountryData>;
  aircraft?: Maybe<AircraftData>;
  tax?: Maybe<TaxData>;
  meal?: Maybe<MealData>;
};

export type Currencydata = {
  __typename?: "currencydata";
  name?: Maybe<Scalars["String"]["output"]>;
  decimalPlaces?: Maybe<Scalars["Int"]["output"]>;
};

export type BookingStatusData = {
  __typename?: "bookingStatusData";
  name?: Maybe<Scalars["String"]["output"]>;
};

export type CountryData = {
  __typename?: "CountryData";
  code?: Maybe<Scalars["String"]["output"]>;
  name?: Maybe<Scalars["String"]["output"]>;
};

export type AirlineData = {
  __typename?: "AirlineData";
  code?: Maybe<Scalars["String"]["output"]>;
  name?: Maybe<Scalars["String"]["output"]>;
};

export type AircraftData = {
  __typename?: "AircraftData";
  code?: Maybe<Scalars["String"]["output"]>;
  name?: Maybe<Scalars["String"]["output"]>;
};

export type TaxData = {
  __typename?: "TaxData";
  code?: Maybe<Scalars["String"]["output"]>;
  name?: Maybe<Scalars["String"]["output"]>;
};

export type MealData = {
  __typename?: "MealData";
  code?: Maybe<Scalars["String"]["output"]>;
  name?: Maybe<Scalars["String"]["output"]>;
};

export type LocationData = {
  __typename?: "LocationData";
  type?: Maybe<Scalars["String"]["output"]>;
  airportName?: Maybe<Scalars["String"]["output"]>;
  cityName?: Maybe<Scalars["String"]["output"]>;
  cityCode?: Maybe<Scalars["String"]["output"]>;
  countryCode?: Maybe<Scalars["String"]["output"]>;
  timeZone?: Maybe<Scalars["String"]["output"]>;
};

export type FlightData = {
  __typename?: "FlightData";
  marketingAirlineCode: Scalars["String"]["output"];
  operatingAirlineCode: Scalars["String"]["output"];
  marketingFlightNumber: Scalars["String"]["output"];
  departure: FlightLocation;
  arrival: FlightLocation;
  aircraftCode: Scalars["String"]["output"];
  duration: Scalars["Int"]["output"];
  isOpenSegment: Scalars["Boolean"]["output"];
  isSecureFlight: Scalars["Boolean"]["output"];
};

export type FlightLocation = {
  __typename?: "FlightLocation";
  locationCode: Scalars["String"]["output"];
  dateTime: Scalars["String"]["output"];
  terminal?: Maybe<Scalars["String"]["output"]>;
};

export type SkuDefinition = {
  __typename?: "SKUDefinition";
  services: Array<SkuServiceDefinition>;
  cabin?: Maybe<Scalars["String"]["output"]>;
};

export type SkuServiceDefinition = {
  __typename?: "SKUServiceDefinition";
  serviceCode: Scalars["String"]["output"];
  applicability: Scalars["String"]["output"];
};

export type ServiceData = {
  __typename?: "ServiceData";
  serviceCode: Scalars["String"]["output"];
  serviceDescription: Array<ServiceDescription>;
  serviceType: Scalars["String"]["output"];
  isAmentity: Scalars["Boolean"]["output"];
  power?: Maybe<Power>;
  seat?: Maybe<Seat>;
  wifi?: Maybe<Wifi>;
  entertainments?: Maybe<Array<Maybe<Entertainment>>>;
  food?: Maybe<Food>;
  beverage?: Maybe<Beverage>;
};

export type Entertainment = {
  __typename?: "Entertainment";
  entertainmentType?: Maybe<Scalars["String"]["output"]>;
  isChargeable?: Maybe<Scalars["Boolean"]["output"]>;
};

export type Food = {
  __typename?: "Food";
  foodType?: Maybe<Scalars["String"]["output"]>;
  isChargeable?: Maybe<Scalars["Boolean"]["output"]>;
};

export type Beverage = {
  __typename?: "Beverage";
  beverageType?: Maybe<Scalars["String"]["output"]>;
  isChargeable?: Maybe<Scalars["Boolean"]["output"]>;
};

export type Wifi = {
  __typename?: "Wifi";
  wifiCoverage?: Maybe<Scalars["String"]["output"]>;
  isChargeable?: Maybe<Scalars["Boolean"]["output"]>;
};

export type Power = {
  __typename?: "Power";
  powerType?: Maybe<Scalars["String"]["output"]>;
  isChargeable?: Maybe<Scalars["Boolean"]["output"]>;
};

export type Seat = {
  __typename?: "Seat";
  legSpace?: Maybe<Scalars["Int"]["output"]>;
  spaceUnit?: Maybe<Scalars["String"]["output"]>;
  tilt?: Maybe<Scalars["String"]["output"]>;
  rowLayout?: Maybe<Scalars["String"]["output"]>;
  legSpaceDecimalPlace?: Maybe<Scalars["Int"]["output"]>;
};

export type ServiceDescription = {
  __typename?: "ServiceDescription";
  type: Scalars["String"]["output"];
  quantity: Scalars["Int"]["output"];
  baggageCharacteristics: Array<BaggageCharacteristics>;
};

export type BaggageCharacteristics = {
  __typename?: "BaggageCharacteristics";
  description: Scalars["String"]["output"];
  policyDetails: Array<PolicyDetails>;
};

export type PolicyDetails = {
  __typename?: "PolicyDetails";
  type: Scalars["String"]["output"];
  qualifier: Scalars["String"]["output"];
  unit: Scalars["String"]["output"];
  value: Scalars["String"]["output"];
};

export type RestrictionData = {
  __typename?: "RestrictionData";
  restrictionCode: Scalars["String"]["output"];
  restrictionDescription: Scalars["String"]["output"];
};

export type ConnectionData = {
  __typename?: "ConnectionData";
  departureLocationCode: Scalars["String"]["output"];
  arrivalLocationCode: Scalars["String"]["output"];
  flightProducts: Array<FlightProductData>;
};

export type FlightProductData = {
  __typename?: "FlightProductData";
  ranking: Scalars["Int"]["output"];
  duration: Scalars["Int"]["output"];
  segments: Array<FlightSegment>;
  flightSKUs: Array<FlightSku>;
};

export type FlightSegment = {
  __typename?: "FlightSegment";
  flightId: Scalars["String"]["output"];
  connectionTime?: Maybe<Scalars["Int"]["output"]>;
};

export type FlightSku = {
  [x: string]: boolean;
  __typename?: "FlightSKU";
  SKUId: Scalars["String"]["output"];
  SKUCode: Scalars["String"]["output"];
  SKUName: Scalars["String"]["output"];
  cabinClass: Scalars["String"]["output"];
  seatsLeft: Scalars["Int"]["output"];
  lowestFairIndication?: Maybe<Scalars["Boolean"]["output"]>;
  prices: SkuPrices;
  services: Array<SkuService>;
  restrictions: Array<Maybe<Scalars["String"]["output"]>>;
};

export type SkuPrices = {
  __typename?: "SKUPrices";
  unitPrices: Array<SkuUnitPrice>;
  totalPrices: Array<SkuTotalPrice>;
};

export type SkuUnitPrice = {
  __typename?: "SKUUnitPrice";
  paxID: Array<Maybe<Scalars["String"]["output"]>>;
  prices: SkuPriceDetail;
};

export type SkuPriceDetail = {
  __typename?: "SKUPriceDetail";
  baseAmount: Scalars["Float"]["output"];
  totalAmount: Scalars["Float"]["output"];
  curCode: Scalars["String"]["output"];
  totalTaxAmount: Scalars["Float"]["output"];
  discount?: Maybe<Discount>;
  taxSummary: Array<TaxSummary>;
};

export type TaxSummary = {
  __typename?: "TaxSummary";
  amount: Scalars["Float"]["output"];
  taxCode: Scalars["String"]["output"];
  taxName: Scalars["String"]["output"];
};

export type SkuTotalPrice = {
  __typename?: "SKUTotalPrice";
  baseAmount: Scalars["Float"]["output"];
  totalAmount: Scalars["Float"]["output"];
  curCode: Scalars["String"]["output"];
  totalTaxAmount: Scalars["Float"]["output"];
  discount?: Maybe<Discount>;
  taxSummary: Array<TaxSummary>;
};

export type SkuService = {
  __typename?: "SKUService";
  services: Array<Scalars["String"]["output"]>;
  flightId: Scalars["String"]["output"];
};

export type Discount = {
  __typename?: "Discount";
  discountCode?: Maybe<Scalars["String"]["output"]>;
  originalTotal?: Maybe<Scalars["Float"]["output"]>;
};

export type _Service = {
  __typename?: "_Service";
  sdl?: Maybe<Scalars["String"]["output"]>;
};

export type ResolverTypeWrapper<T> = Promise<T> | T;

export type ResolverWithResolve<TResult, TParent, TContext, TArgs> = {
  resolve: ResolverFn<TResult, TParent, TContext, TArgs>;
};
export type Resolver<
  TResult,
  TParent = Record<PropertyKey, never>,
  TContext = Record<PropertyKey, never>,
  TArgs = Record<PropertyKey, never>,
> =
  | ResolverFn<TResult, TParent, TContext, TArgs>
  | ResolverWithResolve<TResult, TParent, TContext, TArgs>;

export type ResolverFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo,
) => Promise<TResult> | TResult;

export type SubscriptionSubscribeFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo,
) => AsyncIterable<TResult> | Promise<AsyncIterable<TResult>>;

export type SubscriptionResolveFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo,
) => TResult | Promise<TResult>;

export interface SubscriptionSubscriberObject<
  TResult,
  TKey extends string,
  TParent,
  TContext,
  TArgs,
> {
  subscribe: SubscriptionSubscribeFn<
    { [key in TKey]: TResult },
    TParent,
    TContext,
    TArgs
  >;
  resolve?: SubscriptionResolveFn<
    TResult,
    { [key in TKey]: TResult },
    TContext,
    TArgs
  >;
}

export interface SubscriptionResolverObject<TResult, TParent, TContext, TArgs> {
  subscribe: SubscriptionSubscribeFn<any, TParent, TContext, TArgs>;
  resolve: SubscriptionResolveFn<TResult, any, TContext, TArgs>;
}

export type SubscriptionObject<
  TResult,
  TKey extends string,
  TParent,
  TContext,
  TArgs,
> =
  | SubscriptionSubscriberObject<TResult, TKey, TParent, TContext, TArgs>
  | SubscriptionResolverObject<TResult, TParent, TContext, TArgs>;

export type SubscriptionResolver<
  TResult,
  TKey extends string,
  TParent = Record<PropertyKey, never>,
  TContext = Record<PropertyKey, never>,
  TArgs = Record<PropertyKey, never>,
> =
  | ((
      ...args: any[]
    ) => SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>)
  | SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>;

export type TypeResolveFn<
  TTypes,
  TParent = Record<PropertyKey, never>,
  TContext = Record<PropertyKey, never>,
> = (
  parent: TParent,
  context: TContext,
  info: GraphQLResolveInfo,
) => Maybe<TTypes> | Promise<Maybe<TTypes>>;

export type IsTypeOfResolverFn<
  T = Record<PropertyKey, never>,
  TContext = Record<PropertyKey, never>,
> = (
  obj: T,
  context: TContext,
  info: GraphQLResolveInfo,
) => boolean | Promise<boolean>;

export type NextResolverFn<T> = () => Promise<T>;

export type DirectiveResolverFn<
  TResult = Record<PropertyKey, never>,
  TParent = Record<PropertyKey, never>,
  TContext = Record<PropertyKey, never>,
  TArgs = Record<PropertyKey, never>,
> = (
  next: NextResolverFn<TResult>,
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo,
) => TResult | Promise<TResult>;

/** Mapping between all available schema types and the resolvers types */
export type ResolversTypes = {
  OfferRequest: OfferRequest;
  Trip: Trip;
  Passenger: Passenger;
  FrequentFlyer: FrequentFlyer;
  TripType: TripType;
  PassengerType: PassengerType;
  Query: ResolverTypeWrapper<Record<PropertyKey, never>>;
  JSON: ResolverTypeWrapper<Scalars["JSON"]["output"]>;
  FlightJson: ResolverTypeWrapper<Scalars["FlightJson"]["output"]>;
  SKUDefinitionJson: ResolverTypeWrapper<
    Scalars["SKUDefinitionJson"]["output"]
  >;
  DataListsJson: ResolverTypeWrapper<Scalars["DataListsJson"]["output"]>;
  Offers: ResolverTypeWrapper<Offers>;
  OffersResponse: ResolverTypeWrapper<OffersResponse>;
  DataLists: ResolverTypeWrapper<DataLists>;
  currencydata: ResolverTypeWrapper<Currencydata>;
  Int: ResolverTypeWrapper<Scalars["Int"]["output"]>;
  bookingStatusData: ResolverTypeWrapper<BookingStatusData>;
  CountryData: ResolverTypeWrapper<CountryData>;
  AirlineData: ResolverTypeWrapper<AirlineData>;
  AircraftData: ResolverTypeWrapper<AircraftData>;
  TaxData: ResolverTypeWrapper<TaxData>;
  MealData: ResolverTypeWrapper<MealData>;
  LocationData: ResolverTypeWrapper<LocationData>;
  FlightData: ResolverTypeWrapper<FlightData>;
  FlightLocation: ResolverTypeWrapper<FlightLocation>;
  SKUDefinition: ResolverTypeWrapper<SkuDefinition>;
  SKUServiceDefinition: ResolverTypeWrapper<SkuServiceDefinition>;
  ServiceData: ResolverTypeWrapper<ServiceData>;
  Entertainment: ResolverTypeWrapper<Entertainment>;
  Food: ResolverTypeWrapper<Food>;
  Beverage: ResolverTypeWrapper<Beverage>;
  Wifi: ResolverTypeWrapper<Wifi>;
  Power: ResolverTypeWrapper<Power>;
  Seat: ResolverTypeWrapper<Seat>;
  ServiceDescription: ResolverTypeWrapper<ServiceDescription>;
  BaggageCharacteristics: ResolverTypeWrapper<BaggageCharacteristics>;
  PolicyDetails: ResolverTypeWrapper<PolicyDetails>;
  RestrictionData: ResolverTypeWrapper<RestrictionData>;
  ConnectionData: ResolverTypeWrapper<ConnectionData>;
  FlightProductData: ResolverTypeWrapper<FlightProductData>;
  FlightSegment: ResolverTypeWrapper<FlightSegment>;
  FlightSKU: ResolverTypeWrapper<FlightSku>;
  SKUPrices: ResolverTypeWrapper<SkuPrices>;
  SKUUnitPrice: ResolverTypeWrapper<SkuUnitPrice>;
  SKUPriceDetail: ResolverTypeWrapper<SkuPriceDetail>;
  Float: ResolverTypeWrapper<Scalars["Float"]["output"]>;
  TaxSummary: ResolverTypeWrapper<TaxSummary>;
  SKUTotalPrice: ResolverTypeWrapper<SkuTotalPrice>;
  SKUService: ResolverTypeWrapper<SkuService>;
  Discount: ResolverTypeWrapper<Discount>;
  _FieldSet: ResolverTypeWrapper<Scalars["_FieldSet"]["output"]>;
  _Any: ResolverTypeWrapper<Scalars["_Any"]["output"]>;
  _Service: ResolverTypeWrapper<_Service>;
  Boolean: ResolverTypeWrapper<Scalars["Boolean"]["output"]>;
  String: ResolverTypeWrapper<Scalars["String"]["output"]>;
};

/** Mapping between all available schema types and the resolvers parents */
export type ResolversParentTypes = {
  OfferRequest: OfferRequest;
  Trip: Trip;
  Passenger: Passenger;
  FrequentFlyer: FrequentFlyer;
  Query: Record<PropertyKey, never>;
  JSON: Scalars["JSON"]["output"];
  FlightJson: Scalars["FlightJson"]["output"];
  SKUDefinitionJson: Scalars["SKUDefinitionJson"]["output"];
  DataListsJson: Scalars["DataListsJson"]["output"];
  Offers: Offers;
  OffersResponse: OffersResponse;
  DataLists: DataLists;
  currencydata: Currencydata;
  Int: Scalars["Int"]["output"];
  bookingStatusData: BookingStatusData;
  CountryData: CountryData;
  AirlineData: AirlineData;
  AircraftData: AircraftData;
  TaxData: TaxData;
  MealData: MealData;
  LocationData: LocationData;
  FlightData: FlightData;
  FlightLocation: FlightLocation;
  SKUDefinition: SkuDefinition;
  SKUServiceDefinition: SkuServiceDefinition;
  ServiceData: ServiceData;
  Entertainment: Entertainment;
  Food: Food;
  Beverage: Beverage;
  Wifi: Wifi;
  Power: Power;
  Seat: Seat;
  ServiceDescription: ServiceDescription;
  BaggageCharacteristics: BaggageCharacteristics;
  PolicyDetails: PolicyDetails;
  RestrictionData: RestrictionData;
  ConnectionData: ConnectionData;
  FlightProductData: FlightProductData;
  FlightSegment: FlightSegment;
  FlightSKU: FlightSku;
  SKUPrices: SkuPrices;
  SKUUnitPrice: SkuUnitPrice;
  SKUPriceDetail: SkuPriceDetail;
  Float: Scalars["Float"]["output"];
  TaxSummary: TaxSummary;
  SKUTotalPrice: SkuTotalPrice;
  SKUService: SkuService;
  Discount: Discount;
  _FieldSet: Scalars["_FieldSet"]["output"];
  _Any: Scalars["_Any"]["output"];
  _Service: _Service;
  Boolean: Scalars["Boolean"]["output"];
  String: Scalars["String"]["output"];
};

export type KeyDirectiveArgs = {
  fields: Scalars["_FieldSet"]["input"];
  resolvable?: Maybe<Scalars["Boolean"]["input"]>;
};

export type KeyDirectiveResolver<
  Result,
  Parent,
  ContextType = any,
  Args = KeyDirectiveArgs,
> = DirectiveResolverFn<Result, Parent, ContextType, Args>;

export type RequiresDirectiveArgs = {
  fields: Scalars["_FieldSet"]["input"];
};

export type RequiresDirectiveResolver<
  Result,
  Parent,
  ContextType = any,
  Args = RequiresDirectiveArgs,
> = DirectiveResolverFn<Result, Parent, ContextType, Args>;

export type ProvidesDirectiveArgs = {
  fields: Scalars["_FieldSet"]["input"];
};

export type ProvidesDirectiveResolver<
  Result,
  Parent,
  ContextType = any,
  Args = ProvidesDirectiveArgs,
> = DirectiveResolverFn<Result, Parent, ContextType, Args>;

export type ExternalDirectiveArgs = {
  reason?: Maybe<Scalars["String"]["input"]>;
};

export type ExternalDirectiveResolver<
  Result,
  Parent,
  ContextType = any,
  Args = ExternalDirectiveArgs,
> = DirectiveResolverFn<Result, Parent, ContextType, Args>;

export type TagDirectiveArgs = {
  name: Scalars["String"]["input"];
};

export type TagDirectiveResolver<
  Result,
  Parent,
  ContextType = any,
  Args = TagDirectiveArgs,
> = DirectiveResolverFn<Result, Parent, ContextType, Args>;

export type ExtendsDirectiveArgs = {};

export type ExtendsDirectiveResolver<
  Result,
  Parent,
  ContextType = any,
  Args = ExtendsDirectiveArgs,
> = DirectiveResolverFn<Result, Parent, ContextType, Args>;

export type QueryResolvers<
  ContextType = any,
  ParentType extends ResolversParentTypes["Query"] =
    ResolversParentTypes["Query"],
> = {
  getOffers?: Resolver<
    ResolversTypes["Offers"],
    ParentType,
    ContextType,
    RequireFields<QueryGetOffersArgs, "OfferRequest">
  >;
  _service?: Resolver<ResolversTypes["_Service"], ParentType, ContextType>;
};

export interface JsonScalarConfig extends GraphQLScalarTypeConfig<
  ResolversTypes["JSON"],
  any
> {
  name: "JSON";
}

export interface FlightJsonScalarConfig extends GraphQLScalarTypeConfig<
  ResolversTypes["FlightJson"],
  any
> {
  name: "FlightJson";
}

export interface SkuDefinitionJsonScalarConfig extends GraphQLScalarTypeConfig<
  ResolversTypes["SKUDefinitionJson"],
  any
> {
  name: "SKUDefinitionJson";
}

export interface DataListsJsonScalarConfig extends GraphQLScalarTypeConfig<
  ResolversTypes["DataListsJson"],
  any
> {
  name: "DataListsJson";
}

export type OffersResolvers<
  ContextType = any,
  ParentType extends ResolversParentTypes["Offers"] =
    ResolversParentTypes["Offers"],
> = {
  warnings?: Resolver<Array<ResolversTypes["JSON"]>, ParentType, ContextType>;
  response?: Resolver<
    ResolversTypes["OffersResponse"],
    ParentType,
    ContextType
  >;
};

export type OffersResponseResolvers<
  ContextType = any,
  ParentType extends ResolversParentTypes["OffersResponse"] =
    ResolversParentTypes["OffersResponse"],
> = {
  dataLists?: Resolver<
    ResolversTypes["DataListsJson"],
    ParentType,
    ContextType
  >;
  connections?: Resolver<
    Array<ResolversTypes["ConnectionData"]>,
    ParentType,
    ContextType
  >;
};

export type DataListsResolvers<
  ContextType = any,
  ParentType extends ResolversParentTypes["DataLists"] =
    ResolversParentTypes["DataLists"],
> = {
  cabins?: Resolver<
    Maybe<Array<Maybe<ResolversTypes["String"]>>>,
    ParentType,
    ContextType
  >;
  flights?: Resolver<
    Maybe<ResolversTypes["FlightData"]>,
    ParentType,
    ContextType
  >;
  SKUDefinition?: Resolver<
    Maybe<ResolversTypes["SKUDefinition"]>,
    ParentType,
    ContextType
  >;
  services?: Resolver<
    Array<Maybe<ResolversTypes["ServiceData"]>>,
    ParentType,
    ContextType
  >;
  restrictions?: Resolver<
    Array<Maybe<ResolversTypes["RestrictionData"]>>,
    ParentType,
    ContextType
  >;
  location?: Resolver<
    Maybe<ResolversTypes["LocationData"]>,
    ParentType,
    ContextType
  >;
  currency?: Resolver<
    Maybe<ResolversTypes["currencydata"]>,
    ParentType,
    ContextType
  >;
  bookingStatus?: Resolver<
    Maybe<ResolversTypes["bookingStatusData"]>,
    ParentType,
    ContextType
  >;
  airline?: Resolver<
    Maybe<ResolversTypes["AirlineData"]>,
    ParentType,
    ContextType
  >;
  country?: Resolver<
    Maybe<ResolversTypes["CountryData"]>,
    ParentType,
    ContextType
  >;
  aircraft?: Resolver<
    Maybe<ResolversTypes["AircraftData"]>,
    ParentType,
    ContextType
  >;
  tax?: Resolver<Maybe<ResolversTypes["TaxData"]>, ParentType, ContextType>;
  meal?: Resolver<Maybe<ResolversTypes["MealData"]>, ParentType, ContextType>;
};

export type CurrencydataResolvers<
  ContextType = any,
  ParentType extends ResolversParentTypes["currencydata"] =
    ResolversParentTypes["currencydata"],
> = {
  name?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  decimalPlaces?: Resolver<
    Maybe<ResolversTypes["Int"]>,
    ParentType,
    ContextType
  >;
};

export type BookingStatusDataResolvers<
  ContextType = any,
  ParentType extends ResolversParentTypes["bookingStatusData"] =
    ResolversParentTypes["bookingStatusData"],
> = {
  name?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
};

export type CountryDataResolvers<
  ContextType = any,
  ParentType extends ResolversParentTypes["CountryData"] =
    ResolversParentTypes["CountryData"],
> = {
  code?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
};

export type AirlineDataResolvers<
  ContextType = any,
  ParentType extends ResolversParentTypes["AirlineData"] =
    ResolversParentTypes["AirlineData"],
> = {
  code?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
};

export type AircraftDataResolvers<
  ContextType = any,
  ParentType extends ResolversParentTypes["AircraftData"] =
    ResolversParentTypes["AircraftData"],
> = {
  code?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
};

export type TaxDataResolvers<
  ContextType = any,
  ParentType extends ResolversParentTypes["TaxData"] =
    ResolversParentTypes["TaxData"],
> = {
  code?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
};

export type MealDataResolvers<
  ContextType = any,
  ParentType extends ResolversParentTypes["MealData"] =
    ResolversParentTypes["MealData"],
> = {
  code?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
};

export type LocationDataResolvers<
  ContextType = any,
  ParentType extends ResolversParentTypes["LocationData"] =
    ResolversParentTypes["LocationData"],
> = {
  type?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  airportName?: Resolver<
    Maybe<ResolversTypes["String"]>,
    ParentType,
    ContextType
  >;
  cityName?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  cityCode?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  countryCode?: Resolver<
    Maybe<ResolversTypes["String"]>,
    ParentType,
    ContextType
  >;
  timeZone?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
};

export type FlightDataResolvers<
  ContextType = any,
  ParentType extends ResolversParentTypes["FlightData"] =
    ResolversParentTypes["FlightData"],
> = {
  marketingAirlineCode?: Resolver<
    ResolversTypes["String"],
    ParentType,
    ContextType
  >;
  operatingAirlineCode?: Resolver<
    ResolversTypes["String"],
    ParentType,
    ContextType
  >;
  marketingFlightNumber?: Resolver<
    ResolversTypes["String"],
    ParentType,
    ContextType
  >;
  departure?: Resolver<
    ResolversTypes["FlightLocation"],
    ParentType,
    ContextType
  >;
  arrival?: Resolver<ResolversTypes["FlightLocation"], ParentType, ContextType>;
  aircraftCode?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  duration?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  isOpenSegment?: Resolver<ResolversTypes["Boolean"], ParentType, ContextType>;
  isSecureFlight?: Resolver<ResolversTypes["Boolean"], ParentType, ContextType>;
};

export type FlightLocationResolvers<
  ContextType = any,
  ParentType extends ResolversParentTypes["FlightLocation"] =
    ResolversParentTypes["FlightLocation"],
> = {
  locationCode?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  dateTime?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  terminal?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
};

export type SkuDefinitionResolvers<
  ContextType = any,
  ParentType extends ResolversParentTypes["SKUDefinition"] =
    ResolversParentTypes["SKUDefinition"],
> = {
  services?: Resolver<
    Array<ResolversTypes["SKUServiceDefinition"]>,
    ParentType,
    ContextType
  >;
  cabin?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
};

export type SkuServiceDefinitionResolvers<
  ContextType = any,
  ParentType extends ResolversParentTypes["SKUServiceDefinition"] =
    ResolversParentTypes["SKUServiceDefinition"],
> = {
  serviceCode?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  applicability?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
};

export type ServiceDataResolvers<
  ContextType = any,
  ParentType extends ResolversParentTypes["ServiceData"] =
    ResolversParentTypes["ServiceData"],
> = {
  serviceCode?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  serviceDescription?: Resolver<
    Array<ResolversTypes["ServiceDescription"]>,
    ParentType,
    ContextType
  >;
  serviceType?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  isAmentity?: Resolver<ResolversTypes["Boolean"], ParentType, ContextType>;
  power?: Resolver<Maybe<ResolversTypes["Power"]>, ParentType, ContextType>;
  seat?: Resolver<Maybe<ResolversTypes["Seat"]>, ParentType, ContextType>;
  wifi?: Resolver<Maybe<ResolversTypes["Wifi"]>, ParentType, ContextType>;
  entertainments?: Resolver<
    Maybe<Array<Maybe<ResolversTypes["Entertainment"]>>>,
    ParentType,
    ContextType
  >;
  food?: Resolver<Maybe<ResolversTypes["Food"]>, ParentType, ContextType>;
  beverage?: Resolver<
    Maybe<ResolversTypes["Beverage"]>,
    ParentType,
    ContextType
  >;
};

export type EntertainmentResolvers<
  ContextType = any,
  ParentType extends ResolversParentTypes["Entertainment"] =
    ResolversParentTypes["Entertainment"],
> = {
  entertainmentType?: Resolver<
    Maybe<ResolversTypes["String"]>,
    ParentType,
    ContextType
  >;
  isChargeable?: Resolver<
    Maybe<ResolversTypes["Boolean"]>,
    ParentType,
    ContextType
  >;
};

export type FoodResolvers<
  ContextType = any,
  ParentType extends ResolversParentTypes["Food"] =
    ResolversParentTypes["Food"],
> = {
  foodType?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  isChargeable?: Resolver<
    Maybe<ResolversTypes["Boolean"]>,
    ParentType,
    ContextType
  >;
};

export type BeverageResolvers<
  ContextType = any,
  ParentType extends ResolversParentTypes["Beverage"] =
    ResolversParentTypes["Beverage"],
> = {
  beverageType?: Resolver<
    Maybe<ResolversTypes["String"]>,
    ParentType,
    ContextType
  >;
  isChargeable?: Resolver<
    Maybe<ResolversTypes["Boolean"]>,
    ParentType,
    ContextType
  >;
};

export type WifiResolvers<
  ContextType = any,
  ParentType extends ResolversParentTypes["Wifi"] =
    ResolversParentTypes["Wifi"],
> = {
  wifiCoverage?: Resolver<
    Maybe<ResolversTypes["String"]>,
    ParentType,
    ContextType
  >;
  isChargeable?: Resolver<
    Maybe<ResolversTypes["Boolean"]>,
    ParentType,
    ContextType
  >;
};

export type PowerResolvers<
  ContextType = any,
  ParentType extends ResolversParentTypes["Power"] =
    ResolversParentTypes["Power"],
> = {
  powerType?: Resolver<
    Maybe<ResolversTypes["String"]>,
    ParentType,
    ContextType
  >;
  isChargeable?: Resolver<
    Maybe<ResolversTypes["Boolean"]>,
    ParentType,
    ContextType
  >;
};

export type SeatResolvers<
  ContextType = any,
  ParentType extends ResolversParentTypes["Seat"] =
    ResolversParentTypes["Seat"],
> = {
  legSpace?: Resolver<Maybe<ResolversTypes["Int"]>, ParentType, ContextType>;
  spaceUnit?: Resolver<
    Maybe<ResolversTypes["String"]>,
    ParentType,
    ContextType
  >;
  tilt?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  rowLayout?: Resolver<
    Maybe<ResolversTypes["String"]>,
    ParentType,
    ContextType
  >;
  legSpaceDecimalPlace?: Resolver<
    Maybe<ResolversTypes["Int"]>,
    ParentType,
    ContextType
  >;
};

export type ServiceDescriptionResolvers<
  ContextType = any,
  ParentType extends ResolversParentTypes["ServiceDescription"] =
    ResolversParentTypes["ServiceDescription"],
> = {
  type?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  quantity?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  baggageCharacteristics?: Resolver<
    Array<ResolversTypes["BaggageCharacteristics"]>,
    ParentType,
    ContextType
  >;
};

export type BaggageCharacteristicsResolvers<
  ContextType = any,
  ParentType extends ResolversParentTypes["BaggageCharacteristics"] =
    ResolversParentTypes["BaggageCharacteristics"],
> = {
  description?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  policyDetails?: Resolver<
    Array<ResolversTypes["PolicyDetails"]>,
    ParentType,
    ContextType
  >;
};

export type PolicyDetailsResolvers<
  ContextType = any,
  ParentType extends ResolversParentTypes["PolicyDetails"] =
    ResolversParentTypes["PolicyDetails"],
> = {
  type?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  qualifier?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  unit?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  value?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
};

export type RestrictionDataResolvers<
  ContextType = any,
  ParentType extends ResolversParentTypes["RestrictionData"] =
    ResolversParentTypes["RestrictionData"],
> = {
  restrictionCode?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  restrictionDescription?: Resolver<
    ResolversTypes["String"],
    ParentType,
    ContextType
  >;
};

export type ConnectionDataResolvers<
  ContextType = any,
  ParentType extends ResolversParentTypes["ConnectionData"] =
    ResolversParentTypes["ConnectionData"],
> = {
  departureLocationCode?: Resolver<
    ResolversTypes["String"],
    ParentType,
    ContextType
  >;
  arrivalLocationCode?: Resolver<
    ResolversTypes["String"],
    ParentType,
    ContextType
  >;
  flightProducts?: Resolver<
    Array<ResolversTypes["FlightProductData"]>,
    ParentType,
    ContextType
  >;
};

export type FlightProductDataResolvers<
  ContextType = any,
  ParentType extends ResolversParentTypes["FlightProductData"] =
    ResolversParentTypes["FlightProductData"],
> = {
  ranking?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  duration?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  segments?: Resolver<
    Array<ResolversTypes["FlightSegment"]>,
    ParentType,
    ContextType
  >;
  flightSKUs?: Resolver<
    Array<ResolversTypes["FlightSKU"]>,
    ParentType,
    ContextType
  >;
};

export type FlightSegmentResolvers<
  ContextType = any,
  ParentType extends ResolversParentTypes["FlightSegment"] =
    ResolversParentTypes["FlightSegment"],
> = {
  flightId?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  connectionTime?: Resolver<
    Maybe<ResolversTypes["Int"]>,
    ParentType,
    ContextType
  >;
};

export type FlightSkuResolvers<
  ContextType = any,
  ParentType extends ResolversParentTypes["FlightSKU"] =
    ResolversParentTypes["FlightSKU"],
> = {
  SKUId?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  SKUCode?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  SKUName?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  cabinClass?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  seatsLeft?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  lowestFairIndication?: Resolver<
    Maybe<ResolversTypes["Boolean"]>,
    ParentType,
    ContextType
  >;
  prices?: Resolver<ResolversTypes["SKUPrices"], ParentType, ContextType>;
  services?: Resolver<
    Array<ResolversTypes["SKUService"]>,
    ParentType,
    ContextType
  >;
  restrictions?: Resolver<
    Array<Maybe<ResolversTypes["String"]>>,
    ParentType,
    ContextType
  >;
};

export type SkuPricesResolvers<
  ContextType = any,
  ParentType extends ResolversParentTypes["SKUPrices"] =
    ResolversParentTypes["SKUPrices"],
> = {
  unitPrices?: Resolver<
    Array<ResolversTypes["SKUUnitPrice"]>,
    ParentType,
    ContextType
  >;
  totalPrices?: Resolver<
    Array<ResolversTypes["SKUTotalPrice"]>,
    ParentType,
    ContextType
  >;
};

export type SkuUnitPriceResolvers<
  ContextType = any,
  ParentType extends ResolversParentTypes["SKUUnitPrice"] =
    ResolversParentTypes["SKUUnitPrice"],
> = {
  paxID?: Resolver<
    Array<Maybe<ResolversTypes["String"]>>,
    ParentType,
    ContextType
  >;
  prices?: Resolver<ResolversTypes["SKUPriceDetail"], ParentType, ContextType>;
};

export type SkuPriceDetailResolvers<
  ContextType = any,
  ParentType extends ResolversParentTypes["SKUPriceDetail"] =
    ResolversParentTypes["SKUPriceDetail"],
> = {
  baseAmount?: Resolver<ResolversTypes["Float"], ParentType, ContextType>;
  totalAmount?: Resolver<ResolversTypes["Float"], ParentType, ContextType>;
  curCode?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  totalTaxAmount?: Resolver<ResolversTypes["Float"], ParentType, ContextType>;
  discount?: Resolver<
    Maybe<ResolversTypes["Discount"]>,
    ParentType,
    ContextType
  >;
  taxSummary?: Resolver<
    Array<ResolversTypes["TaxSummary"]>,
    ParentType,
    ContextType
  >;
};

export type TaxSummaryResolvers<
  ContextType = any,
  ParentType extends ResolversParentTypes["TaxSummary"] =
    ResolversParentTypes["TaxSummary"],
> = {
  amount?: Resolver<ResolversTypes["Float"], ParentType, ContextType>;
  taxCode?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  taxName?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
};

export type SkuTotalPriceResolvers<
  ContextType = any,
  ParentType extends ResolversParentTypes["SKUTotalPrice"] =
    ResolversParentTypes["SKUTotalPrice"],
> = {
  baseAmount?: Resolver<ResolversTypes["Float"], ParentType, ContextType>;
  totalAmount?: Resolver<ResolversTypes["Float"], ParentType, ContextType>;
  curCode?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  totalTaxAmount?: Resolver<ResolversTypes["Float"], ParentType, ContextType>;
  discount?: Resolver<
    Maybe<ResolversTypes["Discount"]>,
    ParentType,
    ContextType
  >;
  taxSummary?: Resolver<
    Array<ResolversTypes["TaxSummary"]>,
    ParentType,
    ContextType
  >;
};

export type SkuServiceResolvers<
  ContextType = any,
  ParentType extends ResolversParentTypes["SKUService"] =
    ResolversParentTypes["SKUService"],
> = {
  services?: Resolver<Array<ResolversTypes["String"]>, ParentType, ContextType>;
  flightId?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
};

export type DiscountResolvers<
  ContextType = any,
  ParentType extends ResolversParentTypes["Discount"] =
    ResolversParentTypes["Discount"],
> = {
  discountCode?: Resolver<
    Maybe<ResolversTypes["String"]>,
    ParentType,
    ContextType
  >;
  originalTotal?: Resolver<
    Maybe<ResolversTypes["Float"]>,
    ParentType,
    ContextType
  >;
};

export interface _FieldSetScalarConfig extends GraphQLScalarTypeConfig<
  ResolversTypes["_FieldSet"],
  any
> {
  name: "_FieldSet";
}

export interface _AnyScalarConfig extends GraphQLScalarTypeConfig<
  ResolversTypes["_Any"],
  any
> {
  name: "_Any";
}

export type _ServiceResolvers<
  ContextType = any,
  ParentType extends ResolversParentTypes["_Service"] =
    ResolversParentTypes["_Service"],
> = {
  sdl?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
};

export type Resolvers<ContextType = any> = {
  Query?: QueryResolvers<ContextType>;
  JSON?: GraphQLScalarType;
  FlightJson?: GraphQLScalarType;
  SKUDefinitionJson?: GraphQLScalarType;
  DataListsJson?: GraphQLScalarType;
  Offers?: OffersResolvers<ContextType>;
  OffersResponse?: OffersResponseResolvers<ContextType>;
  DataLists?: DataListsResolvers<ContextType>;
  currencydata?: CurrencydataResolvers<ContextType>;
  bookingStatusData?: BookingStatusDataResolvers<ContextType>;
  CountryData?: CountryDataResolvers<ContextType>;
  AirlineData?: AirlineDataResolvers<ContextType>;
  AircraftData?: AircraftDataResolvers<ContextType>;
  TaxData?: TaxDataResolvers<ContextType>;
  MealData?: MealDataResolvers<ContextType>;
  LocationData?: LocationDataResolvers<ContextType>;
  FlightData?: FlightDataResolvers<ContextType>;
  FlightLocation?: FlightLocationResolvers<ContextType>;
  SKUDefinition?: SkuDefinitionResolvers<ContextType>;
  SKUServiceDefinition?: SkuServiceDefinitionResolvers<ContextType>;
  ServiceData?: ServiceDataResolvers<ContextType>;
  Entertainment?: EntertainmentResolvers<ContextType>;
  Food?: FoodResolvers<ContextType>;
  Beverage?: BeverageResolvers<ContextType>;
  Wifi?: WifiResolvers<ContextType>;
  Power?: PowerResolvers<ContextType>;
  Seat?: SeatResolvers<ContextType>;
  ServiceDescription?: ServiceDescriptionResolvers<ContextType>;
  BaggageCharacteristics?: BaggageCharacteristicsResolvers<ContextType>;
  PolicyDetails?: PolicyDetailsResolvers<ContextType>;
  RestrictionData?: RestrictionDataResolvers<ContextType>;
  ConnectionData?: ConnectionDataResolvers<ContextType>;
  FlightProductData?: FlightProductDataResolvers<ContextType>;
  FlightSegment?: FlightSegmentResolvers<ContextType>;
  FlightSKU?: FlightSkuResolvers<ContextType>;
  SKUPrices?: SkuPricesResolvers<ContextType>;
  SKUUnitPrice?: SkuUnitPriceResolvers<ContextType>;
  SKUPriceDetail?: SkuPriceDetailResolvers<ContextType>;
  TaxSummary?: TaxSummaryResolvers<ContextType>;
  SKUTotalPrice?: SkuTotalPriceResolvers<ContextType>;
  SKUService?: SkuServiceResolvers<ContextType>;
  Discount?: DiscountResolvers<ContextType>;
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
