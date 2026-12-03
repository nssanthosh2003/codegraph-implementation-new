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
  _FieldSet: { input: any; output: any; }
  _Any: { input: any; output: any; }
};

export type Query = {
  __typename?: 'Query';
  getSeatMap?: Maybe<SeatMapResponse>;
  _service: _Service;
};


export type QueryGetSeatMapArgs = {
  input: SeatMapInput;
};

export type SeatMapInput = {
  flightId: Scalars['String']['input'];
  checkoutId: Scalars['String']['input'];
};

export type Warning = {
  __typename?: 'Warning';
  code?: Maybe<Scalars['String']['output']>;
  detail?: Maybe<Scalars['String']['output']>;
};

export type Flight = {
  __typename?: 'Flight';
  marketingAirlineCode?: Maybe<Scalars['String']['output']>;
  marketingFlightNumber?: Maybe<Scalars['String']['output']>;
  departure?: Maybe<Location>;
  arrival?: Maybe<Location>;
  aircraftCode?: Maybe<Scalars['String']['output']>;
  aircraftConfigurationVersion?: Maybe<Scalars['String']['output']>;
  cabin?: Maybe<Scalars['String']['output']>;
};

export type Location = {
  __typename?: 'Location';
  locationCode?: Maybe<Scalars['String']['output']>;
};

export type DeckDimensions = {
  __typename?: 'DeckDimensions';
  width?: Maybe<Scalars['Int']['output']>;
  length?: Maybe<Scalars['Int']['output']>;
  startWingsX?: Maybe<Scalars['Int']['output']>;
  endWingsX?: Maybe<Scalars['Int']['output']>;
  exitRowsX?: Maybe<Array<Maybe<Scalars['Int']['output']>>>;
};

export type FirstAvailableSeat = {
  __typename?: 'FirstAvailableSeat';
  seatNumber?: Maybe<Scalars['String']['output']>;
  x?: Maybe<Scalars['Float']['output']>;
};

export type Coordinates = {
  __typename?: 'Coordinates';
  x?: Maybe<Scalars['Float']['output']>;
  y?: Maybe<Scalars['Float']['output']>;
};

export type Discount = {
  __typename?: 'Discount';
  originalTotal?: Maybe<Scalars['Float']['output']>;
  discountCode?: Maybe<Scalars['String']['output']>;
};

export type Price = {
  __typename?: 'Price';
  base?: Maybe<Scalars['Float']['output']>;
  total?: Maybe<Scalars['Float']['output']>;
  currencyCode?: Maybe<Scalars['String']['output']>;
  totalTaxes?: Maybe<Scalars['Float']['output']>;
  discount?: Maybe<Discount>;
};

export type CheapestSeat = {
  __typename?: 'CheapestSeat';
  cabin?: Maybe<Scalars['String']['output']>;
  seatNumber?: Maybe<Scalars['String']['output']>;
  travelers?: Maybe<Array<Maybe<TravelerPricing>>>;
  coordinates?: Maybe<Coordinates>;
};

export type Facility = {
  __typename?: 'Facility';
  code?: Maybe<Scalars['String']['output']>;
  column?: Maybe<Scalars['String']['output']>;
  row?: Maybe<Scalars['String']['output']>;
  position?: Maybe<Scalars['String']['output']>;
  coordinates?: Maybe<Coordinates>;
};

export type Seat = {
  __typename?: 'Seat';
  cabin?: Maybe<Scalars['String']['output']>;
  seatNumber?: Maybe<Scalars['String']['output']>;
  travelers?: Maybe<Array<Maybe<TravelerPricing>>>;
  coordinates?: Maybe<Coordinates>;
};

export type TravelerPricing = {
  __typename?: 'TravelerPricing';
  id?: Maybe<Scalars['String']['output']>;
  seatAvailabilityStatus?: Maybe<Scalars['String']['output']>;
  seatCharacteristicsCodes?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  prices?: Maybe<Array<Maybe<Price>>>;
  associatedOfferItem?: Maybe<AssociatedOfferItem>;
  packServiceIds?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
};

export type AssociatedOfferItem = {
  __typename?: 'AssociatedOfferItem';
  id?: Maybe<Scalars['String']['output']>;
  type?: Maybe<Scalars['String']['output']>;
  href?: Maybe<Scalars['String']['output']>;
};

