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
  JSON: { input: any; output: any; }
  _FieldSet: { input: any; output: any; }
  _Any: { input: any; output: any; }
};

export type SeatServicesInput = {
  checkoutId: Scalars['String']['input'];
  traveller: Array<TravellerSeatServiceInput>;
};

export type TravellerSeatServiceInput = {
  id: Scalars['String']['input'];
  seat?: InputMaybe<Array<InputMaybe<TravellerSeatInput>>>;
  services?: InputMaybe<Array<InputMaybe<TravellerServiceInput>>>;
};

export type Mutation = {
  __typename?: 'Mutation';
  deleteSeatMap?: Maybe<DeleteSeatMapResponse>;
  updateSeat: UpdateSeatResponse;
  addSeat?: Maybe<SeatResponse>;
  addSeatServices?: Maybe<SeatServicesResponse>;
  deleteSeatServices: DeleteSeatServicesResponse;
  updateSeatServices: UpdateSeatServicesResponse;
  addService?: Maybe<ServicesResponse>;
  addPostOrderSeats?: Maybe<SeatResponse>;
  addPostOrderServices?: Maybe<ServicesResponse>;
};


export type MutationDeleteSeatMapArgs = {
  input: DeleteSeatMapInput;
};


export type MutationUpdateSeatArgs = {
  input: UpdateSeatInput;
};


export type MutationAddSeatArgs = {
  input: SeatInput;
};


export type MutationAddSeatServicesArgs = {
  input: SeatServicesInput;
};


export type MutationDeleteSeatServicesArgs = {
  input: DeleteSeatServicesInput;
};


export type MutationUpdateSeatServicesArgs = {
  input: UpdateSeatServicesInput;
};


export type MutationAddServiceArgs = {
  input: ServicesInput;
};


export type MutationAddPostOrderSeatsArgs = {
  input: PostOrderAddSeatInput;
};


export type MutationAddPostOrderServicesArgs = {
  input: PostOrderAddServiceInput;
};

export type SeatServicesResponse = {
  __typename?: 'SeatServicesResponse';
  data?: Maybe<SeatServicesData>;
  dataLists?: Maybe<Scalars['JSON']['output']>;
  errors?: Maybe<Array<Maybe<SeatServiceError>>>;
};

export type SeatServiceError = {
  __typename?: 'SeatServiceError';
  code: Scalars['String']['output'];
  severity: Scalars['Int']['output'];
  message: Scalars['String']['output'];
};

export type Traveller = {
  __typename?: 'Traveller';
  id: Scalars['String']['output'];
  seat?: Maybe<Array<Maybe<TravellerSeat>>>;
  services?: Maybe<Array<Maybe<TravellerService>>>;
};

export type TravellerSeat = {
  __typename?: 'TravellerSeat';
  flightId: Scalars['String']['output'];
  seat: Scalars['String']['output'];
};

export type TravellerService = {
  __typename?: 'TravellerService';
  quantity: Scalars['Int']['output'];
  id: Scalars['String']['output'];
  inputs?: Maybe<Array<Maybe<ServiceInput>>>;
};

export type ServiceInput = {
  __typename?: 'ServiceInput';
  code: Scalars['String']['output'];
  value: Scalars['JSON']['output'];
};

export type ServicesInput = {
  checkoutId: Scalars['String']['input'];
  traveller: Array<TravellerInput>;
};

export type TravellerInput = {
  id: Scalars['String']['input'];
  services?: InputMaybe<Array<InputMaybe<TravellerServiceInput>>>;
};

export type TravellerServiceInput = {
  quantity: Scalars['Int']['input'];
  id: Scalars['String']['input'];
  inputs?: InputMaybe<Array<InputMaybe<ServiceInputData>>>;
};

export type ServiceInputData = {
  code: Scalars['String']['input'];
  value: Scalars['JSON']['input'];
};

export type DeleteSeatServicesInput = {
  checkoutId: Scalars['String']['input'];
  serviceIds: Array<Scalars['String']['input']>;
};

export type DeleteSeatServicesResponse = {
  __typename?: 'DeleteSeatServicesResponse';
  success?: Maybe<Scalars['Boolean']['output']>;
  message?: Maybe<Scalars['String']['output']>;
  code: Scalars['Int']['output'];
};

