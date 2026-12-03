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
};

export type AgeRange = {
  __typename?: 'AgeRange';
  max: Scalars['Int']['output'];
  min: Scalars['Int']['output'];
};

export type Airline = {
  __typename?: 'Airline';
  airlinecode?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
};

export type Airport = {
  __typename?: 'Airport';
  airline?: Maybe<Airline>;
  airportcode?: Maybe<Scalars['String']['output']>;
  airportname?: Maybe<Scalars['String']['output']>;
};

export type ApisFields = {
  __typename?: 'ApisFields';
  fields?: Maybe<Array<Maybe<Field>>>;
  regulatoryApis_type?: Maybe<Scalars['String']['output']>;
};

export type CabinTypes = {
  __typename?: 'CabinTypes';
  cffcode?: Maybe<Scalars['String']['output']>;
  code?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
};

export type City = {
  __typename?: 'City';
  airline?: Maybe<Airline>;
  airports?: Maybe<Array<Maybe<Airport>>>;
  citycode?: Maybe<Scalars['String']['output']>;
  cityname?: Maybe<Scalars['String']['output']>;
};

export type Country = {
  __typename?: 'Country';
  airline?: Maybe<Airline>;
  cities?: Maybe<Array<Maybe<City>>>;
  countrycode?: Maybe<Scalars['String']['output']>;
  countryname?: Maybe<Scalars['String']['output']>;
  extension?: Maybe<Scalars['String']['output']>;
  phnolength?: Maybe<Scalars['String']['output']>;
};

export type FareType = {
  __typename?: 'FareType';
  airline?: Maybe<Airline>;
  cffcode?: Maybe<Scalars['String']['output']>;
  country?: Maybe<Country>;
  farename?: Maybe<Scalars['String']['output']>;
};

export type Field = {
  __typename?: 'Field';
  field_name?: Maybe<Scalars['String']['output']>;
  is_secure?: Maybe<Scalars['Boolean']['output']>;
  required?: Maybe<Scalars['Boolean']['output']>;
  visible?: Maybe<Scalars['Boolean']['output']>;
};

export type FieldConfig = {
  __typename?: 'FieldConfig';
  field_config?: Maybe<Scalars['Json']['output']>;
  formtype?: Maybe<Scalars['String']['output']>;
  ranking?: Maybe<Scalars['Int']['output']>;
  ui_id?: Maybe<Scalars['String']['output']>;
};

export type FieldGroup = {
  __typename?: 'FieldGroup';
  configuredFields: Array<PassengerFieldConfig>;
  groupName: Scalars['String']['output'];
};

export type FrequentFlyerPrograms = {
  __typename?: 'FrequentFlyerPrograms';
  airline?: Maybe<Airline>;
  companycode?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
};

export type PassengerFieldConfig = {
  __typename?: 'PassengerFieldConfig';
  config?: Maybe<Scalars['Json']['output']>;
  fieldAlias?: Maybe<Scalars['String']['output']>;
  fieldName?: Maybe<Scalars['String']['output']>;
  path: Scalars['String']['output'];
  range?: Maybe<AgeRange>;
  ranking: Scalars['Int']['output'];
  required?: Maybe<Scalars['Boolean']['output']>;
};

export type PassengerTypeConfig = {
  __typename?: 'PassengerTypeConfig';
  fieldGroup: Array<FieldGroup>;
  passengerTypeCode: Scalars['String']['output'];
  passengerTypeName?: Maybe<Scalars['String']['output']>;
};

export type PassengerTypes = {
  __typename?: 'PassengerTypes';
  age_lower_bound?: Maybe<Scalars['Int']['output']>;
  age_upper_bound?: Maybe<Scalars['Int']['output']>;
  airline?: Maybe<Airline>;
  can_travel_alone?: Maybe<Scalars['Boolean']['output']>;
  code?: Maybe<Scalars['String']['output']>;
  count?: Maybe<Scalars['Int']['output']>;
  fields?: Maybe<Array<Maybe<Field>>>;
  is_loyalty_required?: Maybe<Scalars['Boolean']['output']>;
  is_seated?: Maybe<Scalars['Boolean']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  passengerAssociations?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
};

export type PromoCode = {
  __typename?: 'PromoCode';
  code?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  passengertypes?: Maybe<Array<Maybe<PassengerTypes>>>;
};

export type PtcDiscountCodes = {
  __typename?: 'PtcDiscountCodes';
  airline?: Maybe<Airline>;
  discountcode?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  passengertypes?: Maybe<Array<Maybe<PassengerTypes>>>;
};