export type Deck = {
  __typename?: 'Deck';
  deckType?: Maybe<Scalars['String']['output']>;
  deckDimensions?: Maybe<DeckDimensions>;
  firstAvailableSeat?: Maybe<FirstAvailableSeat>;
  cheapestSeat?: Maybe<CheapestSeat>;
  facilities?: Maybe<Array<Maybe<Facility>>>;
  seats?: Maybe<Array<Maybe<Seat>>>;
};

export type SeatMap = {
  __typename?: 'SeatMap';
  computedCoordinates?: Maybe<Scalars['Boolean']['output']>;
  decks?: Maybe<Array<Maybe<Deck>>>;
};

export type SeatMapData = {
  __typename?: 'SeatMapData';
  flight?: Maybe<Flight>;
  seatmaps?: Maybe<Array<Maybe<SeatMap>>>;
};

export type SeatMapResponse = {
  __typename?: 'SeatMapResponse';
  warnings?: Maybe<Array<Maybe<Warning>>>;
  data?: Maybe<SeatMapData>;
  dataLists?: Maybe<Scalars['DataListsJson']['output']>;
};

export type DataLists = {
  __typename?: 'DataLists';
  cabins?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  flights?: Maybe<FlightData>;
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
  __typename?: 'currencydata';
  name?: Maybe<Scalars['String']['output']>;
  decimalPlaces?: Maybe<Scalars['Int']['output']>;
};

export type BookingStatusData = {
  __typename?: 'bookingStatusData';
  name?: Maybe<Scalars['String']['output']>;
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
  marketingAirlineCode: Scalars['String']['output'];
  operatingAirlineCode: Scalars['String']['output'];
  marketingFlightNumber: Scalars['String']['output'];
  departure: FlightLocation;
  arrival: FlightLocation;
  aircraftCode: Scalars['String']['output'];
  duration: Scalars['Int']['output'];
  isOpenSegment: Scalars['Boolean']['output'];
  isSecureFlight: Scalars['Boolean']['output'];
};

export type FlightLocation = {
  __typename?: 'FlightLocation';
  locationCode: Scalars['String']['output'];
  dateTime: Scalars['String']['output'];
  terminal?: Maybe<Scalars['String']['output']>;
};

export type Mutation = {
  __typename?: 'Mutation';
  deleteSeatMap?: Maybe<DeleteSeatMapResponse>;
};


export type MutationDeleteSeatMapArgs = {
  input: DeleteSeatMapInput;
};

export type DeleteSeatMapInput = {
  checkoutId: Scalars['String']['input'];
  seatIds: Array<Scalars['String']['input']>;
};

export type DeleteSeatMapResponse = {
  __typename?: 'DeleteSeatMapResponse';
  success: Scalars['Boolean']['output'];
  message?: Maybe<Scalars['String']['output']>;
  code?: Maybe<Scalars['Int']['output']>;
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
  Query: ResolverTypeWrapper<Record<PropertyKey, never>>;
  DataListsJson: ResolverTypeWrapper<Scalars['DataListsJson']['output']>;
  SeatMapInput: SeatMapInput;
  Warning: ResolverTypeWrapper<Warning>;
  Flight: ResolverTypeWrapper<Flight>;
  Location: ResolverTypeWrapper<Location>;
  DeckDimensions: ResolverTypeWrapper<DeckDimensions>;
  Int: ResolverTypeWrapper<Scalars['Int']['output']>;
  FirstAvailableSeat: ResolverTypeWrapper<FirstAvailableSeat>;
  Float: ResolverTypeWrapper<Scalars['Float']['output']>;
  Coordinates: ResolverTypeWrapper<Coordinates>;
  Discount: ResolverTypeWrapper<Discount>;
  Price: ResolverTypeWrapper<Price>;
  CheapestSeat: ResolverTypeWrapper<CheapestSeat>;
  Facility: ResolverTypeWrapper<Facility>;
  Seat: ResolverTypeWrapper<Seat>;
  TravelerPricing: ResolverTypeWrapper<TravelerPricing>;
  AssociatedOfferItem: ResolverTypeWrapper<AssociatedOfferItem>;
  Deck: ResolverTypeWrapper<Deck>;
  SeatMap: ResolverTypeWrapper<SeatMap>;
  SeatMapData: ResolverTypeWrapper<SeatMapData>;
  SeatMapResponse: ResolverTypeWrapper<SeatMapResponse>;
  DataLists: ResolverTypeWrapper<DataLists>;
  currencydata: ResolverTypeWrapper<Currencydata>;
  bookingStatusData: ResolverTypeWrapper<BookingStatusData>;
  CountryData: ResolverTypeWrapper<CountryData>;
  AirlineData: ResolverTypeWrapper<AirlineData>;
  AircraftData: ResolverTypeWrapper<AircraftData>;
  TaxData: ResolverTypeWrapper<TaxData>;
  MealData: ResolverTypeWrapper<MealData>;
  LocationData: ResolverTypeWrapper<LocationData>;
  FlightData: ResolverTypeWrapper<FlightData>;
  FlightLocation: ResolverTypeWrapper<FlightLocation>;
  Mutation: ResolverTypeWrapper<Record<PropertyKey, never>>;
  DeleteSeatMapInput: DeleteSeatMapInput;
  DeleteSeatMapResponse: ResolverTypeWrapper<DeleteSeatMapResponse>;
  _FieldSet: ResolverTypeWrapper<Scalars['_FieldSet']['output']>;
  _Any: ResolverTypeWrapper<Scalars['_Any']['output']>;
  _Service: ResolverTypeWrapper<_Service>;
  Boolean: ResolverTypeWrapper<Scalars['Boolean']['output']>;
  String: ResolverTypeWrapper<Scalars['String']['output']>;
};

