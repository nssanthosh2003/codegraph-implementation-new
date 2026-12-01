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
  Json: { input: any; output: any; }
  _FieldSet: { input: any; output: any; }
  _Any: { input: any; output: any; }
};

export type Query = {
  __typename?: 'Query';
  getSearchPanelData?: Maybe<Response>;
  _service: _Service;
};


export type QueryGetSearchPanelDataArgs = {
  airlinecode?: InputMaybe<Scalars['String']['input']>;
};

export type Airline = {
  __typename?: 'Airline';
  name?: Maybe<Scalars['String']['output']>;
  airlinecode?: Maybe<Scalars['String']['output']>;
};

export type Airport = {
  __typename?: 'Airport';
  airportcode?: Maybe<Scalars['String']['output']>;
  airportname?: Maybe<Scalars['String']['output']>;
  airline?: Maybe<Airline>;
};

export type City = {
  __typename?: 'City';
  citycode?: Maybe<Scalars['String']['output']>;
  cityname?: Maybe<Scalars['String']['output']>;
  airports?: Maybe<Array<Maybe<Airport>>>;
  airline?: Maybe<Airline>;
};

export type Country = {
  __typename?: 'Country';
  countrycode?: Maybe<Scalars['String']['output']>;
  countryname?: Maybe<Scalars['String']['output']>;
  cities?: Maybe<Array<Maybe<City>>>;
  airline?: Maybe<Airline>;
  extension?: Maybe<Scalars['String']['output']>;
  phnolength?: Maybe<Scalars['String']['output']>;
};

export type FareType = {
  __typename?: 'FareType';
  cffcode?: Maybe<Scalars['String']['output']>;
  farename?: Maybe<Scalars['String']['output']>;
  country?: Maybe<Country>;
  airline?: Maybe<Airline>;
};

export type PassengerTypes = {
  __typename?: 'PassengerTypes';
  code?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  age_lower_bound?: Maybe<Scalars['Int']['output']>;
  age_upper_bound?: Maybe<Scalars['Int']['output']>;
  count?: Maybe<Scalars['Int']['output']>;
  is_seated?: Maybe<Scalars['Boolean']['output']>;
  can_travel_alone?: Maybe<Scalars['Boolean']['output']>;
  is_loyalty_required?: Maybe<Scalars['Boolean']['output']>;
  passengerAssociations?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
  fields?: Maybe<Array<Maybe<Field>>>;
  airline?: Maybe<Airline>;
};

export type Field = {
  __typename?: 'Field';
  field_name?: Maybe<Scalars['String']['output']>;
  visible?: Maybe<Scalars['Boolean']['output']>;
  required?: Maybe<Scalars['Boolean']['output']>;
  is_secure?: Maybe<Scalars['Boolean']['output']>;
  field?: Maybe<FieldConfig>;
};

export type FieldConfig = {
  __typename?: 'FieldConfig';
  ui_id?: Maybe<Scalars['String']['output']>;
  field_config?: Maybe<Scalars['Json']['output']>;
  ranking?: Maybe<Scalars['Int']['output']>;
  formtype?: Maybe<Scalars['String']['output']>;
};

export type FrequentFlyerPrograms = {
  __typename?: 'FrequentFlyerPrograms';
  companycode?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  airline?: Maybe<Airline>;
};

export type PtcDiscountCodes = {
  __typename?: 'PtcDiscountCodes';
  discountcode?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  passengertypes?: Maybe<Array<Maybe<PassengerTypes>>>;
  airline?: Maybe<Airline>;
};