export type Query = {
  __typename?: 'Query';
  getSearchPanelData?: Maybe<Response>;
};


export type QueryGetSearchPanelDataArgs = {
  airlinecode?: InputMaybe<Scalars['String']['input']>;
};

export type Response = {
  __typename?: 'Response';
  data?: Maybe<SearchDetails>;
  warnings?: Maybe<Array<Maybe<Warnings>>>;
};

export type SearchDetails = {
  __typename?: 'SearchDetails';
  airlinecode?: Maybe<Scalars['String']['output']>;
  apisfields?: Maybe<Array<Maybe<ApisFields>>>;
  cabintypes?: Maybe<Array<Maybe<CabinTypes>>>;
  countries?: Maybe<Array<Maybe<Country>>>;
  faretype?: Maybe<Array<Maybe<FareType>>>;
  frequentflyerprograms?: Maybe<Array<Maybe<FrequentFlyerPrograms>>>;
  name?: Maybe<Scalars['String']['output']>;
  passengerConfig: Array<PassengerTypeConfig>;
  passengertypes?: Maybe<Array<Maybe<PassengerTypes>>>;
  promoCode?: Maybe<Array<Maybe<PromoCode>>>;
  ptcdiscountcodes?: Maybe<Array<Maybe<PtcDiscountCodes>>>;
  triptypes?: Maybe<Array<Maybe<TripType>>>;
};

export type TripType = {
  __typename?: 'TripType';
  code?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
};

export type Warnings = {
  __typename?: 'Warnings';
  code?: Maybe<Scalars['String']['output']>;
  message?: Maybe<Scalars['String']['output']>;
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
  AgeRange: ResolverTypeWrapper<AgeRange>;
  Airline: ResolverTypeWrapper<Airline>;
  Airport: ResolverTypeWrapper<Airport>;
  ApisFields: ResolverTypeWrapper<ApisFields>;
  Boolean: ResolverTypeWrapper<Scalars['Boolean']['output']>;
  CabinTypes: ResolverTypeWrapper<CabinTypes>;
  City: ResolverTypeWrapper<City>;
  Country: ResolverTypeWrapper<Country>;
  FareType: ResolverTypeWrapper<FareType>;
  Field: ResolverTypeWrapper<Field>;
  FieldConfig: ResolverTypeWrapper<FieldConfig>;
  FieldGroup: ResolverTypeWrapper<FieldGroup>;
  FrequentFlyerPrograms: ResolverTypeWrapper<FrequentFlyerPrograms>;
  Int: ResolverTypeWrapper<Scalars['Int']['output']>;
  Json: ResolverTypeWrapper<Scalars['Json']['output']>;
  PassengerFieldConfig: ResolverTypeWrapper<PassengerFieldConfig>;
  PassengerTypeConfig: ResolverTypeWrapper<PassengerTypeConfig>;
  PassengerTypes: ResolverTypeWrapper<PassengerTypes>;
  PromoCode: ResolverTypeWrapper<PromoCode>;
  PtcDiscountCodes: ResolverTypeWrapper<PtcDiscountCodes>;
  Query: ResolverTypeWrapper<{}>;
  Response: ResolverTypeWrapper<Response>;
  SearchDetails: ResolverTypeWrapper<SearchDetails>;
  String: ResolverTypeWrapper<Scalars['String']['output']>;
  TripType: ResolverTypeWrapper<TripType>;
  Warnings: ResolverTypeWrapper<Warnings>;
};

/** Mapping between all available schema types and the resolvers parents */
export type ResolversParentTypes = {
  AgeRange: AgeRange;
  Airline: Airline;
  Airport: Airport;
  ApisFields: ApisFields;
  Boolean: Scalars['Boolean']['output'];
  CabinTypes: CabinTypes;
  City: City;
  Country: Country;
  FareType: FareType;
  Field: Field;
  FieldConfig: FieldConfig;
  FieldGroup: FieldGroup;
  FrequentFlyerPrograms: FrequentFlyerPrograms;
  Int: Scalars['Int']['output'];
  Json: Scalars['Json']['output'];
  PassengerFieldConfig: PassengerFieldConfig;
  PassengerTypeConfig: PassengerTypeConfig;
  PassengerTypes: PassengerTypes;
  PromoCode: PromoCode;
  PtcDiscountCodes: PtcDiscountCodes;
  Query: {};
  Response: Response;
  SearchDetails: SearchDetails;
  String: Scalars['String']['output'];
  TripType: TripType;
  Warnings: Warnings;
};

