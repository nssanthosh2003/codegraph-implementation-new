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
  _FieldSet: { input: any; output: any; }
  _Any: { input: any; output: any; }
};

export type CheckoutRequest = {
  skuIds: Array<Scalars['String']['input']>;
  agentId: Scalars['String']['input'];
  airlineId: Scalars['String']['input'];
};

export type CheckoutResponse = {
  __typename?: 'CheckoutResponse';
  cartId: Scalars['String']['output'];
  checkoutId: Scalars['String']['output'];
  airofferid: Scalars['String']['output'];
  passengers?: Maybe<Array<Maybe<Passengers>>>;
  airlinecode?: Maybe<Scalars['String']['output']>;
  air: Air;
};

export type Air = {
  __typename?: 'air';
  price?: Maybe<Price>;
  connections?: Maybe<Array<Maybe<Connections>>>;
};

export type Connections = {
  __typename?: 'connections';
  originLocationCode?: Maybe<Scalars['String']['output']>;
  destinationLocationCode?: Maybe<Scalars['String']['output']>;
  flights?: Maybe<Array<Maybe<Flights>>>;
  duration?: Maybe<Scalars['Int']['output']>;
};

export type Flights = {
  __typename?: 'flights';
  id?: Maybe<Scalars['String']['output']>;
  cabin?: Maybe<Scalars['String']['output']>;
  bookingClass?: Maybe<Scalars['String']['output']>;
  statusCode?: Maybe<Scalars['String']['output']>;
  connectionTime?: Maybe<Scalars['Int']['output']>;
  fareFamilyCode?: Maybe<Scalars['String']['output']>;
};

export type Price = {
  __typename?: 'price';
  unitPrices?: Maybe<Array<Maybe<UnitPrices>>>;
  totalPrices?: Maybe<Array<Maybe<TotalPrices>>>;
};

export type UnitPrices = {
  __typename?: 'unitPrices';
  travelerIds?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  prices?: Maybe<Array<Maybe<Prices>>>;
};

export type Prices = {
  __typename?: 'prices';
  base?: Maybe<Scalars['Int']['output']>;
  total?: Maybe<Scalars['Int']['output']>;
  taxes?: Maybe<Array<Maybe<Taxes>>>;
  totalTaxes?: Maybe<Scalars['Int']['output']>;
  fees?: Maybe<Array<Maybe<Fees>>>;
  totalFees?: Maybe<Scalars['Int']['output']>;
};

export type TotalPrices = {
  __typename?: 'totalPrices';
  base?: Maybe<Scalars['Int']['output']>;
  total?: Maybe<Scalars['Int']['output']>;
  totalTaxes?: Maybe<Scalars['Int']['output']>;
  fees?: Maybe<Array<Maybe<Fees>>>;
  totalFees?: Maybe<Scalars['Int']['output']>;
};

export type Base = {
  __typename?: 'base';
  value?: Maybe<Scalars['Int']['output']>;
  currencyCode?: Maybe<Scalars['String']['output']>;
};

export type Total = {
  __typename?: 'total';
  value?: Maybe<Scalars['Int']['output']>;
  currencyCode?: Maybe<Scalars['String']['output']>;
};

export type Taxes = {
  __typename?: 'taxes';
  value?: Maybe<Scalars['Int']['output']>;
  currencyCode?: Maybe<Scalars['String']['output']>;
  code?: Maybe<Scalars['String']['output']>;
};

export type TotalTaxes = {
  __typename?: 'totalTaxes';
  value?: Maybe<Scalars['Int']['output']>;
  currencyCode?: Maybe<Scalars['String']['output']>;
};

export type TotalRefundableTaxes = {
  __typename?: 'totalRefundableTaxes';
  value?: Maybe<Scalars['Int']['output']>;
  currencyCode?: Maybe<Scalars['String']['output']>;
};

export type Fees = {
  __typename?: 'fees';
  value?: Maybe<Scalars['Int']['output']>;
  currencyCode?: Maybe<Scalars['String']['output']>;
  nature?: Maybe<Scalars['String']['output']>;
};

export type Totalfees = {
  __typename?: 'totalfees';
  value?: Maybe<Scalars['Int']['output']>;
  currencyCode?: Maybe<Scalars['String']['output']>;
};

export type Passengers = {
  __typename?: 'Passengers';
  passengerTypeCode: Scalars['String']['output'];
  passengerId: Scalars['String']['output'];
};

export type Query = {
  __typename?: 'Query';
  _empty?: Maybe<Scalars['String']['output']>;
  _service: _Service;
};

export type Mutation = {
  __typename?: 'Mutation';
  InitateCheckout?: Maybe<Response>;
};


export type MutationInitateCheckoutArgs = {
  CheckoutRequest?: InputMaybe<CheckoutRequest>;
};

export type Response = {
  __typename?: 'Response';
  warnings?: Maybe<Array<Maybe<Error>>>;
  response?: Maybe<CheckoutResponse>;
  dataList?: Maybe<Scalars['dataListJson']['output']>;
};