export type SearchDetails = {
  __typename?: 'SearchDetails';
  name?: Maybe<Scalars['String']['output']>;
  airlinecode?: Maybe<Scalars['String']['output']>;
  passengertypes?: Maybe<Array<Maybe<PassengerTypes>>>;
  faretype?: Maybe<Array<Maybe<FareType>>>;
  countries?: Maybe<Array<Maybe<Country>>>;
  frequentflyerprograms?: Maybe<Array<Maybe<FrequentFlyerPrograms>>>;
  ptcdiscountcodes?: Maybe<Array<Maybe<PtcDiscountCodes>>>;
  cabintypes?: Maybe<Array<Maybe<CabinTypes>>>;
  promoCode?: Maybe<Array<Maybe<PromoCode>>>;
  triptypes?: Maybe<Array<Maybe<TripType>>>;
  apisfields?: Maybe<Array<Maybe<ApisFields>>>;
};

export type CabinTypes = {
  __typename?: 'CabinTypes';
  code?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  cffcode?: Maybe<Scalars['String']['output']>;
};

export type PromoCode = {
  __typename?: 'PromoCode';
  code?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  passengertypes?: Maybe<Array<Maybe<PassengerTypes>>>;
};

export type TripType = {
  __typename?: 'TripType';
  code?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
};

export type ApisFields = {
  __typename?: 'ApisFields';
  regulatoryApis_type?: Maybe<Scalars['String']['output']>;
  fields?: Maybe<Array<Maybe<Field>>>;
};

export type Warnings = {
  __typename?: 'Warnings';
  code?: Maybe<Scalars['String']['output']>;
  message?: Maybe<Scalars['String']['output']>;
};

export type Response = {
  __typename?: 'Response';
  warnings?: Maybe<Array<Maybe<Warnings>>>;
  data?: Maybe<SearchDetails>;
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
  Json: ResolverTypeWrapper<Scalars['Json']['output']>;
  Airline: ResolverTypeWrapper<Airline>;
  Airport: ResolverTypeWrapper<Airport>;
  City: ResolverTypeWrapper<City>;
  Country: ResolverTypeWrapper<Country>;
  FareType: ResolverTypeWrapper<FareType>;
  PassengerTypes: ResolverTypeWrapper<PassengerTypes>;
  Int: ResolverTypeWrapper<Scalars['Int']['output']>;
  Field: ResolverTypeWrapper<Field>;
  FieldConfig: ResolverTypeWrapper<FieldConfig>;
  FrequentFlyerPrograms: ResolverTypeWrapper<FrequentFlyerPrograms>;
  PtcDiscountCodes: ResolverTypeWrapper<PtcDiscountCodes>;
  SearchDetails: ResolverTypeWrapper<SearchDetails>;
  CabinTypes: ResolverTypeWrapper<CabinTypes>;
  PromoCode: ResolverTypeWrapper<PromoCode>;
  TripType: ResolverTypeWrapper<TripType>;
  ApisFields: ResolverTypeWrapper<ApisFields>;
  Warnings: ResolverTypeWrapper<Warnings>;
  Response: ResolverTypeWrapper<Response>;
  _FieldSet: ResolverTypeWrapper<Scalars['_FieldSet']['output']>;
  _Any: ResolverTypeWrapper<Scalars['_Any']['output']>;
  _Service: ResolverTypeWrapper<_Service>;
  Boolean: ResolverTypeWrapper<Scalars['Boolean']['output']>;
  String: ResolverTypeWrapper<Scalars['String']['output']>;
};

/** Mapping between all available schema types and the resolvers parents */
export type ResolversParentTypes = {
  Query: Record<PropertyKey, never>;
  Json: Scalars['Json']['output'];
  Airline: Airline;
  Airport: Airport;
  City: City;
  Country: Country;
  FareType: FareType;
  PassengerTypes: PassengerTypes;
  Int: Scalars['Int']['output'];
  Field: Field;
  FieldConfig: FieldConfig;
  FrequentFlyerPrograms: FrequentFlyerPrograms;
  PtcDiscountCodes: PtcDiscountCodes;
  SearchDetails: SearchDetails;
  CabinTypes: CabinTypes;
  PromoCode: PromoCode;
  TripType: TripType;
  ApisFields: ApisFields;
  Warnings: Warnings;
  Response: Response;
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
  getSearchPanelData?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, Partial<QueryGetSearchPanelDataArgs>>;
  _service?: Resolver<ResolversTypes['_Service'], ParentType, ContextType>;
};