/** Mapping between all available schema types and the resolvers parents */
export type ResolversParentTypes = {
  Query: Record<PropertyKey, never>;
  DataListsJson: Scalars['DataListsJson']['output'];
  SeatMapInput: SeatMapInput;
  Warning: Warning;
  Flight: Flight;
  Location: Location;
  DeckDimensions: DeckDimensions;
  Int: Scalars['Int']['output'];
  FirstAvailableSeat: FirstAvailableSeat;
  Float: Scalars['Float']['output'];
  Coordinates: Coordinates;
  Discount: Discount;
  Price: Price;
  CheapestSeat: CheapestSeat;
  Facility: Facility;
  Seat: Seat;
  TravelerPricing: TravelerPricing;
  AssociatedOfferItem: AssociatedOfferItem;
  Deck: Deck;
  SeatMap: SeatMap;
  SeatMapData: SeatMapData;
  SeatMapResponse: SeatMapResponse;
  DataLists: DataLists;
  currencydata: Currencydata;
  bookingStatusData: BookingStatusData;
  CountryData: CountryData;
  AirlineData: AirlineData;
  AircraftData: AircraftData;
  TaxData: TaxData;
  MealData: MealData;
  LocationData: LocationData;
  FlightData: FlightData;
  FlightLocation: FlightLocation;
  Mutation: Record<PropertyKey, never>;
  DeleteSeatMapInput: DeleteSeatMapInput;
  DeleteSeatMapResponse: DeleteSeatMapResponse;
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
  getSeatMap?: Resolver<Maybe<ResolversTypes['SeatMapResponse']>, ParentType, ContextType, RequireFields<QueryGetSeatMapArgs, 'input'>>;
  _service?: Resolver<ResolversTypes['_Service'], ParentType, ContextType>;
};

export interface DataListsJsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['DataListsJson'], any> {
  name: 'DataListsJson';
}