export type Error = {
  __typename?: 'Error';
  code: Scalars['String']['output'];
  message: Scalars['String']['output'];
  severity: Scalars['String']['output'];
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
  countryCode?: Maybe<Scalars['String']['output']>;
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
  CheckoutRequest: CheckoutRequest;
  dataListJson: ResolverTypeWrapper<Scalars['dataListJson']['output']>;
  CheckoutResponse: ResolverTypeWrapper<CheckoutResponse>;
  air: ResolverTypeWrapper<Air>;
  connections: ResolverTypeWrapper<Connections>;
  Int: ResolverTypeWrapper<Scalars['Int']['output']>;
  flights: ResolverTypeWrapper<Flights>;
  price: ResolverTypeWrapper<Price>;
  unitPrices: ResolverTypeWrapper<UnitPrices>;
  prices: ResolverTypeWrapper<Prices>;
  totalPrices: ResolverTypeWrapper<TotalPrices>;
  base: ResolverTypeWrapper<Base>;
  total: ResolverTypeWrapper<Total>;
  taxes: ResolverTypeWrapper<Taxes>;
  totalTaxes: ResolverTypeWrapper<TotalTaxes>;
  totalRefundableTaxes: ResolverTypeWrapper<TotalRefundableTaxes>;
  fees: ResolverTypeWrapper<Fees>;
  totalfees: ResolverTypeWrapper<Totalfees>;
  Passengers: ResolverTypeWrapper<Passengers>;
  Query: ResolverTypeWrapper<Record<PropertyKey, never>>;
  Mutation: ResolverTypeWrapper<Record<PropertyKey, never>>;
  Response: ResolverTypeWrapper<Response>;
  Error: ResolverTypeWrapper<Error>;
  dataList: ResolverTypeWrapper<DataList>;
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
  _FieldSet: ResolverTypeWrapper<Scalars['_FieldSet']['output']>;
  _Any: ResolverTypeWrapper<Scalars['_Any']['output']>;
  _Service: ResolverTypeWrapper<_Service>;
  Boolean: ResolverTypeWrapper<Scalars['Boolean']['output']>;
  String: ResolverTypeWrapper<Scalars['String']['output']>;
};