export type AgeRangeResolvers<ContextType = any, ParentType extends ResolversParentTypes['AgeRange'] = ResolversParentTypes['AgeRange']> = {
  max?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  min?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type AirlineResolvers<ContextType = any, ParentType extends ResolversParentTypes['Airline'] = ResolversParentTypes['Airline']> = {
  airlinecode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type AirportResolvers<ContextType = any, ParentType extends ResolversParentTypes['Airport'] = ResolversParentTypes['Airport']> = {
  airline?: Resolver<Maybe<ResolversTypes['Airline']>, ParentType, ContextType>;
  airportcode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  airportname?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type ApisFieldsResolvers<ContextType = any, ParentType extends ResolversParentTypes['ApisFields'] = ResolversParentTypes['ApisFields']> = {
  fields?: Resolver<Maybe<Array<Maybe<ResolversTypes['Field']>>>, ParentType, ContextType>;
  regulatoryApis_type?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type CabinTypesResolvers<ContextType = any, ParentType extends ResolversParentTypes['CabinTypes'] = ResolversParentTypes['CabinTypes']> = {
  cffcode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type CityResolvers<ContextType = any, ParentType extends ResolversParentTypes['City'] = ResolversParentTypes['City']> = {
  airline?: Resolver<Maybe<ResolversTypes['Airline']>, ParentType, ContextType>;
  airports?: Resolver<Maybe<Array<Maybe<ResolversTypes['Airport']>>>, ParentType, ContextType>;
  citycode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cityname?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type CountryResolvers<ContextType = any, ParentType extends ResolversParentTypes['Country'] = ResolversParentTypes['Country']> = {
  airline?: Resolver<Maybe<ResolversTypes['Airline']>, ParentType, ContextType>;
  cities?: Resolver<Maybe<Array<Maybe<ResolversTypes['City']>>>, ParentType, ContextType>;
  countrycode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  countryname?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  extension?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  phnolength?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type FareTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['FareType'] = ResolversParentTypes['FareType']> = {
  airline?: Resolver<Maybe<ResolversTypes['Airline']>, ParentType, ContextType>;
  cffcode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  country?: Resolver<Maybe<ResolversTypes['Country']>, ParentType, ContextType>;
  farename?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type FieldResolvers<ContextType = any, ParentType extends ResolversParentTypes['Field'] = ResolversParentTypes['Field']> = {
  field_name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  is_secure?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  required?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  visible?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type FieldConfigResolvers<ContextType = any, ParentType extends ResolversParentTypes['FieldConfig'] = ResolversParentTypes['FieldConfig']> = {
  field_config?: Resolver<Maybe<ResolversTypes['Json']>, ParentType, ContextType>;
  formtype?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ranking?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  ui_id?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type FieldGroupResolvers<ContextType = any, ParentType extends ResolversParentTypes['FieldGroup'] = ResolversParentTypes['FieldGroup']> = {
  configuredFields?: Resolver<Array<ResolversTypes['PassengerFieldConfig']>, ParentType, ContextType>;
  groupName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type FrequentFlyerProgramsResolvers<ContextType = any, ParentType extends ResolversParentTypes['FrequentFlyerPrograms'] = ResolversParentTypes['FrequentFlyerPrograms']> = {
  airline?: Resolver<Maybe<ResolversTypes['Airline']>, ParentType, ContextType>;
  companycode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export interface JsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['Json'], any> {
  name: 'Json';
}

export type PassengerFieldConfigResolvers<ContextType = any, ParentType extends ResolversParentTypes['PassengerFieldConfig'] = ResolversParentTypes['PassengerFieldConfig']> = {
  config?: Resolver<Maybe<ResolversTypes['Json']>, ParentType, ContextType>;
  fieldAlias?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  fieldName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  path?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  range?: Resolver<Maybe<ResolversTypes['AgeRange']>, ParentType, ContextType>;
  ranking?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  required?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type PassengerTypeConfigResolvers<ContextType = any, ParentType extends ResolversParentTypes['PassengerTypeConfig'] = ResolversParentTypes['PassengerTypeConfig']> = {
  fieldGroup?: Resolver<Array<ResolversTypes['FieldGroup']>, ParentType, ContextType>;
  passengerTypeCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  passengerTypeName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type PassengerTypesResolvers<ContextType = any, ParentType extends ResolversParentTypes['PassengerTypes'] = ResolversParentTypes['PassengerTypes']> = {
  age_lower_bound?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  age_upper_bound?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  airline?: Resolver<Maybe<ResolversTypes['Airline']>, ParentType, ContextType>;
  can_travel_alone?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  count?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  fields?: Resolver<Maybe<Array<Maybe<ResolversTypes['Field']>>>, ParentType, ContextType>;
  is_loyalty_required?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  is_seated?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  passengerAssociations?: Resolver<Maybe<Array<Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type PromoCodeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PromoCode'] = ResolversParentTypes['PromoCode']> = {
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  passengertypes?: Resolver<Maybe<Array<Maybe<ResolversTypes['PassengerTypes']>>>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type PtcDiscountCodesResolvers<ContextType = any, ParentType extends ResolversParentTypes['PtcDiscountCodes'] = ResolversParentTypes['PtcDiscountCodes']> = {
  airline?: Resolver<Maybe<ResolversTypes['Airline']>, ParentType, ContextType>;
  discountcode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  passengertypes?: Resolver<Maybe<Array<Maybe<ResolversTypes['PassengerTypes']>>>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type QueryResolvers<ContextType = any, ParentType extends ResolversParentTypes['Query'] = ResolversParentTypes['Query']> = {
  getSearchPanelData?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, Partial<QueryGetSearchPanelDataArgs>>;
};

export type ResponseResolvers<ContextType = any, ParentType extends ResolversParentTypes['Response'] = ResolversParentTypes['Response']> = {
  data?: Resolver<Maybe<ResolversTypes['SearchDetails']>, ParentType, ContextType>;
  warnings?: Resolver<Maybe<Array<Maybe<ResolversTypes['Warnings']>>>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type SearchDetailsResolvers<ContextType = any, ParentType extends ResolversParentTypes['SearchDetails'] = ResolversParentTypes['SearchDetails']> = {
  airlinecode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  apisfields?: Resolver<Maybe<Array<Maybe<ResolversTypes['ApisFields']>>>, ParentType, ContextType>;
  cabintypes?: Resolver<Maybe<Array<Maybe<ResolversTypes['CabinTypes']>>>, ParentType, ContextType>;
  countries?: Resolver<Maybe<Array<Maybe<ResolversTypes['Country']>>>, ParentType, ContextType>;
  faretype?: Resolver<Maybe<Array<Maybe<ResolversTypes['FareType']>>>, ParentType, ContextType>;
  frequentflyerprograms?: Resolver<Maybe<Array<Maybe<ResolversTypes['FrequentFlyerPrograms']>>>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  passengerConfig?: Resolver<Array<ResolversTypes['PassengerTypeConfig']>, ParentType, ContextType>;
  passengertypes?: Resolver<Maybe<Array<Maybe<ResolversTypes['PassengerTypes']>>>, ParentType, ContextType>;
  promoCode?: Resolver<Maybe<Array<Maybe<ResolversTypes['PromoCode']>>>, ParentType, ContextType>;
  ptcdiscountcodes?: Resolver<Maybe<Array<Maybe<ResolversTypes['PtcDiscountCodes']>>>, ParentType, ContextType>;
  triptypes?: Resolver<Maybe<Array<Maybe<ResolversTypes['TripType']>>>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type TripTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['TripType'] = ResolversParentTypes['TripType']> = {
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type WarningsResolvers<ContextType = any, ParentType extends ResolversParentTypes['Warnings'] = ResolversParentTypes['Warnings']> = {
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  message?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type Resolvers<ContextType = any> = {
  AgeRange?: AgeRangeResolvers<ContextType>;
  Airline?: AirlineResolvers<ContextType>;
  Airport?: AirportResolvers<ContextType>;
  ApisFields?: ApisFieldsResolvers<ContextType>;
  CabinTypes?: CabinTypesResolvers<ContextType>;
  City?: CityResolvers<ContextType>;
  Country?: CountryResolvers<ContextType>;
  FareType?: FareTypeResolvers<ContextType>;
  Field?: FieldResolvers<ContextType>;
  FieldConfig?: FieldConfigResolvers<ContextType>;
  FieldGroup?: FieldGroupResolvers<ContextType>;
  FrequentFlyerPrograms?: FrequentFlyerProgramsResolvers<ContextType>;
  Json?: GraphQLScalarType;
  PassengerFieldConfig?: PassengerFieldConfigResolvers<ContextType>;
  PassengerTypeConfig?: PassengerTypeConfigResolvers<ContextType>;
  PassengerTypes?: PassengerTypesResolvers<ContextType>;
  PromoCode?: PromoCodeResolvers<ContextType>;
  PtcDiscountCodes?: PtcDiscountCodesResolvers<ContextType>;
  Query?: QueryResolvers<ContextType>;
  Response?: ResponseResolvers<ContextType>;
  SearchDetails?: SearchDetailsResolvers<ContextType>;
  TripType?: TripTypeResolvers<ContextType>;
  Warnings?: WarningsResolvers<ContextType>;
};