export type WarningResolvers<ContextType = any, ParentType extends ResolversParentTypes['Warning'] = ResolversParentTypes['Warning']> = {
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  detail?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type FlightResolvers<ContextType = any, ParentType extends ResolversParentTypes['Flight'] = ResolversParentTypes['Flight']> = {
  marketingAirlineCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  marketingFlightNumber?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  departure?: Resolver<Maybe<ResolversTypes['Location']>, ParentType, ContextType>;
  arrival?: Resolver<Maybe<ResolversTypes['Location']>, ParentType, ContextType>;
  aircraftCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  aircraftConfigurationVersion?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cabin?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type LocationResolvers<ContextType = any, ParentType extends ResolversParentTypes['Location'] = ResolversParentTypes['Location']> = {
  locationCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type DeckDimensionsResolvers<ContextType = any, ParentType extends ResolversParentTypes['DeckDimensions'] = ResolversParentTypes['DeckDimensions']> = {
  width?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  length?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  startWingsX?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  endWingsX?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  exitRowsX?: Resolver<Maybe<Array<Maybe<ResolversTypes['Int']>>>, ParentType, ContextType>;
};

export type FirstAvailableSeatResolvers<ContextType = any, ParentType extends ResolversParentTypes['FirstAvailableSeat'] = ResolversParentTypes['FirstAvailableSeat']> = {
  seatNumber?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  x?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
};

export type CoordinatesResolvers<ContextType = any, ParentType extends ResolversParentTypes['Coordinates'] = ResolversParentTypes['Coordinates']> = {
  x?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  y?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
};

export type DiscountResolvers<ContextType = any, ParentType extends ResolversParentTypes['Discount'] = ResolversParentTypes['Discount']> = {
  originalTotal?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  discountCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type PriceResolvers<ContextType = any, ParentType extends ResolversParentTypes['Price'] = ResolversParentTypes['Price']> = {
  base?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  total?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  currencyCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  totalTaxes?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  discount?: Resolver<Maybe<ResolversTypes['Discount']>, ParentType, ContextType>;
};

export type CheapestSeatResolvers<ContextType = any, ParentType extends ResolversParentTypes['CheapestSeat'] = ResolversParentTypes['CheapestSeat']> = {
  cabin?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  seatNumber?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  travelers?: Resolver<Maybe<Array<Maybe<ResolversTypes['TravelerPricing']>>>, ParentType, ContextType>;
  coordinates?: Resolver<Maybe<ResolversTypes['Coordinates']>, ParentType, ContextType>;
};

export type FacilityResolvers<ContextType = any, ParentType extends ResolversParentTypes['Facility'] = ResolversParentTypes['Facility']> = {
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  column?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  row?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  position?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  coordinates?: Resolver<Maybe<ResolversTypes['Coordinates']>, ParentType, ContextType>;
};

export type SeatResolvers<ContextType = any, ParentType extends ResolversParentTypes['Seat'] = ResolversParentTypes['Seat']> = {
  cabin?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  seatNumber?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  travelers?: Resolver<Maybe<Array<Maybe<ResolversTypes['TravelerPricing']>>>, ParentType, ContextType>;
  coordinates?: Resolver<Maybe<ResolversTypes['Coordinates']>, ParentType, ContextType>;
};

export type TravelerPricingResolvers<ContextType = any, ParentType extends ResolversParentTypes['TravelerPricing'] = ResolversParentTypes['TravelerPricing']> = {
  id?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  seatAvailabilityStatus?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  seatCharacteristicsCodes?: Resolver<Maybe<Array<Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  prices?: Resolver<Maybe<Array<Maybe<ResolversTypes['Price']>>>, ParentType, ContextType>;
  associatedOfferItem?: Resolver<Maybe<ResolversTypes['AssociatedOfferItem']>, ParentType, ContextType>;
  packServiceIds?: Resolver<Maybe<Array<Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
};

export type AssociatedOfferItemResolvers<ContextType = any, ParentType extends ResolversParentTypes['AssociatedOfferItem'] = ResolversParentTypes['AssociatedOfferItem']> = {
  id?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  type?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  href?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type DeckResolvers<ContextType = any, ParentType extends ResolversParentTypes['Deck'] = ResolversParentTypes['Deck']> = {
  deckType?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  deckDimensions?: Resolver<Maybe<ResolversTypes['DeckDimensions']>, ParentType, ContextType>;
  firstAvailableSeat?: Resolver<Maybe<ResolversTypes['FirstAvailableSeat']>, ParentType, ContextType>;
  cheapestSeat?: Resolver<Maybe<ResolversTypes['CheapestSeat']>, ParentType, ContextType>;
  facilities?: Resolver<Maybe<Array<Maybe<ResolversTypes['Facility']>>>, ParentType, ContextType>;
  seats?: Resolver<Maybe<Array<Maybe<ResolversTypes['Seat']>>>, ParentType, ContextType>;
};

export type SeatMapResolvers<ContextType = any, ParentType extends ResolversParentTypes['SeatMap'] = ResolversParentTypes['SeatMap']> = {
  computedCoordinates?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  decks?: Resolver<Maybe<Array<Maybe<ResolversTypes['Deck']>>>, ParentType, ContextType>;
};

export type SeatMapDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['SeatMapData'] = ResolversParentTypes['SeatMapData']> = {
  flight?: Resolver<Maybe<ResolversTypes['Flight']>, ParentType, ContextType>;
  seatmaps?: Resolver<Maybe<Array<Maybe<ResolversTypes['SeatMap']>>>, ParentType, ContextType>;
};

export type SeatMapResponseResolvers<ContextType = any, ParentType extends ResolversParentTypes['SeatMapResponse'] = ResolversParentTypes['SeatMapResponse']> = {
  warnings?: Resolver<Maybe<Array<Maybe<ResolversTypes['Warning']>>>, ParentType, ContextType>;
  data?: Resolver<Maybe<ResolversTypes['SeatMapData']>, ParentType, ContextType>;
  dataLists?: Resolver<Maybe<ResolversTypes['DataListsJson']>, ParentType, ContextType>;
};

export type DataListsResolvers<ContextType = any, ParentType extends ResolversParentTypes['DataLists'] = ResolversParentTypes['DataLists']> = {
  cabins?: Resolver<Maybe<Array<Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  flights?: Resolver<Maybe<ResolversTypes['FlightData']>, ParentType, ContextType>;
  location?: Resolver<Maybe<ResolversTypes['LocationData']>, ParentType, ContextType>;
  currency?: Resolver<Maybe<ResolversTypes['currencydata']>, ParentType, ContextType>;
  bookingStatus?: Resolver<Maybe<ResolversTypes['bookingStatusData']>, ParentType, ContextType>;
  airline?: Resolver<Maybe<ResolversTypes['AirlineData']>, ParentType, ContextType>;
  country?: Resolver<Maybe<ResolversTypes['CountryData']>, ParentType, ContextType>;
  aircraft?: Resolver<Maybe<ResolversTypes['AircraftData']>, ParentType, ContextType>;
  tax?: Resolver<Maybe<ResolversTypes['TaxData']>, ParentType, ContextType>;
  meal?: Resolver<Maybe<ResolversTypes['MealData']>, ParentType, ContextType>;
};

export type CurrencydataResolvers<ContextType = any, ParentType extends ResolversParentTypes['currencydata'] = ResolversParentTypes['currencydata']> = {
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  decimalPlaces?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
};

export type BookingStatusDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['bookingStatusData'] = ResolversParentTypes['bookingStatusData']> = {
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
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
  marketingAirlineCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  operatingAirlineCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  marketingFlightNumber?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  departure?: Resolver<ResolversTypes['FlightLocation'], ParentType, ContextType>;
  arrival?: Resolver<ResolversTypes['FlightLocation'], ParentType, ContextType>;
  aircraftCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  duration?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  isOpenSegment?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  isSecureFlight?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
};

export type FlightLocationResolvers<ContextType = any, ParentType extends ResolversParentTypes['FlightLocation'] = ResolversParentTypes['FlightLocation']> = {
  locationCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  dateTime?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  terminal?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type MutationResolvers<ContextType = any, ParentType extends ResolversParentTypes['Mutation'] = ResolversParentTypes['Mutation']> = {
  deleteSeatMap?: Resolver<Maybe<ResolversTypes['DeleteSeatMapResponse']>, ParentType, ContextType, RequireFields<MutationDeleteSeatMapArgs, 'input'>>;
};

export type DeleteSeatMapResponseResolvers<ContextType = any, ParentType extends ResolversParentTypes['DeleteSeatMapResponse'] = ResolversParentTypes['DeleteSeatMapResponse']> = {
  success?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  message?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  code?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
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
  DataListsJson?: GraphQLScalarType;
  Warning?: WarningResolvers<ContextType>;
  Flight?: FlightResolvers<ContextType>;
  Location?: LocationResolvers<ContextType>;
  DeckDimensions?: DeckDimensionsResolvers<ContextType>;
  FirstAvailableSeat?: FirstAvailableSeatResolvers<ContextType>;
  Coordinates?: CoordinatesResolvers<ContextType>;
  Discount?: DiscountResolvers<ContextType>;
  Price?: PriceResolvers<ContextType>;
  CheapestSeat?: CheapestSeatResolvers<ContextType>;
  Facility?: FacilityResolvers<ContextType>;
  Seat?: SeatResolvers<ContextType>;
  TravelerPricing?: TravelerPricingResolvers<ContextType>;
  AssociatedOfferItem?: AssociatedOfferItemResolvers<ContextType>;
  Deck?: DeckResolvers<ContextType>;
  SeatMap?: SeatMapResolvers<ContextType>;
  SeatMapData?: SeatMapDataResolvers<ContextType>;
  SeatMapResponse?: SeatMapResponseResolvers<ContextType>;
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
  Mutation?: MutationResolvers<ContextType>;
  DeleteSeatMapResponse?: DeleteSeatMapResponseResolvers<ContextType>;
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