export type UpdateSeatServicesInput = {
  checkoutId: Scalars['String']['input'];
  serviceIds: Scalars['String']['input'];
};

export type UpdateSeatServicesResponse = {
  __typename?: 'UpdateSeatServicesResponse';
  success: Scalars['Boolean']['output'];
};

export type Service = {
  __typename?: 'Service';
  id: Scalars['String']['output'];
  descriptions?: Maybe<Array<Maybe<Description>>>;
  flightIds?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  travelerId?: Maybe<Scalars['String']['output']>;
  quantity?: Maybe<Scalars['Int']['output']>;
  parameters?: Maybe<Array<Maybe<Parameters>>>;
  packDetails?: Maybe<PackDetails>;
  prices?: Maybe<ServicePrices>;
};

export type ServicePrices = {
  __typename?: 'ServicePrices';
  unitPrices?: Maybe<Array<UnitPrice>>;
  totalPrices?: Maybe<Array<TotalPrice>>;
};

export type UnitPrice = {
  __typename?: 'UnitPrice';
  travelerIds: Array<Scalars['String']['output']>;
  prices: Array<Price>;
  flightIds?: Maybe<Array<Scalars['String']['output']>>;
};

export type TotalPrice = {
  __typename?: 'TotalPrice';
  base: Scalars['Float']['output'];
  total: Scalars['Float']['output'];
  currencyCode: Scalars['String']['output'];
  totalTaxes?: Maybe<Scalars['Float']['output']>;
  totalSurcharges?: Maybe<Scalars['Float']['output']>;
  discount?: Maybe<Discount>;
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

export type PackDetails = {
  __typename?: 'PackDetails';
  subServiceIds?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
};

export type Parameters = {
  __typename?: 'Parameters';
  code?: Maybe<Scalars['String']['output']>;
  value?: Maybe<Scalars['String']['output']>;
};

export type Description = {
  __typename?: 'Description';
  type: Scalars['String']['output'];
  content: Scalars['String']['output'];
};

export type ServicesResponse = {
  __typename?: 'ServicesResponse';
  data?: Maybe<Array<Maybe<Service>>>;
  dataLists?: Maybe<Scalars['JSON']['output']>;
};

export type SeatInput = {
  checkoutId: Scalars['String']['input'];
  traveller: Array<SeatTravellerInput>;
};

export type SeatTravellerInput = {
  id: Scalars['String']['input'];
  seat: Array<InputMaybe<TravellerSeatInput>>;
};

export type TravellerSeatInput = {
  flightId: Scalars['String']['input'];
  seat: Scalars['String']['input'];
  bundleId?: InputMaybe<Scalars['String']['input']>;
  associatedOfferItem?: InputMaybe<AssociatedOfferItem>;
};

export type AssociatedOfferItem = {
  id: Scalars['String']['input'];
  type: Scalars['String']['input'];
  href: Scalars['String']['input'];
};

export type Query = {
  __typename?: 'Query';
  health?: Maybe<Scalars['String']['output']>;
  _service: _Service;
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

export type UpdateSeatInput = {
  checkoutId?: InputMaybe<Scalars['String']['input']>;
  seats: Array<UpdateSeatItemInput>;
};

export type UpdateSeatItemInput = {
  id: Scalars['String']['input'];
  flightId: Scalars['String']['input'];
  seatSelections: Array<SeatSelections>;
};

export type SeatSelections = {
  seatNumber: Scalars['String']['input'];
  travelerId: Scalars['String']['input'];
};

export type UpdateSeatResponse = {
  __typename?: 'UpdateSeatResponse';
  success: Scalars['Boolean']['output'];
  message?: Maybe<Scalars['String']['output']>;
  code?: Maybe<Scalars['Int']['output']>;
  data: Array<UpdatedSeatData>;
};

export type UpdatedSeatData = {
  __typename?: 'UpdatedSeatData';
  flightId: Scalars['String']['output'];
  seat: Array<UpdatedSeat>;
};

export type UpdatedSeat = {
  __typename?: 'UpdatedSeat';
  seatNumber: Scalars['String']['output'];
  travelerId: Scalars['String']['output'];
  seatCharacteristics?: Maybe<Array<Maybe<SeatCharacteristic>>>;
  isExempted?: Maybe<Scalars['Boolean']['output']>;
  isChargeable?: Maybe<Scalars['Boolean']['output']>;
};

export type SeatCharacteristic = {
  __typename?: 'SeatCharacteristic';
  code: Scalars['String']['output'];
};

export type SeatServicesData = {
  __typename?: 'SeatServicesData';
  seats?: Maybe<Array<Maybe<SeatGroup>>>;
  services?: Maybe<Array<Maybe<Service>>>;
};

export type SeatResponse = {
  __typename?: 'SeatResponse';
  data?: Maybe<SeatServicesData>;
  dataLists?: Maybe<Scalars['JSON']['output']>;
};

export type SeatGroup = {
  __typename?: 'SeatGroup';
  id?: Maybe<Scalars['String']['output']>;
  flightId?: Maybe<Scalars['String']['output']>;
  seat?: Maybe<Array<Maybe<Seat>>>;
};

export type Seat = {
  __typename?: 'Seat';
  travelerId: Scalars['String']['output'];
  seatNumber: Scalars['String']['output'];
  seatCharacteristics?: Maybe<Array<Maybe<SeatCharacteristic>>>;
  isExempted?: Maybe<Scalars['Boolean']['output']>;
  isChargeable?: Maybe<Scalars['Boolean']['output']>;
  type?: Maybe<Scalars['String']['output']>;
  category?: Maybe<Scalars['String']['output']>;
  Services?: Maybe<Scalars['String']['output']>;
  prices?: Maybe<SeatPrices>;
};

export type SeatPrices = {
  __typename?: 'SeatPrices';
  unitPrices?: Maybe<Array<UnitPrice>>;
  totalPrices?: Maybe<Array<TotalPrice>>;
};

export type PostOrderAddSeatInput = {
  orderId: Scalars['String']['input'];
  traveller: Array<SeatTravellerInput>;
};

export type PostOrderAddServiceInput = {
  orderId: Scalars['String']['input'];
  traveller: Array<TravellerInput>;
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
  SeatServicesInput: SeatServicesInput;
  TravellerSeatServiceInput: TravellerSeatServiceInput;
  Mutation: ResolverTypeWrapper<Record<PropertyKey, never>>;
  SeatServicesResponse: ResolverTypeWrapper<SeatServicesResponse>;
  SeatServiceError: ResolverTypeWrapper<SeatServiceError>;
  Int: ResolverTypeWrapper<Scalars['Int']['output']>;
  Traveller: ResolverTypeWrapper<Traveller>;
  TravellerSeat: ResolverTypeWrapper<TravellerSeat>;
  TravellerService: ResolverTypeWrapper<TravellerService>;
  ServiceInput: ResolverTypeWrapper<ServiceInput>;
  ServicesInput: ServicesInput;
  TravellerInput: TravellerInput;
  TravellerServiceInput: TravellerServiceInput;
  ServiceInputData: ServiceInputData;
  DeleteSeatServicesInput: DeleteSeatServicesInput;
  DeleteSeatServicesResponse: ResolverTypeWrapper<DeleteSeatServicesResponse>;
  UpdateSeatServicesInput: UpdateSeatServicesInput;
  UpdateSeatServicesResponse: ResolverTypeWrapper<UpdateSeatServicesResponse>;
  Service: ResolverTypeWrapper<Service>;
  ServicePrices: ResolverTypeWrapper<ServicePrices>;
  UnitPrice: ResolverTypeWrapper<UnitPrice>;
  TotalPrice: ResolverTypeWrapper<TotalPrice>;
  Float: ResolverTypeWrapper<Scalars['Float']['output']>;
  Discount: ResolverTypeWrapper<Discount>;
  Price: ResolverTypeWrapper<Price>;
  PackDetails: ResolverTypeWrapper<PackDetails>;
  Parameters: ResolverTypeWrapper<Parameters>;
  Description: ResolverTypeWrapper<Description>;
  ServicesResponse: ResolverTypeWrapper<ServicesResponse>;
  SeatInput: SeatInput;
  SeatTravellerInput: SeatTravellerInput;
  TravellerSeatInput: TravellerSeatInput;
  AssociatedOfferItem: AssociatedOfferItem;
  Query: ResolverTypeWrapper<Record<PropertyKey, never>>;
  JSON: ResolverTypeWrapper<Scalars['JSON']['output']>;
  DeleteSeatMapInput: DeleteSeatMapInput;
  DeleteSeatMapResponse: ResolverTypeWrapper<DeleteSeatMapResponse>;
  UpdateSeatInput: UpdateSeatInput;
  UpdateSeatItemInput: UpdateSeatItemInput;
  SeatSelections: SeatSelections;
  UpdateSeatResponse: ResolverTypeWrapper<UpdateSeatResponse>;
  UpdatedSeatData: ResolverTypeWrapper<UpdatedSeatData>;
  UpdatedSeat: ResolverTypeWrapper<UpdatedSeat>;
  SeatCharacteristic: ResolverTypeWrapper<SeatCharacteristic>;
  SeatServicesData: ResolverTypeWrapper<SeatServicesData>;
  SeatResponse: ResolverTypeWrapper<SeatResponse>;
  SeatGroup: ResolverTypeWrapper<SeatGroup>;
  Seat: ResolverTypeWrapper<Seat>;
  SeatPrices: ResolverTypeWrapper<SeatPrices>;
  PostOrderAddSeatInput: PostOrderAddSeatInput;
  PostOrderAddServiceInput: PostOrderAddServiceInput;
  _FieldSet: ResolverTypeWrapper<Scalars['_FieldSet']['output']>;
  _Any: ResolverTypeWrapper<Scalars['_Any']['output']>;
  _Service: ResolverTypeWrapper<_Service>;
  Boolean: ResolverTypeWrapper<Scalars['Boolean']['output']>;
  String: ResolverTypeWrapper<Scalars['String']['output']>;
};

/** Mapping between all available schema types and the resolvers parents */
export type ResolversParentTypes = {
  SeatServicesInput: SeatServicesInput;
  TravellerSeatServiceInput: TravellerSeatServiceInput;
  Mutation: Record<PropertyKey, never>;
  SeatServicesResponse: SeatServicesResponse;
  SeatServiceError: SeatServiceError;
  Int: Scalars['Int']['output'];
  Traveller: Traveller;
  TravellerSeat: TravellerSeat;
  TravellerService: TravellerService;
  ServiceInput: ServiceInput;
  ServicesInput: ServicesInput;
  TravellerInput: TravellerInput;
  TravellerServiceInput: TravellerServiceInput;
  ServiceInputData: ServiceInputData;
  DeleteSeatServicesInput: DeleteSeatServicesInput;
  DeleteSeatServicesResponse: DeleteSeatServicesResponse;
  UpdateSeatServicesInput: UpdateSeatServicesInput;
  UpdateSeatServicesResponse: UpdateSeatServicesResponse;
  Service: Service;
  ServicePrices: ServicePrices;
  UnitPrice: UnitPrice;
  TotalPrice: TotalPrice;
  Float: Scalars['Float']['output'];
  Discount: Discount;
  Price: Price;
  PackDetails: PackDetails;
  Parameters: Parameters;
  Description: Description;
  ServicesResponse: ServicesResponse;
  SeatInput: SeatInput;
  SeatTravellerInput: SeatTravellerInput;
  TravellerSeatInput: TravellerSeatInput;
  AssociatedOfferItem: AssociatedOfferItem;
  Query: Record<PropertyKey, never>;
  JSON: Scalars['JSON']['output'];
  DeleteSeatMapInput: DeleteSeatMapInput;
  DeleteSeatMapResponse: DeleteSeatMapResponse;
  UpdateSeatInput: UpdateSeatInput;
  UpdateSeatItemInput: UpdateSeatItemInput;
  SeatSelections: SeatSelections;
  UpdateSeatResponse: UpdateSeatResponse;
  UpdatedSeatData: UpdatedSeatData;
  UpdatedSeat: UpdatedSeat;
  SeatCharacteristic: SeatCharacteristic;
  SeatServicesData: SeatServicesData;
  SeatResponse: SeatResponse;
  SeatGroup: SeatGroup;
  Seat: Seat;
  SeatPrices: SeatPrices;
  PostOrderAddSeatInput: PostOrderAddSeatInput;
  PostOrderAddServiceInput: PostOrderAddServiceInput;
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

export type MutationResolvers<ContextType = any, ParentType extends ResolversParentTypes['Mutation'] = ResolversParentTypes['Mutation']> = {
  deleteSeatMap?: Resolver<Maybe<ResolversTypes['DeleteSeatMapResponse']>, ParentType, ContextType, RequireFields<MutationDeleteSeatMapArgs, 'input'>>;
  updateSeat?: Resolver<ResolversTypes['UpdateSeatResponse'], ParentType, ContextType, RequireFields<MutationUpdateSeatArgs, 'input'>>;
  addSeat?: Resolver<Maybe<ResolversTypes['SeatResponse']>, ParentType, ContextType, RequireFields<MutationAddSeatArgs, 'input'>>;
  addSeatServices?: Resolver<Maybe<ResolversTypes['SeatServicesResponse']>, ParentType, ContextType, RequireFields<MutationAddSeatServicesArgs, 'input'>>;
  deleteSeatServices?: Resolver<ResolversTypes['DeleteSeatServicesResponse'], ParentType, ContextType, RequireFields<MutationDeleteSeatServicesArgs, 'input'>>;
  updateSeatServices?: Resolver<ResolversTypes['UpdateSeatServicesResponse'], ParentType, ContextType, RequireFields<MutationUpdateSeatServicesArgs, 'input'>>;
  addService?: Resolver<Maybe<ResolversTypes['ServicesResponse']>, ParentType, ContextType, RequireFields<MutationAddServiceArgs, 'input'>>;
  addPostOrderSeats?: Resolver<Maybe<ResolversTypes['SeatResponse']>, ParentType, ContextType, RequireFields<MutationAddPostOrderSeatsArgs, 'input'>>;
  addPostOrderServices?: Resolver<Maybe<ResolversTypes['ServicesResponse']>, ParentType, ContextType, RequireFields<MutationAddPostOrderServicesArgs, 'input'>>;
};

export type SeatServicesResponseResolvers<ContextType = any, ParentType extends ResolversParentTypes['SeatServicesResponse'] = ResolversParentTypes['SeatServicesResponse']> = {
  data?: Resolver<Maybe<ResolversTypes['SeatServicesData']>, ParentType, ContextType>;
  dataLists?: Resolver<Maybe<ResolversTypes['JSON']>, ParentType, ContextType>;
  errors?: Resolver<Maybe<Array<Maybe<ResolversTypes['SeatServiceError']>>>, ParentType, ContextType>;
};

export type SeatServiceErrorResolvers<ContextType = any, ParentType extends ResolversParentTypes['SeatServiceError'] = ResolversParentTypes['SeatServiceError']> = {
  code?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  severity?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  message?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type TravellerResolvers<ContextType = any, ParentType extends ResolversParentTypes['Traveller'] = ResolversParentTypes['Traveller']> = {
  id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  seat?: Resolver<Maybe<Array<Maybe<ResolversTypes['TravellerSeat']>>>, ParentType, ContextType>;
  services?: Resolver<Maybe<Array<Maybe<ResolversTypes['TravellerService']>>>, ParentType, ContextType>;
};

export type TravellerSeatResolvers<ContextType = any, ParentType extends ResolversParentTypes['TravellerSeat'] = ResolversParentTypes['TravellerSeat']> = {
  flightId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  seat?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type TravellerServiceResolvers<ContextType = any, ParentType extends ResolversParentTypes['TravellerService'] = ResolversParentTypes['TravellerService']> = {
  quantity?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  inputs?: Resolver<Maybe<Array<Maybe<ResolversTypes['ServiceInput']>>>, ParentType, ContextType>;
};

export type ServiceInputResolvers<ContextType = any, ParentType extends ResolversParentTypes['ServiceInput'] = ResolversParentTypes['ServiceInput']> = {
  code?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  value?: Resolver<ResolversTypes['JSON'], ParentType, ContextType>;
};

export type DeleteSeatServicesResponseResolvers<ContextType = any, ParentType extends ResolversParentTypes['DeleteSeatServicesResponse'] = ResolversParentTypes['DeleteSeatServicesResponse']> = {
  success?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  message?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  code?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
};

export type UpdateSeatServicesResponseResolvers<ContextType = any, ParentType extends ResolversParentTypes['UpdateSeatServicesResponse'] = ResolversParentTypes['UpdateSeatServicesResponse']> = {
  success?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
};

export type ServiceResolvers<ContextType = any, ParentType extends ResolversParentTypes['Service'] = ResolversParentTypes['Service']> = {
  id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  descriptions?: Resolver<Maybe<Array<Maybe<ResolversTypes['Description']>>>, ParentType, ContextType>;
  flightIds?: Resolver<Maybe<Array<Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  travelerId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  quantity?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  parameters?: Resolver<Maybe<Array<Maybe<ResolversTypes['Parameters']>>>, ParentType, ContextType>;
  packDetails?: Resolver<Maybe<ResolversTypes['PackDetails']>, ParentType, ContextType>;
  prices?: Resolver<Maybe<ResolversTypes['ServicePrices']>, ParentType, ContextType>;
};

export type ServicePricesResolvers<ContextType = any, ParentType extends ResolversParentTypes['ServicePrices'] = ResolversParentTypes['ServicePrices']> = {
  unitPrices?: Resolver<Maybe<Array<ResolversTypes['UnitPrice']>>, ParentType, ContextType>;
  totalPrices?: Resolver<Maybe<Array<ResolversTypes['TotalPrice']>>, ParentType, ContextType>;
};

export type UnitPriceResolvers<ContextType = any, ParentType extends ResolversParentTypes['UnitPrice'] = ResolversParentTypes['UnitPrice']> = {
  travelerIds?: Resolver<Array<ResolversTypes['String']>, ParentType, ContextType>;
  prices?: Resolver<Array<ResolversTypes['Price']>, ParentType, ContextType>;
  flightIds?: Resolver<Maybe<Array<ResolversTypes['String']>>, ParentType, ContextType>;
};

export type TotalPriceResolvers<ContextType = any, ParentType extends ResolversParentTypes['TotalPrice'] = ResolversParentTypes['TotalPrice']> = {
  base?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  total?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  currencyCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  totalTaxes?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  totalSurcharges?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  discount?: Resolver<Maybe<ResolversTypes['Discount']>, ParentType, ContextType>;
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

export type PackDetailsResolvers<ContextType = any, ParentType extends ResolversParentTypes['PackDetails'] = ResolversParentTypes['PackDetails']> = {
  subServiceIds?: Resolver<Maybe<Array<Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
};

export type ParametersResolvers<ContextType = any, ParentType extends ResolversParentTypes['Parameters'] = ResolversParentTypes['Parameters']> = {
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  value?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type DescriptionResolvers<ContextType = any, ParentType extends ResolversParentTypes['Description'] = ResolversParentTypes['Description']> = {
  type?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  content?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type ServicesResponseResolvers<ContextType = any, ParentType extends ResolversParentTypes['ServicesResponse'] = ResolversParentTypes['ServicesResponse']> = {
  data?: Resolver<Maybe<Array<Maybe<ResolversTypes['Service']>>>, ParentType, ContextType>;
  dataLists?: Resolver<Maybe<ResolversTypes['JSON']>, ParentType, ContextType>;
};

export type QueryResolvers<ContextType = any, ParentType extends ResolversParentTypes['Query'] = ResolversParentTypes['Query']> = {
  health?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  _service?: Resolver<ResolversTypes['_Service'], ParentType, ContextType>;
};

export interface JsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['JSON'], any> {
  name: 'JSON';
}

export type DeleteSeatMapResponseResolvers<ContextType = any, ParentType extends ResolversParentTypes['DeleteSeatMapResponse'] = ResolversParentTypes['DeleteSeatMapResponse']> = {
  success?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  message?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  code?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
};

export type UpdateSeatResponseResolvers<ContextType = any, ParentType extends ResolversParentTypes['UpdateSeatResponse'] = ResolversParentTypes['UpdateSeatResponse']> = {
  success?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  message?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  code?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  data?: Resolver<Array<ResolversTypes['UpdatedSeatData']>, ParentType, ContextType>;
};

export type UpdatedSeatDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['UpdatedSeatData'] = ResolversParentTypes['UpdatedSeatData']> = {
  flightId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  seat?: Resolver<Array<ResolversTypes['UpdatedSeat']>, ParentType, ContextType>;
};

export type UpdatedSeatResolvers<ContextType = any, ParentType extends ResolversParentTypes['UpdatedSeat'] = ResolversParentTypes['UpdatedSeat']> = {
  seatNumber?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  travelerId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  seatCharacteristics?: Resolver<Maybe<Array<Maybe<ResolversTypes['SeatCharacteristic']>>>, ParentType, ContextType>;
  isExempted?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  isChargeable?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
};

export type SeatCharacteristicResolvers<ContextType = any, ParentType extends ResolversParentTypes['SeatCharacteristic'] = ResolversParentTypes['SeatCharacteristic']> = {
  code?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type SeatServicesDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['SeatServicesData'] = ResolversParentTypes['SeatServicesData']> = {
  seats?: Resolver<Maybe<Array<Maybe<ResolversTypes['SeatGroup']>>>, ParentType, ContextType>;
  services?: Resolver<Maybe<Array<Maybe<ResolversTypes['Service']>>>, ParentType, ContextType>;
};

export type SeatResponseResolvers<ContextType = any, ParentType extends ResolversParentTypes['SeatResponse'] = ResolversParentTypes['SeatResponse']> = {
  data?: Resolver<Maybe<ResolversTypes['SeatServicesData']>, ParentType, ContextType>;
  dataLists?: Resolver<Maybe<ResolversTypes['JSON']>, ParentType, ContextType>;
};

export type SeatGroupResolvers<ContextType = any, ParentType extends ResolversParentTypes['SeatGroup'] = ResolversParentTypes['SeatGroup']> = {
  id?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  flightId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  seat?: Resolver<Maybe<Array<Maybe<ResolversTypes['Seat']>>>, ParentType, ContextType>;
};

export type SeatResolvers<ContextType = any, ParentType extends ResolversParentTypes['Seat'] = ResolversParentTypes['Seat']> = {
  travelerId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  seatNumber?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  seatCharacteristics?: Resolver<Maybe<Array<Maybe<ResolversTypes['SeatCharacteristic']>>>, ParentType, ContextType>;
  isExempted?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  isChargeable?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  type?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  category?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  Services?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  prices?: Resolver<Maybe<ResolversTypes['SeatPrices']>, ParentType, ContextType>;
};

export type SeatPricesResolvers<ContextType = any, ParentType extends ResolversParentTypes['SeatPrices'] = ResolversParentTypes['SeatPrices']> = {
  unitPrices?: Resolver<Maybe<Array<ResolversTypes['UnitPrice']>>, ParentType, ContextType>;
  totalPrices?: Resolver<Maybe<Array<ResolversTypes['TotalPrice']>>, ParentType, ContextType>;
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
  Mutation?: MutationResolvers<ContextType>;
  SeatServicesResponse?: SeatServicesResponseResolvers<ContextType>;
  SeatServiceError?: SeatServiceErrorResolvers<ContextType>;
  Traveller?: TravellerResolvers<ContextType>;
  TravellerSeat?: TravellerSeatResolvers<ContextType>;
  TravellerService?: TravellerServiceResolvers<ContextType>;
  ServiceInput?: ServiceInputResolvers<ContextType>;
  DeleteSeatServicesResponse?: DeleteSeatServicesResponseResolvers<ContextType>;
  UpdateSeatServicesResponse?: UpdateSeatServicesResponseResolvers<ContextType>;
  Service?: ServiceResolvers<ContextType>;
  ServicePrices?: ServicePricesResolvers<ContextType>;
  UnitPrice?: UnitPriceResolvers<ContextType>;
  TotalPrice?: TotalPriceResolvers<ContextType>;
  Discount?: DiscountResolvers<ContextType>;
  Price?: PriceResolvers<ContextType>;
  PackDetails?: PackDetailsResolvers<ContextType>;
  Parameters?: ParametersResolvers<ContextType>;
  Description?: DescriptionResolvers<ContextType>;
  ServicesResponse?: ServicesResponseResolvers<ContextType>;
  Query?: QueryResolvers<ContextType>;
  JSON?: GraphQLScalarType;
  DeleteSeatMapResponse?: DeleteSeatMapResponseResolvers<ContextType>;
  UpdateSeatResponse?: UpdateSeatResponseResolvers<ContextType>;
  UpdatedSeatData?: UpdatedSeatDataResolvers<ContextType>;
  UpdatedSeat?: UpdatedSeatResolvers<ContextType>;
  SeatCharacteristic?: SeatCharacteristicResolvers<ContextType>;
  SeatServicesData?: SeatServicesDataResolvers<ContextType>;
  SeatResponse?: SeatResponseResolvers<ContextType>;
  SeatGroup?: SeatGroupResolvers<ContextType>;
  Seat?: SeatResolvers<ContextType>;
  SeatPrices?: SeatPricesResolvers<ContextType>;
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