/** Mapping between all available schema types and the resolvers parents */
export type ResolversParentTypes = {
  CheckoutRequest: CheckoutRequest;
  dataListJson: Scalars['dataListJson']['output'];
  CheckoutResponse: CheckoutResponse;
  air: Air;
  connections: Connections;
  Int: Scalars['Int']['output'];
  flights: Flights;
  price: Price;
  unitPrices: UnitPrices;
  prices: Prices;
  totalPrices: TotalPrices;
  base: Base;
  total: Total;
  taxes: Taxes;
  totalTaxes: TotalTaxes;
  totalRefundableTaxes: TotalRefundableTaxes;
  fees: Fees;
  totalfees: Totalfees;
  Passengers: Passengers;
  Query: Record<PropertyKey, never>;
  Mutation: Record<PropertyKey, never>;
  Response: Response;
  Error: Error;
  dataList: DataList;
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

export interface DataListJsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['dataListJson'], any> {
  name: 'dataListJson';
}

export type CheckoutResponseResolvers<ContextType = any, ParentType extends ResolversParentTypes['CheckoutResponse'] = ResolversParentTypes['CheckoutResponse']> = {
  cartId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  checkoutId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  airofferid?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  passengers?: Resolver<Maybe<Array<Maybe<ResolversTypes['Passengers']>>>, ParentType, ContextType>;
  airlinecode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  air?: Resolver<ResolversTypes['air'], ParentType, ContextType>;
};

export type AirResolvers<ContextType = any, ParentType extends ResolversParentTypes['air'] = ResolversParentTypes['air']> = {
  price?: Resolver<Maybe<ResolversTypes['price']>, ParentType, ContextType>;
  connections?: Resolver<Maybe<Array<Maybe<ResolversTypes['connections']>>>, ParentType, ContextType>;
};

export type ConnectionsResolvers<ContextType = any, ParentType extends ResolversParentTypes['connections'] = ResolversParentTypes['connections']> = {
  originLocationCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  destinationLocationCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  flights?: Resolver<Maybe<Array<Maybe<ResolversTypes['flights']>>>, ParentType, ContextType>;
  duration?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
};

export type FlightsResolvers<ContextType = any, ParentType extends ResolversParentTypes['flights'] = ResolversParentTypes['flights']> = {
  id?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cabin?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  bookingClass?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  statusCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  connectionTime?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  fareFamilyCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type PriceResolvers<ContextType = any, ParentType extends ResolversParentTypes['price'] = ResolversParentTypes['price']> = {
  unitPrices?: Resolver<Maybe<Array<Maybe<ResolversTypes['unitPrices']>>>, ParentType, ContextType>;
  totalPrices?: Resolver<Maybe<Array<Maybe<ResolversTypes['totalPrices']>>>, ParentType, ContextType>;
};

export type UnitPricesResolvers<ContextType = any, ParentType extends ResolversParentTypes['unitPrices'] = ResolversParentTypes['unitPrices']> = {
  travelerIds?: Resolver<Maybe<Array<Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  prices?: Resolver<Maybe<Array<Maybe<ResolversTypes['prices']>>>, ParentType, ContextType>;
};

export type PricesResolvers<ContextType = any, ParentType extends ResolversParentTypes['prices'] = ResolversParentTypes['prices']> = {
  base?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  total?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  taxes?: Resolver<Maybe<Array<Maybe<ResolversTypes['taxes']>>>, ParentType, ContextType>;
  totalTaxes?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  fees?: Resolver<Maybe<Array<Maybe<ResolversTypes['fees']>>>, ParentType, ContextType>;
  totalFees?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
};

export type TotalPricesResolvers<ContextType = any, ParentType extends ResolversParentTypes['totalPrices'] = ResolversParentTypes['totalPrices']> = {
  base?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  total?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  totalTaxes?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  fees?: Resolver<Maybe<Array<Maybe<ResolversTypes['fees']>>>, ParentType, ContextType>;
  totalFees?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
};

export type BaseResolvers<ContextType = any, ParentType extends ResolversParentTypes['base'] = ResolversParentTypes['base']> = {
  value?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  currencyCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type TotalResolvers<ContextType = any, ParentType extends ResolversParentTypes['total'] = ResolversParentTypes['total']> = {
  value?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  currencyCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type TaxesResolvers<ContextType = any, ParentType extends ResolversParentTypes['taxes'] = ResolversParentTypes['taxes']> = {
  value?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  currencyCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type TotalTaxesResolvers<ContextType = any, ParentType extends ResolversParentTypes['totalTaxes'] = ResolversParentTypes['totalTaxes']> = {
  value?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  currencyCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type TotalRefundableTaxesResolvers<ContextType = any, ParentType extends ResolversParentTypes['totalRefundableTaxes'] = ResolversParentTypes['totalRefundableTaxes']> = {
  value?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  currencyCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type FeesResolvers<ContextType = any, ParentType extends ResolversParentTypes['fees'] = ResolversParentTypes['fees']> = {
  value?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  currencyCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  nature?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type TotalfeesResolvers<ContextType = any, ParentType extends ResolversParentTypes['totalfees'] = ResolversParentTypes['totalfees']> = {
  value?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  currencyCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type PassengersResolvers<ContextType = any, ParentType extends ResolversParentTypes['Passengers'] = ResolversParentTypes['Passengers']> = {
  passengerTypeCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  passengerId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type QueryResolvers<ContextType = any, ParentType extends ResolversParentTypes['Query'] = ResolversParentTypes['Query']> = {
  _empty?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  _service?: Resolver<ResolversTypes['_Service'], ParentType, ContextType>;
};

export type MutationResolvers<ContextType = any, ParentType extends ResolversParentTypes['Mutation'] = ResolversParentTypes['Mutation']> = {
  InitateCheckout?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, Partial<MutationInitateCheckoutArgs>>;
};

export type ResponseResolvers<ContextType = any, ParentType extends ResolversParentTypes['Response'] = ResolversParentTypes['Response']> = {
  warnings?: Resolver<Maybe<Array<Maybe<ResolversTypes['Error']>>>, ParentType, ContextType>;
  response?: Resolver<Maybe<ResolversTypes['CheckoutResponse']>, ParentType, ContextType>;
  dataList?: Resolver<Maybe<ResolversTypes['dataListJson']>, ParentType, ContextType>;
};

export type ErrorResolvers<ContextType = any, ParentType extends ResolversParentTypes['Error'] = ResolversParentTypes['Error']> = {
  code?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  message?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  severity?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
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
  countryCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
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
  dataListJson?: GraphQLScalarType;
  CheckoutResponse?: CheckoutResponseResolvers<ContextType>;
  air?: AirResolvers<ContextType>;
  connections?: ConnectionsResolvers<ContextType>;
  flights?: FlightsResolvers<ContextType>;
  price?: PriceResolvers<ContextType>;
  unitPrices?: UnitPricesResolvers<ContextType>;
  prices?: PricesResolvers<ContextType>;
  totalPrices?: TotalPricesResolvers<ContextType>;
  base?: BaseResolvers<ContextType>;
  total?: TotalResolvers<ContextType>;
  taxes?: TaxesResolvers<ContextType>;
  totalTaxes?: TotalTaxesResolvers<ContextType>;
  totalRefundableTaxes?: TotalRefundableTaxesResolvers<ContextType>;
  fees?: FeesResolvers<ContextType>;
  totalfees?: TotalfeesResolvers<ContextType>;
  Passengers?: PassengersResolvers<ContextType>;
  Query?: QueryResolvers<ContextType>;
  Mutation?: MutationResolvers<ContextType>;
  Response?: ResponseResolvers<ContextType>;
  Error?: ErrorResolvers<ContextType>;
  dataList?: DataListResolvers<ContextType>;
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