export interface JsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['Json'], any> {
  name: 'Json';
}

export type AirlineResolvers<ContextType = any, ParentType extends ResolversParentTypes['Airline'] = ResolversParentTypes['Airline']> = {
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  airlinecode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type AirportResolvers<ContextType = any, ParentType extends ResolversParentTypes['Airport'] = ResolversParentTypes['Airport']> = {
  airportcode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  airportname?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  airline?: Resolver<Maybe<ResolversTypes['Airline']>, ParentType, ContextType>;
};

export type CityResolvers<ContextType = any, ParentType extends ResolversParentTypes['City'] = ResolversParentTypes['City']> = {
  citycode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cityname?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  airports?: Resolver<Maybe<Array<Maybe<ResolversTypes['Airport']>>>, ParentType, ContextType>;
  airline?: Resolver<Maybe<ResolversTypes['Airline']>, ParentType, ContextType>;
};

export type CountryResolvers<ContextType = any, ParentType extends ResolversParentTypes['Country'] = ResolversParentTypes['Country']> = {
  countrycode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  countryname?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cities?: Resolver<Maybe<Array<Maybe<ResolversTypes['City']>>>, ParentType, ContextType>;
  airline?: Resolver<Maybe<ResolversTypes['Airline']>, ParentType, ContextType>;
  extension?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  phnolength?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type FareTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['FareType'] = ResolversParentTypes['FareType']> = {
  cffcode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  farename?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  country?: Resolver<Maybe<ResolversTypes['Country']>, ParentType, ContextType>;
  airline?: Resolver<Maybe<ResolversTypes['Airline']>, ParentType, ContextType>;
};

export type PassengerTypesResolvers<ContextType = any, ParentType extends ResolversParentTypes['PassengerTypes'] = ResolversParentTypes['PassengerTypes']> = {
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  age_lower_bound?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  age_upper_bound?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  count?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  is_seated?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  can_travel_alone?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  is_loyalty_required?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  passengerAssociations?: Resolver<Maybe<Array<Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  fields?: Resolver<Maybe<Array<Maybe<ResolversTypes['Field']>>>, ParentType, ContextType>;
  airline?: Resolver<Maybe<ResolversTypes['Airline']>, ParentType, ContextType>;
};

export type FieldResolvers<ContextType = any, ParentType extends ResolversParentTypes['Field'] = ResolversParentTypes['Field']> = {
  field_name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  visible?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  required?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  is_secure?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  field?: Resolver<Maybe<ResolversTypes['FieldConfig']>, ParentType, ContextType>;
};

export type FieldConfigResolvers<ContextType = any, ParentType extends ResolversParentTypes['FieldConfig'] = ResolversParentTypes['FieldConfig']> = {
  ui_id?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  field_config?: Resolver<Maybe<ResolversTypes['Json']>, ParentType, ContextType>;
  ranking?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  formtype?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type FrequentFlyerProgramsResolvers<ContextType = any, ParentType extends ResolversParentTypes['FrequentFlyerPrograms'] = ResolversParentTypes['FrequentFlyerPrograms']> = {
  companycode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  airline?: Resolver<Maybe<ResolversTypes['Airline']>, ParentType, ContextType>;
};

export type PtcDiscountCodesResolvers<ContextType = any, ParentType extends ResolversParentTypes['PtcDiscountCodes'] = ResolversParentTypes['PtcDiscountCodes']> = {
  discountcode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  passengertypes?: Resolver<Maybe<Array<Maybe<ResolversTypes['PassengerTypes']>>>, ParentType, ContextType>;
  airline?: Resolver<Maybe<ResolversTypes['Airline']>, ParentType, ContextType>;
};

export type SearchDetailsResolvers<ContextType = any, ParentType extends ResolversParentTypes['SearchDetails'] = ResolversParentTypes['SearchDetails']> = {
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  airlinecode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  passengertypes?: Resolver<Maybe<Array<Maybe<ResolversTypes['PassengerTypes']>>>, ParentType, ContextType>;
  faretype?: Resolver<Maybe<Array<Maybe<ResolversTypes['FareType']>>>, ParentType, ContextType>;
  countries?: Resolver<Maybe<Array<Maybe<ResolversTypes['Country']>>>, ParentType, ContextType>;
  frequentflyerprograms?: Resolver<Maybe<Array<Maybe<ResolversTypes['FrequentFlyerPrograms']>>>, ParentType, ContextType>;
  ptcdiscountcodes?: Resolver<Maybe<Array<Maybe<ResolversTypes['PtcDiscountCodes']>>>, ParentType, ContextType>;
  cabintypes?: Resolver<Maybe<Array<Maybe<ResolversTypes['CabinTypes']>>>, ParentType, ContextType>;
  promoCode?: Resolver<Maybe<Array<Maybe<ResolversTypes['PromoCode']>>>, ParentType, ContextType>;
  triptypes?: Resolver<Maybe<Array<Maybe<ResolversTypes['TripType']>>>, ParentType, ContextType>;
  apisfields?: Resolver<Maybe<Array<Maybe<ResolversTypes['ApisFields']>>>, ParentType, ContextType>;
};

export type CabinTypesResolvers<ContextType = any, ParentType extends ResolversParentTypes['CabinTypes'] = ResolversParentTypes['CabinTypes']> = {
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cffcode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type PromoCodeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PromoCode'] = ResolversParentTypes['PromoCode']> = {
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  passengertypes?: Resolver<Maybe<Array<Maybe<ResolversTypes['PassengerTypes']>>>, ParentType, ContextType>;
};

export type TripTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['TripType'] = ResolversParentTypes['TripType']> = {
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type ApisFieldsResolvers<ContextType = any, ParentType extends ResolversParentTypes['ApisFields'] = ResolversParentTypes['ApisFields']> = {
  regulatoryApis_type?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  fields?: Resolver<Maybe<Array<Maybe<ResolversTypes['Field']>>>, ParentType, ContextType>;
};

export type WarningsResolvers<ContextType = any, ParentType extends ResolversParentTypes['Warnings'] = ResolversParentTypes['Warnings']> = {
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  message?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type ResponseResolvers<ContextType = any, ParentType extends ResolversParentTypes['Response'] = ResolversParentTypes['Response']> = {
  warnings?: Resolver<Maybe<Array<Maybe<ResolversTypes['Warnings']>>>, ParentType, ContextType>;
  data?: Resolver<Maybe<ResolversTypes['SearchDetails']>, ParentType, ContextType>;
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
  Json?: GraphQLScalarType;
  Airline?: AirlineResolvers<ContextType>;
  Airport?: AirportResolvers<ContextType>;
  City?: CityResolvers<ContextType>;
  Country?: CountryResolvers<ContextType>;
  FareType?: FareTypeResolvers<ContextType>;
  PassengerTypes?: PassengerTypesResolvers<ContextType>;
  Field?: FieldResolvers<ContextType>;
  FieldConfig?: FieldConfigResolvers<ContextType>;
  FrequentFlyerPrograms?: FrequentFlyerProgramsResolvers<ContextType>;
  PtcDiscountCodes?: PtcDiscountCodesResolvers<ContextType>;
  SearchDetails?: SearchDetailsResolvers<ContextType>;
  CabinTypes?: CabinTypesResolvers<ContextType>;
  PromoCode?: PromoCodeResolvers<ContextType>;
  TripType?: TripTypeResolvers<ContextType>;
  ApisFields?: ApisFieldsResolvers<ContextType>;
  Warnings?: WarningsResolvers<ContextType>;
  Response?: ResponseResolvers<ContextType>;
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
