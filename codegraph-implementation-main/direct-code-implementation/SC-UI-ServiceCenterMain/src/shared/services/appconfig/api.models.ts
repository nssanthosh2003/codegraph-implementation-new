import { GraphQLResolveInfo, GraphQLScalarType, GraphQLScalarTypeConfig } from 'graphql';
export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]?: Maybe<T[SubKey]> };
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]: Maybe<T[SubKey]> };
export type MakeEmpty<T extends { [key: string]: unknown }, K extends keyof T> = { [_ in K]?: never };
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type Omit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;
export type RequireFields<T, K extends keyof T> = Omit<T, K> & { [P in K]-?: NonNullable<T[P]> };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
  JSON: { input: any; output: any; }
  ChildrenJSON: { input: Record<string, Children>; output: Record<string, Children>; }
  /** A date string, such as 2007-12-03, compliant with the `full-date` format outlined in section 5.6 of the RFC 3339 profile of the ISO 8601 standard for representation of dates and times using the Gregorian calendar. */
  Date: { input: any; output: any; }
  _FieldSet: { input: any; output: any; }
  _Any: { input: any; output: any; }
};

export type AirlineInput = {
  name?: InputMaybe<Scalars['String']['input']>;
  airlinecode?: InputMaybe<Scalars['String']['input']>;
};

export type Mutation = {
  __typename?: 'Mutation';
  createAirline?: Maybe<Response>;
  deleteAirline?: Maybe<DeleteResponse>;
  updateAirline?: Maybe<Response>;
  createAirport?: Maybe<Response>;
  deleteAirport?: Maybe<DeleteResponse>;
  updateAirport?: Maybe<Response>;
  createCity?: Maybe<Response>;
  deleteCity?: Maybe<DeleteResponse>;
  updateCity?: Maybe<Response>;
  createCountry?: Maybe<Response>;
  deleteCountry?: Maybe<DeleteResponse>;
  updateCountry?: Maybe<Response>;
  createCurrency?: Maybe<Response>;
  deleteCurrency?: Maybe<DeleteResponse>;
  updateCurrency?: Maybe<Response>;
  createFareType?: Maybe<Response>;
  deleteFareType?: Maybe<DeleteResponse>;
  updateFareType?: Maybe<Response>;
  createFrequentFlyerPrograms?: Maybe<Response>;
  deleteFrequentFlyerPrograms?: Maybe<DeleteResponse>;
  updateFrequentFlyerPrograms?: Maybe<Response>;
  updateFeatureMappingActionUpdate: Array<FeatureMappingActionUpdate>;
  addNewRole: RoleFeatureMappingV2Response;
  deleteRole: DeleteRoleResponse;
  createPassengerTypes?: Maybe<Response>;
  deletePassengerTypes?: Maybe<DeleteResponse>;
  updatePassengerTypes?: Maybe<Response>;
  createPTCDiscountCodes?: Maybe<Response>;
  deletePTCDiscountCodes?: Maybe<DeleteResponse>;
  updatePTCDiscountCodes?: Maybe<Response>;
  createWaiverReason?: Maybe<Response>;
  deleteWaiverReason?: Maybe<DeleteResponse>;
  updateWavierReason?: Maybe<Response>;
  createCabinTypes?: Maybe<Response>;
  deleteCabinTypes?: Maybe<DeleteResponse>;
  updateCabinTypes?: Maybe<Response>;
  createTripTypes?: Maybe<Response>;
  deleteTripTypes?: Maybe<DeleteResponse>;
  updateTripTypes?: Maybe<Response>;
  createShoppingType?: Maybe<Response>;
  deleteShoppingTypes?: Maybe<DeleteResponse>;
  updateShoppingTypes?: Maybe<Response>;
  createLanguages?: Maybe<Response>;
  deleteLanguages?: Maybe<DeleteResponse>;
  updateLanguages?: Maybe<Response>;
  createNotification?: Maybe<NotificationMutationResponse>;
  updateNotification?: Maybe<NotificationMutationResponse>;
  deleteNotification?: Maybe<DeleteResponse>;
  createAppearance?: Maybe<Response>;
  updateAppearance?: Maybe<Response>;
  deleteAppearance?: Maybe<DeleteResponse>;
  setActiveAppearance?: Maybe<Response>;
  createPromocode?: Maybe<Response>;
  updatePromocode?: Maybe<Response>;
  deletePromocode?: Maybe<DeleteResponse>;
  createFareFamily?: Maybe<Response>;
  deleteFareFamily?: Maybe<DeleteResponse>;
  updateFareFamily?: Maybe<Response>;
  createSkuType?: Maybe<SkuTypeResponse>;
  updateSkuType?: Maybe<SkuTypeResponse>;
  deleteSkuType?: Maybe<Scalars['String']['output']>;
  createSkucategory?: Maybe<Array<Maybe<SkucategoryResponse>>>;
  updateSkucategory?: Maybe<Array<Maybe<SkucategoryResponse>>>;
  deleteSku_category?: Maybe<Scalars['String']['output']>;
  createSku?: Maybe<Array<Maybe<SkuResponse>>>;
  updateSku?: Maybe<Array<Maybe<SkuResponse>>>;
  deleteSku?: Maybe<Scalars['String']['output']>;
};


export type MutationCreateAirlineArgs = {
  input?: InputMaybe<AirlineInput>;
};


export type MutationDeleteAirlineArgs = {
  airlinecode?: InputMaybe<Scalars['String']['input']>;
};


export type MutationUpdateAirlineArgs = {
  airlinecode: Scalars['String']['input'];
  input?: InputMaybe<AirlineInput>;
};


export type MutationCreateAirportArgs = {
  input?: InputMaybe<AirportInput>;
};


export type MutationDeleteAirportArgs = {
  input?: InputMaybe<AirportInput>;
};


export type MutationUpdateAirportArgs = {
  existingData?: InputMaybe<AirportInput>;
  input?: InputMaybe<AirportInput>;
};


export type MutationCreateCityArgs = {
  input?: InputMaybe<CityInput>;
};


export type MutationDeleteCityArgs = {
  input?: InputMaybe<CityInput>;
};


export type MutationUpdateCityArgs = {
  existingData?: InputMaybe<CityInput>;
  input?: InputMaybe<CityInput>;
};


export type MutationCreateCountryArgs = {
  input?: InputMaybe<CountryInput>;
};


export type MutationDeleteCountryArgs = {
  input?: InputMaybe<CountryInput>;
};


export type MutationUpdateCountryArgs = {
  existingData?: InputMaybe<CountryInput>;
  input?: InputMaybe<CountryInput>;
};


export type MutationCreateCurrencyArgs = {
  input?: InputMaybe<CurrencyInput>;
};


export type MutationDeleteCurrencyArgs = {
  input?: InputMaybe<CurrencyInput>;
};


export type MutationUpdateCurrencyArgs = {
  existingData?: InputMaybe<CurrencyInput>;
  input: CurrencyInput;
};


export type MutationCreateFareTypeArgs = {
  input?: InputMaybe<FareTypeInput>;
};


export type MutationDeleteFareTypeArgs = {
  input?: InputMaybe<FareTypeInput>;
};


export type MutationUpdateFareTypeArgs = {
  existingData?: InputMaybe<FareTypeInput>;
  input?: InputMaybe<FareTypeInput>;
};


export type MutationCreateFrequentFlyerProgramsArgs = {
  input?: InputMaybe<FrequentflyerprogramsInput>;
};


export type MutationDeleteFrequentFlyerProgramsArgs = {
  input?: InputMaybe<FrequentflyerprogramsInput>;
};


export type MutationUpdateFrequentFlyerProgramsArgs = {
  existingData?: InputMaybe<FrequentflyerprogramsInput>;
  input?: InputMaybe<FrequentflyerprogramsInput>;
};


export type MutationUpdateFeatureMappingActionUpdateArgs = {
  input: Array<FeatureMappingActionUpdateInput>;
};


export type MutationAddNewRoleArgs = {
  input: NewRoleInput;
};


export type MutationDeleteRoleArgs = {
  input: DeleteRoleInput;
};


export type MutationCreatePassengerTypesArgs = {
  input?: InputMaybe<PassengerTypesInput>;
};


export type MutationDeletePassengerTypesArgs = {
  input?: InputMaybe<PassengerTypesInput>;
};


export type MutationUpdatePassengerTypesArgs = {
  existingData?: InputMaybe<PassengerTypesInput>;
  input?: InputMaybe<PassengerTypesInput>;
};


export type MutationCreatePtcDiscountCodesArgs = {
  input?: InputMaybe<PtcDiscountCodesInput>;
};


export type MutationDeletePtcDiscountCodesArgs = {
  input?: InputMaybe<PtcDiscountCodesInput>;
};


export type MutationUpdatePtcDiscountCodesArgs = {
  existingData?: InputMaybe<PtcDiscountCodesInput>;
  input?: InputMaybe<PtcDiscountCodesInput>;
};


export type MutationCreateWaiverReasonArgs = {
  input?: InputMaybe<WaiverReasonsInput>;
};


export type MutationDeleteWaiverReasonArgs = {
  input?: InputMaybe<WaiverReasonsInput>;
};


export type MutationUpdateWavierReasonArgs = {
  ExistingData?: InputMaybe<WaiverReasonsInput>;
  input?: InputMaybe<WaiverReasonsInput>;
};


export type MutationCreateCabinTypesArgs = {
  input?: InputMaybe<CabinTypesInput>;
};


export type MutationDeleteCabinTypesArgs = {
  input?: InputMaybe<CabinTypesInput>;
};


export type MutationUpdateCabinTypesArgs = {
  existingData?: InputMaybe<CabinTypesInput>;
  input?: InputMaybe<CabinTypesInput>;
};


export type MutationCreateTripTypesArgs = {
  input?: InputMaybe<TripTypesInput>;
};


export type MutationDeleteTripTypesArgs = {
  input?: InputMaybe<TripTypesInput>;
};


export type MutationUpdateTripTypesArgs = {
  existingData?: InputMaybe<TripTypesInput>;
  input?: InputMaybe<TripTypesInput>;
};


export type MutationCreateShoppingTypeArgs = {
  input?: InputMaybe<ShoppingTypesInput>;
};


export type MutationDeleteShoppingTypesArgs = {
  input?: InputMaybe<ShoppingTypesInput>;
};


export type MutationUpdateShoppingTypesArgs = {
  existingData?: InputMaybe<ShoppingTypesInput>;
  input?: InputMaybe<ShoppingTypesInput>;
};


export type MutationCreateLanguagesArgs = {
  input?: InputMaybe<LanguagesInput>;
};


export type MutationDeleteLanguagesArgs = {
  input?: InputMaybe<LanguagesInput>;
};


export type MutationUpdateLanguagesArgs = {
  existingData?: InputMaybe<LanguagesInput>;
  input?: InputMaybe<LanguagesInput>;
};


export type MutationCreateNotificationArgs = {
  input?: InputMaybe<CreateNotificationInput>;
};


export type MutationUpdateNotificationArgs = {
  id?: InputMaybe<Scalars['Int']['input']>;
  input?: InputMaybe<CreateNotificationInput>;
};


export type MutationDeleteNotificationArgs = {
  id?: InputMaybe<Scalars['Int']['input']>;
};


export type MutationCreateAppearanceArgs = {
  input: AppearanceInput;
};


export type MutationUpdateAppearanceArgs = {
  id: Scalars['Int']['input'];
  input: AppearanceUpdateInput;
};


export type MutationDeleteAppearanceArgs = {
  id: Scalars['Int']['input'];
};


export type MutationSetActiveAppearanceArgs = {
  id: Scalars['Int']['input'];
};


export type MutationCreatePromocodeArgs = {
  airlinecode: Scalars['String']['input'];
  input: PromocodeInput;
};


export type MutationUpdatePromocodeArgs = {
  code: Scalars['String']['input'];
  airlinecode: Scalars['String']['input'];
  passengertype?: InputMaybe<Scalars['String']['input']>;
  input: PromocodeUpdateInput;
};


export type MutationDeletePromocodeArgs = {
  code: Scalars['String']['input'];
  airlinecode: Scalars['String']['input'];
  passengertype?: InputMaybe<Scalars['String']['input']>;
};


export type MutationCreateFareFamilyArgs = {
  input?: InputMaybe<FareFamilyInput>;
};


export type MutationDeleteFareFamilyArgs = {
  input?: InputMaybe<FareFamilyDeleteInput>;
};


export type MutationUpdateFareFamilyArgs = {
  existingData?: InputMaybe<FareFamilyDeleteInput>;
  input: FareFamilyInput;
};


export type MutationCreateSkuTypeArgs = {
  input?: InputMaybe<SkuTypeInput>;
};


export type MutationUpdateSkuTypeArgs = {
  input?: InputMaybe<SkuTypeInput>;
};


export type MutationDeleteSkuTypeArgs = {
  input?: InputMaybe<Scalars['String']['input']>;
};


export type MutationCreateSkucategoryArgs = {
  input?: InputMaybe<SkuCategoryInput>;
};


export type MutationUpdateSkucategoryArgs = {
  input?: InputMaybe<SkuCategoryUpdateInput>;
};


export type MutationDeleteSku_CategoryArgs = {
  input?: InputMaybe<Scalars['String']['input']>;
};


export type MutationCreateSkuArgs = {
  input?: InputMaybe<SkuInput>;
};


export type MutationUpdateSkuArgs = {
  input?: InputMaybe<SkuUpdateInput>;
};


export type MutationDeleteSkuArgs = {
  input?: InputMaybe<Scalars['String']['input']>;
};

export type Query = {
  __typename?: 'Query';
  getAirline?: Maybe<Response>;
  getAirlines?: Maybe<Response>;
  _service: _Service;
  getAirports?: Maybe<Response>;
  getCities?: Maybe<Response>;
  getCountries?: Maybe<Response>;
  getCurrencies?: Maybe<Response>;
  getFareType?: Maybe<Response>;
  getFrequentFlyerPrograms?: Maybe<Response>;
  getDefaultFeatureMappingV2: DefaultFeatureMappingV2Response;
  getRoleFeatureMappingV2: RoleFeatureMappingV2Response;
  getPassengerTypes?: Maybe<Response>;
  getPTCDiscountCodes?: Maybe<Response>;
  getWaiverReasons?: Maybe<Response>;
  getCabinTypes?: Maybe<Response>;
  getTripTypes?: Maybe<Response>;
  getShoppingTypes?: Maybe<Response>;
  getLanguages?: Maybe<Response>;
  getNotifications?: Maybe<NotificationQueryResponse>;
  getActiveAppearance?: Maybe<ActiveAppearanceResponse>;
  getAllAppearances?: Maybe<Response>;
  getPromocodes?: Maybe<Response>;
  getPromocode?: Maybe<Response>;
  getFareFamilies?: Maybe<Response>;
  getServicesMapping: Array<Maybe<GetSkuResponse>>;
  getServicesDropDown: ServicesDropDown;
};


export type QueryGetAirlineArgs = {
  airlinecode?: InputMaybe<Scalars['String']['input']>;
};


export type QueryGetAirportsArgs = {
  airlinecode: Scalars['String']['input'];
};


export type QueryGetCitiesArgs = {
  airlinecode?: InputMaybe<Scalars['String']['input']>;
};


export type QueryGetCountriesArgs = {
  airlinecode: Scalars['String']['input'];
};


export type QueryGetCurrenciesArgs = {
  airlinecode: Scalars['String']['input'];
};


export type QueryGetFareTypeArgs = {
  airlinecode: Scalars['String']['input'];
};


export type QueryGetFrequentFlyerProgramsArgs = {
  airlinecode: Scalars['String']['input'];
};


export type QueryGetRoleFeatureMappingV2Args = {
  isAdminPanelRequest: Scalars['Boolean']['input'];
  withDefaultRulesApplied?: InputMaybe<Scalars['Boolean']['input']>;
  role?: InputMaybe<Scalars['String']['input']>;
};


export type QueryGetPassengerTypesArgs = {
  airlinecode: Scalars['String']['input'];
};


export type QueryGetPtcDiscountCodesArgs = {
  airlinecode: Scalars['String']['input'];
};


export type QueryGetWaiverReasonsArgs = {
  airlinecode: Scalars['String']['input'];
};


export type QueryGetCabinTypesArgs = {
  airlinecode: Scalars['String']['input'];
};


export type QueryGetTripTypesArgs = {
  airlinecode?: InputMaybe<Scalars['String']['input']>;
};


export type QueryGetShoppingTypesArgs = {
  airlinecode?: InputMaybe<Scalars['String']['input']>;
};


export type QueryGetLanguagesArgs = {
  airlinecode: Scalars['String']['input'];
};


export type QueryGetNotificationsArgs = {
  airlinecode?: InputMaybe<Scalars['String']['input']>;
};


export type QueryGetActiveAppearanceArgs = {
  airlinecode: Scalars['String']['input'];
};


export type QueryGetAllAppearancesArgs = {
  airlinecode: Scalars['String']['input'];
};


export type QueryGetPromocodesArgs = {
  airlinecode: Scalars['String']['input'];
};


export type QueryGetPromocodeArgs = {
  code: Scalars['String']['input'];
  airlinecode: Scalars['String']['input'];
  passengertype?: InputMaybe<Scalars['String']['input']>;
};


export type QueryGetFareFamiliesArgs = {
  airlinecode: Scalars['String']['input'];
};

export type Airline = {
  __typename?: 'Airline';
  name?: Maybe<Scalars['String']['output']>;
  airlinecode?: Maybe<Scalars['String']['output']>;
};

export type Warnings = {
  __typename?: 'Warnings';
  code?: Maybe<Scalars['String']['output']>;
  message?: Maybe<Scalars['String']['output']>;
};

export type Status = {
  __typename?: 'Status';
  status?: Maybe<Scalars['String']['output']>;
};

export type ResponseData = Airline | Airport | City | Country | Currency | FareType | FrequentFlyerPrograms | PassengerTypes | PtcDiscountCodes | WaiverReasons | CabinTypes | TripTypes | ShoppingTypes | Languages | Appearance | ActiveAppearance | Promocode | FareFamily;

export type Response = {
  __typename?: 'Response';
  warnings?: Maybe<Array<Maybe<Warnings>>>;
  data?: Maybe<Array<Maybe<ResponseData>>>;
};

export type DeleteResponse = {
  __typename?: 'DeleteResponse';
  warnings?: Maybe<Array<Maybe<Warnings>>>;
  data?: Maybe<Status>;
};

export type AirportInput = {
  airportcode?: InputMaybe<Scalars['String']['input']>;
  airportname?: InputMaybe<Scalars['String']['input']>;
  airlinecode?: InputMaybe<Scalars['String']['input']>;
  citycode?: InputMaybe<Scalars['String']['input']>;
  is_active?: InputMaybe<Scalars['Boolean']['input']>;
};

export type Airport = {
  __typename?: 'Airport';
  airportcode?: Maybe<Scalars['String']['output']>;
  airportname?: Maybe<Scalars['String']['output']>;
  airline?: Maybe<Airline>;
  city?: Maybe<City>;
  is_active?: Maybe<Scalars['Boolean']['output']>;
};

export type CityInput = {
  citycode?: InputMaybe<Scalars['String']['input']>;
  cityname?: InputMaybe<Scalars['String']['input']>;
  airlinecode?: InputMaybe<Scalars['String']['input']>;
  countrycode?: InputMaybe<Scalars['String']['input']>;
  is_active?: InputMaybe<Scalars['Boolean']['input']>;
};

export type City = {
  __typename?: 'City';
  citycode?: Maybe<Scalars['String']['output']>;
  cityname?: Maybe<Scalars['String']['output']>;
  airline?: Maybe<Airline>;
  country?: Maybe<Country>;
  is_active?: Maybe<Scalars['Boolean']['output']>;
};

export type CountryInput = {
  countrycode?: InputMaybe<Scalars['String']['input']>;
  countryname?: InputMaybe<Scalars['String']['input']>;
  airlinecode?: InputMaybe<Scalars['String']['input']>;
  is_active?: InputMaybe<Scalars['Boolean']['input']>;
};

export type Country = {
  __typename?: 'Country';
  countrycode?: Maybe<Scalars['String']['output']>;
  countryname?: Maybe<Scalars['String']['output']>;
  airline?: Maybe<Airline>;
  is_active?: Maybe<Scalars['Boolean']['output']>;
};

export type CurrencyInput = {
  currencycode?: InputMaybe<Scalars['String']['input']>;
  currencyname?: InputMaybe<Scalars['String']['input']>;
  airlinecode?: InputMaybe<Scalars['String']['input']>;
  countrycode?: InputMaybe<Scalars['String']['input']>;
};

export type Currency = {
  __typename?: 'Currency';
  currencycode?: Maybe<Scalars['String']['output']>;
  currencyname?: Maybe<Scalars['String']['output']>;
  airline?: Maybe<Airline>;
  country?: Maybe<Country>;
};

export type FareTypeInput = {
  cffcode?: InputMaybe<Scalars['String']['input']>;
  airlinecode?: InputMaybe<Scalars['String']['input']>;
  countrycode?: InputMaybe<Scalars['String']['input']>;
  farename?: InputMaybe<Scalars['String']['input']>;
  ranking?: InputMaybe<Scalars['Int']['input']>;
  isactive?: InputMaybe<Scalars['Boolean']['input']>;
};

export type FareType = {
  __typename?: 'FareType';
  cffcode?: Maybe<Scalars['String']['output']>;
  farename?: Maybe<Scalars['String']['output']>;
  airline?: Maybe<Airline>;
  country?: Maybe<Country>;
  ranking?: Maybe<Scalars['Int']['output']>;
  isactive?: Maybe<Scalars['Boolean']['output']>;
};

export type FrequentflyerprogramsInput = {
  companycode?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  airlinecode?: InputMaybe<Scalars['String']['input']>;
  is_active?: InputMaybe<Scalars['Boolean']['input']>;
};

export type FrequentFlyerPrograms = {
  __typename?: 'FrequentFlyerPrograms';
  companycode?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  airline?: Maybe<Airline>;
  is_active?: Maybe<Scalars['Boolean']['output']>;
};

export type FeatureMappingActionUpdateInput = {
  role?: InputMaybe<Scalars['String']['input']>;
  actionEntry: Array<ActionUpdateEntryInput>;
};

export type ActionUpdateEntryInput = {
  path: Scalars['String']['input'];
  action: ActionItem;
};

export type NewRoleInput = {
  role: Scalars['String']['input'];
  newRole: Scalars['String']['input'];
  newRoleDetails?: InputMaybe<Scalars['String']['input']>;
  actionEntries: Array<ActionUpdateEntryInput>;
};

export type DeleteRoleInput = {
  role: Scalars['String']['input'];
};

export type RoleFeatureMappingV2Response = {
  __typename?: 'RoleFeatureMappingV2Response';
  featureMapping?: Maybe<Array<FeatureMappingV2>>;
  datalist?: Maybe<Datalist>;
};

export type DefaultFeatureMappingV2Response = {
  __typename?: 'DefaultFeatureMappingV2Response';
  featureMapping: FeatureMappingV2;
  datalist?: Maybe<Datalist>;
};

export type FeatureMappingV2 = {
  __typename?: 'FeatureMappingV2';
  role?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  isDefaultRole?: Maybe<Scalars['Boolean']['output']>;
  isActive?: Maybe<Scalars['Boolean']['output']>;
  feature: Array<FeatureContainer>;
};

export type FeatureContainer = {
  __typename?: 'FeatureContainer';
  featureName: Scalars['String']['output'];
  alias?: Maybe<Scalars['String']['output']>;
  path: Scalars['String']['output'];
  permission?: Maybe<Scalars['String']['output']>;
  action?: Maybe<Action>;
  children?: Maybe<Scalars['ChildrenJSON']['output']>;
  canMakeAction?: Maybe<Scalars['Boolean']['output']>;
};

export type Action = {
  __typename?: 'Action';
  id: Scalars['Int']['output'];
  action: ActionItem;
  description?: Maybe<Scalars['String']['output']>;
};

export type Children = {
  __typename?: 'Children';
  id: Scalars['String']['output'];
  name: Scalars['String']['output'];
  alias?: Maybe<Scalars['String']['output']>;
  type?: Maybe<ChildrenType>;
  action: Action;
  path: Scalars['String']['output'];
  childrenIds?: Maybe<Array<Scalars['String']['output']>>;
  canMakeAction?: Maybe<Scalars['Boolean']['output']>;
};

export type ChildrenType = {
  __typename?: 'ChildrenType';
  id: Scalars['Int']['output'];
  typeName: ChildrenItem;
  description: Scalars['String']['output'];
};

export enum ChildrenItem {
  Feature = 'feature',
  Component = 'component',
  SubComponent = 'subComponent',
  Field = 'field'
}

export type FeatureMappingActionUpdate = {
  __typename?: 'FeatureMappingActionUpdate';
  role?: Maybe<Scalars['String']['output']>;
  actionEntry: Array<ActionUpdateEntry>;
};

export type ActionUpdateEntry = {
  __typename?: 'ActionUpdateEntry';
  path: Scalars['String']['output'];
  action: ActionItem;
};

export enum ActionItem {
  Enable = 'enable',
  Disable = 'disable',
  Hide = 'hide',
  Show = 'show',
  Required = 'required',
  Optional = 'optional'
}

export type ApplicableAction = {
  __typename?: 'ApplicableAction';
  type: ChildrenItem;
  action: ActionItem;
};

export type Datalist = {
  __typename?: 'Datalist';
  applicableFieldActions: Array<Maybe<ApplicableAction>>;
  applicableComponentActions: Array<ApplicableAction>;
  applicableFeatureActions: Array<ApplicableAction>;
};

export type DeleteRoleResponse = {
  __typename?: 'DeleteRoleResponse';
  role: Scalars['String']['output'];
  details?: Maybe<Scalars['String']['output']>;
  success: Scalars['Boolean']['output'];
  message: Scalars['String']['output'];
};

export type PassengerTypesInput = {
  code?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  airlinecode?: InputMaybe<Scalars['String']['input']>;
  age_lower_bound?: InputMaybe<Scalars['Int']['input']>;
  age_upper_bound?: InputMaybe<Scalars['Int']['input']>;
  count?: InputMaybe<Scalars['Int']['input']>;
  created_by?: InputMaybe<Scalars['String']['input']>;
  is_seated?: InputMaybe<Scalars['Boolean']['input']>;
  can_travel_alone?: InputMaybe<Scalars['Boolean']['input']>;
  is_loyalty_required?: InputMaybe<Scalars['Boolean']['input']>;
  is_active?: InputMaybe<Scalars['Boolean']['input']>;
};

export type PassengerTypes = {
  __typename?: 'PassengerTypes';
  code?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  age_lower_bound?: Maybe<Scalars['Int']['output']>;
  age_upper_bound?: Maybe<Scalars['Int']['output']>;
  count?: Maybe<Scalars['Int']['output']>;
  airline?: Maybe<Airline>;
  created_at?: Maybe<Scalars['String']['output']>;
  created_by?: Maybe<Scalars['String']['output']>;
  updated_at?: Maybe<Scalars['String']['output']>;
  is_seated?: Maybe<Scalars['Boolean']['output']>;
  can_travel_alone?: Maybe<Scalars['Boolean']['output']>;
  is_loyalty_required?: Maybe<Scalars['Boolean']['output']>;
  is_active?: Maybe<Scalars['Boolean']['output']>;
};

export type PtcDiscountCodesInput = {
  discountcode?: InputMaybe<Scalars['String']['input']>;
  airlinecode?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  description?: InputMaybe<Scalars['String']['input']>;
  startdate?: InputMaybe<Scalars['String']['input']>;
  enddate?: InputMaybe<Scalars['String']['input']>;
  isactive?: InputMaybe<Scalars['Boolean']['input']>;
  passengertype?: InputMaybe<Scalars['String']['input']>;
};

export type PtcDiscountCodes = {
  __typename?: 'PTCDiscountCodes';
  discountcode?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  startdate?: Maybe<Scalars['String']['output']>;
  enddate?: Maybe<Scalars['String']['output']>;
  isactive?: Maybe<Scalars['Boolean']['output']>;
  airline?: Maybe<Airline>;
  passengertypes?: Maybe<PassengerTypes>;
};

export type WaiverReasonsInput = {
  code?: InputMaybe<Scalars['String']['input']>;
  reason?: InputMaybe<Scalars['String']['input']>;
  airlinecode?: InputMaybe<Scalars['String']['input']>;
};

export type WaiverReasons = {
  __typename?: 'WaiverReasons';
  code?: Maybe<Scalars['String']['output']>;
  reason?: Maybe<Scalars['String']['output']>;
  airline?: Maybe<Airline>;
  is_active?: Maybe<Scalars['Boolean']['output']>;
};

export type CabinTypesInput = {
  code?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  airlinecode?: InputMaybe<Scalars['String']['input']>;
  ranking?: InputMaybe<Scalars['Int']['input']>;
};

export type CabinTypes = {
  __typename?: 'CabinTypes';
  code?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  airline?: Maybe<Airline>;
  ranking?: Maybe<Scalars['Int']['output']>;
};

export type TripTypesInput = {
  code?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  airlinecode?: InputMaybe<Scalars['String']['input']>;
  is_active?: InputMaybe<Scalars['Boolean']['input']>;
};

export type TripTypes = {
  __typename?: 'TripTypes';
  code?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  airline?: Maybe<Airline>;
  is_active?: Maybe<Scalars['Boolean']['output']>;
};

export type ShoppingTypesInput = {
  code?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  airlinecode?: InputMaybe<Scalars['String']['input']>;
};

export type ShoppingTypes = {
  __typename?: 'ShoppingTypes';
  code?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  airline?: Maybe<Airline>;
};

export type LanguagesInput = {
  code?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  airlinecode?: InputMaybe<Scalars['String']['input']>;
};

export type Languages = {
  __typename?: 'Languages';
  code?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  airline?: Maybe<Airline>;
};

export type CreateNotificationInput = {
  airlinecode: Scalars['String']['input'];
  message?: InputMaybe<Scalars['String']['input']>;
  enddate?: InputMaybe<Scalars['Date']['input']>;
  startdate?: InputMaybe<Scalars['Date']['input']>;
};

export type Notification = {
  __typename?: 'Notification';
  id?: Maybe<Scalars['Int']['output']>;
  message?: Maybe<Scalars['String']['output']>;
  startdate?: Maybe<Scalars['Date']['output']>;
  enddate?: Maybe<Scalars['Date']['output']>;
  isactive?: Maybe<Scalars['Boolean']['output']>;
};

export type NotificationQueryResponse = {
  __typename?: 'NotificationQueryResponse';
  warnings?: Maybe<Array<Maybe<Warnings>>>;
  data?: Maybe<Array<Maybe<Notification>>>;
};

export type NotificationMutationResponse = {
  __typename?: 'NotificationMutationResponse';
  warnings?: Maybe<Array<Maybe<Warnings>>>;
  data?: Maybe<Notification>;
};

export type NotificationDeleteResponse = {
  __typename?: 'NotificationDeleteResponse';
  warnings?: Maybe<Array<Maybe<Warnings>>>;
  data?: Maybe<Status>;
};

export type AppearanceInput = {
  airlinecode: Scalars['String']['input'];
  themeName: Scalars['String']['input'];
  configuration: Scalars['JSON']['input'];
  isActive?: InputMaybe<Scalars['Boolean']['input']>;
};

export type AppearanceUpdateInput = {
  themeName?: InputMaybe<Scalars['String']['input']>;
  configuration?: InputMaybe<Scalars['JSON']['input']>;
  isActive?: InputMaybe<Scalars['Boolean']['input']>;
};

export type ActiveAppearanceResponse = {
  __typename?: 'ActiveAppearanceResponse';
  data?: Maybe<ActiveAppearance>;
  warnings?: Maybe<Array<Maybe<Warnings>>>;
};

export type Appearance = {
  __typename?: 'Appearance';
  id: Scalars['Int']['output'];
  themeName: Scalars['String']['output'];
  configuration: Scalars['JSON']['output'];
  isActive: Scalars['Boolean']['output'];
  created_at?: Maybe<Scalars['String']['output']>;
  created_by?: Maybe<Scalars['String']['output']>;
  updated_at?: Maybe<Scalars['String']['output']>;
  airline: Airline;
};

export type ActiveAppearance = {
  __typename?: 'ActiveAppearance';
  airline: Airline;
  themeName: Scalars['String']['output'];
  configuration: Scalars['JSON']['output'];
};

export type PromocodeInput = {
  code: Scalars['String']['input'];
  name?: InputMaybe<Scalars['String']['input']>;
  description?: InputMaybe<Scalars['String']['input']>;
  passengertypes?: InputMaybe<Scalars['String']['input']>;
  startdate?: InputMaybe<Scalars['String']['input']>;
  enddate?: InputMaybe<Scalars['String']['input']>;
  isactive?: InputMaybe<Scalars['Boolean']['input']>;
  created_by?: InputMaybe<Scalars['String']['input']>;
};

export type PromocodeUpdateInput = {
  name?: InputMaybe<Scalars['String']['input']>;
  description?: InputMaybe<Scalars['String']['input']>;
  passengertypes?: InputMaybe<Scalars['String']['input']>;
  startdate?: InputMaybe<Scalars['String']['input']>;
  enddate?: InputMaybe<Scalars['String']['input']>;
  isactive?: InputMaybe<Scalars['Boolean']['input']>;
};

export type Promocode = {
  __typename?: 'Promocode';
  id: Scalars['Int']['output'];
  code: Scalars['String']['output'];
  name?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  airline: Airline;
  passengertypes?: Maybe<PassengerTypes>;
  startdate?: Maybe<Scalars['String']['output']>;
  enddate?: Maybe<Scalars['String']['output']>;
  isactive?: Maybe<Scalars['Boolean']['output']>;
  created_at?: Maybe<Scalars['String']['output']>;
  created_by?: Maybe<Scalars['String']['output']>;
  updated_at?: Maybe<Scalars['String']['output']>;
};

export type FareFamilyInput = {
  code?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  airlinecode?: InputMaybe<Scalars['String']['input']>;
  cabintypecode?: InputMaybe<Scalars['String']['input']>;
};

export type FareFamilyDeleteInput = {
  code?: InputMaybe<Scalars['String']['input']>;
  airlinecode?: InputMaybe<Scalars['String']['input']>;
};

export type FareFamily = {
  __typename?: 'FareFamily';
  id?: Maybe<Scalars['Int']['output']>;
  code?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  airline?: Maybe<Airline>;
  cabintypes?: Maybe<CabinTypes>;
};

export type SkuInput = {
  skuCategory: Scalars['String']['input'];
  skuDetails: Array<SkuDetailInput>;
};

export type SkuDetailInput = {
  id?: InputMaybe<Scalars['Int']['input']>;
  sku_category_id?: InputMaybe<Scalars['Int']['input']>;
  code: Scalars['String']['input'];
  description?: InputMaybe<Scalars['String']['input']>;
  is_quick_action?: InputMaybe<Scalars['String']['input']>;
  is_enabled?: InputMaybe<Scalars['String']['input']>;
  ranking?: InputMaybe<Scalars['Int']['input']>;
  capping?: InputMaybe<Scalars['Int']['input']>;
  level?: InputMaybe<Scalars['String']['input']>;
  passengerTypeCodes?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
};

export type SkuCategoryInput = {
  skuType: Scalars['String']['input'];
  skuCategories: Array<SkuCategoryDetailsInput>;
};

export type SkuTypeInput = {
  id?: InputMaybe<Scalars['Int']['input']>;
  name: Scalars['String']['input'];
  capping?: InputMaybe<Scalars['Int']['input']>;
};

export type SkuCategoryDetailsInput = {
  id?: InputMaybe<Scalars['Int']['input']>;
  name: Scalars['String']['input'];
  ranking?: InputMaybe<Scalars['Int']['input']>;
  skuTypeId?: InputMaybe<Scalars['Int']['input']>;
};

export type SkuCategoryUpdateInput = {
  skuType?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
  newName?: InputMaybe<Scalars['String']['input']>;
  ranking?: InputMaybe<Scalars['Int']['input']>;
};

export type SkuUpdateInput = {
  categoryName?: InputMaybe<Scalars['String']['input']>;
  id?: InputMaybe<Scalars['Int']['input']>;
  sku_category_id?: InputMaybe<Scalars['Int']['input']>;
  code: Scalars['String']['input'];
  newCode?: InputMaybe<Scalars['String']['input']>;
  description?: InputMaybe<Scalars['String']['input']>;
  is_quick_action?: InputMaybe<Scalars['String']['input']>;
  is_enabled?: InputMaybe<Scalars['String']['input']>;
  ranking?: InputMaybe<Scalars['Int']['input']>;
  capping?: InputMaybe<Scalars['Int']['input']>;
  level?: InputMaybe<Scalars['String']['input']>;
  passengerTypeCodes?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
};

export type SkuType = {
  __typename?: 'SkuType';
  name?: Maybe<Scalars['String']['output']>;
  capping?: Maybe<Scalars['Int']['output']>;
};

export type Sku_Category = {
  __typename?: 'Sku_category';
  id?: Maybe<Scalars['Int']['output']>;
  sku_type?: Maybe<SkuType>;
  name?: Maybe<Scalars['String']['output']>;
  ranking?: Maybe<Scalars['Int']['output']>;
};

export type AirlineCode = {
  __typename?: 'AirlineCode';
  airlinecode?: Maybe<Scalars['String']['output']>;
};

export type PassengerType = {
  __typename?: 'PassengerType';
  code?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  id?: Maybe<Scalars['Int']['output']>;
  airlineid?: Maybe<Scalars['Int']['output']>;
  age_lower_bound?: Maybe<Scalars['Int']['output']>;
  age_upper_bound?: Maybe<Scalars['Int']['output']>;
  count?: Maybe<Scalars['Int']['output']>;
  created_at?: Maybe<Scalars['String']['output']>;
  created_by?: Maybe<Scalars['String']['output']>;
  updated_at?: Maybe<Scalars['String']['output']>;
  is_seated?: Maybe<Scalars['Boolean']['output']>;
  can_travel_alone?: Maybe<Scalars['Boolean']['output']>;
  is_loyalty_required?: Maybe<Scalars['Boolean']['output']>;
  is_active?: Maybe<Scalars['Boolean']['output']>;
  airline?: Maybe<AirlineCode>;
};

export type ApplicablePtc = {
  __typename?: 'ApplicablePtc';
  passengertypes?: Maybe<PassengerType>;
};

export type GetSkuResponse = {
  __typename?: 'GetSkuResponse';
  id?: Maybe<Scalars['Int']['output']>;
  sku_category_id?: Maybe<Scalars['Int']['output']>;
  code?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  is_quick_action?: Maybe<Scalars['String']['output']>;
  is_enabled?: Maybe<Scalars['String']['output']>;
  ranking?: Maybe<Scalars['Int']['output']>;
  capping?: Maybe<Scalars['Int']['output']>;
  level?: Maybe<Scalars['String']['output']>;
  created_at?: Maybe<Scalars['String']['output']>;
  created_by?: Maybe<Scalars['String']['output']>;
  updated_at?: Maybe<Scalars['String']['output']>;
  sku_category?: Maybe<Sku_Category>;
  applicable_ptc?: Maybe<Array<Maybe<ApplicablePtc>>>;
};

export type SkuDeleteResponse = {
  __typename?: 'SkuDeleteResponse';
  message?: Maybe<Scalars['String']['output']>;
};

export type SkucategoryResponse = {
  __typename?: 'SkucategoryResponse';
  id?: Maybe<Scalars['Int']['output']>;
  sku_type_id?: Maybe<Scalars['Int']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  ranking?: Maybe<Scalars['Int']['output']>;
};

export type SkuResponse = {
  __typename?: 'SkuResponse';
  id?: Maybe<Scalars['Int']['output']>;
  sku_category_id?: Maybe<Scalars['Int']['output']>;
  code?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  is_quick_action?: Maybe<Scalars['String']['output']>;
  is_enabled?: Maybe<Scalars['String']['output']>;
  ranking?: Maybe<Scalars['Int']['output']>;
  capping?: Maybe<Scalars['Int']['output']>;
  level?: Maybe<Scalars['String']['output']>;
  applicable_ptc?: Maybe<Array<Maybe<ApplicablePtc>>>;
};

export type SkuTypeResponse = {
  __typename?: 'SkuTypeResponse';
  id?: Maybe<Scalars['Int']['output']>;
  name?: Maybe<Scalars['String']['output']>;
  capping?: Maybe<Scalars['Int']['output']>;
};

export type ServicesDropDown = {
  __typename?: 'ServicesDropDown';
  skuTypes: Array<SkuTypeDropdown>;
  skuCategories: Array<SkuCategoryDropdown>;
};

export type SkuTypeDropdown = {
  __typename?: 'SkuTypeDropdown';
  name: Scalars['String']['output'];
  capping?: Maybe<Scalars['Int']['output']>;
};

export type SkuCategoryDropdown = {
  __typename?: 'SkuCategoryDropdown';
  skuTypeName: Scalars['String']['output'];
  name: Scalars['String']['output'];
  ranking?: Maybe<Scalars['Int']['output']>;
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



/** Mapping of union types */
export type ResolversUnionTypes<_RefType extends Record<string, unknown>> = {
  ResponseData:
    | ( Airline )
    | ( Airport )
    | ( City )
    | ( Country )
    | ( Currency )
    | ( FareType )
    | ( FrequentFlyerPrograms )
    | ( PassengerTypes )
    | ( PtcDiscountCodes )
    | ( WaiverReasons )
    | ( CabinTypes )
    | ( TripTypes )
    | ( ShoppingTypes )
    | ( Languages )
    | ( Appearance )
    | ( ActiveAppearance )
    | ( Promocode )
    | ( FareFamily )
  ;
};


/** Mapping between all available schema types and the resolvers types */
export type ResolversTypes = {
  AirlineInput: AirlineInput;
  Mutation: ResolverTypeWrapper<Record<PropertyKey, never>>;
  Int: ResolverTypeWrapper<Scalars['Int']['output']>;
  Query: ResolverTypeWrapper<Record<PropertyKey, never>>;
  Airline: ResolverTypeWrapper<Airline>;
  Warnings: ResolverTypeWrapper<Warnings>;
  Status: ResolverTypeWrapper<Status>;
  ResponseData: ResolverTypeWrapper<ResolversUnionTypes<ResolversTypes>['ResponseData']>;
  Response: ResolverTypeWrapper<Omit<Response, 'data'> & { data?: Maybe<Array<Maybe<ResolversTypes['ResponseData']>>> }>;
  DeleteResponse: ResolverTypeWrapper<DeleteResponse>;
  AirportInput: AirportInput;
  Airport: ResolverTypeWrapper<Airport>;
  CityInput: CityInput;
  City: ResolverTypeWrapper<City>;
  CountryInput: CountryInput;
  Country: ResolverTypeWrapper<Country>;
  CurrencyInput: CurrencyInput;
  Currency: ResolverTypeWrapper<Currency>;
  fareTypeInput: FareTypeInput;
  FareType: ResolverTypeWrapper<FareType>;
  frequentflyerprogramsInput: FrequentflyerprogramsInput;
  FrequentFlyerPrograms: ResolverTypeWrapper<FrequentFlyerPrograms>;
  FeatureMappingActionUpdateInput: FeatureMappingActionUpdateInput;
  ActionUpdateEntryInput: ActionUpdateEntryInput;
  NewRoleInput: NewRoleInput;
  DeleteRoleInput: DeleteRoleInput;
  JSON: ResolverTypeWrapper<Scalars['JSON']['output']>;
  ChildrenJSON: ResolverTypeWrapper<Scalars['ChildrenJSON']['output']>;
  RoleFeatureMappingV2Response: ResolverTypeWrapper<RoleFeatureMappingV2Response>;
  DefaultFeatureMappingV2Response: ResolverTypeWrapper<DefaultFeatureMappingV2Response>;
  FeatureMappingV2: ResolverTypeWrapper<FeatureMappingV2>;
  FeatureContainer: ResolverTypeWrapper<FeatureContainer>;
  Action: ResolverTypeWrapper<Action>;
  Children: ResolverTypeWrapper<Children>;
  ChildrenType: ResolverTypeWrapper<ChildrenType>;
  ChildrenItem: ChildrenItem;
  FeatureMappingActionUpdate: ResolverTypeWrapper<FeatureMappingActionUpdate>;
  ActionUpdateEntry: ResolverTypeWrapper<ActionUpdateEntry>;
  ActionItem: ActionItem;
  ApplicableAction: ResolverTypeWrapper<ApplicableAction>;
  Datalist: ResolverTypeWrapper<Datalist>;
  DeleteRoleResponse: ResolverTypeWrapper<DeleteRoleResponse>;
  passengerTypesInput: PassengerTypesInput;
  PassengerTypes: ResolverTypeWrapper<PassengerTypes>;
  PtcDiscountCodesInput: PtcDiscountCodesInput;
  PTCDiscountCodes: ResolverTypeWrapper<PtcDiscountCodes>;
  WaiverReasonsInput: WaiverReasonsInput;
  WaiverReasons: ResolverTypeWrapper<WaiverReasons>;
  CabinTypesInput: CabinTypesInput;
  CabinTypes: ResolverTypeWrapper<CabinTypes>;
  TripTypesInput: TripTypesInput;
  TripTypes: ResolverTypeWrapper<TripTypes>;
  ShoppingTypesInput: ShoppingTypesInput;
  ShoppingTypes: ResolverTypeWrapper<ShoppingTypes>;
  LanguagesInput: LanguagesInput;
  Languages: ResolverTypeWrapper<Languages>;
  Date: ResolverTypeWrapper<Scalars['Date']['output']>;
  CreateNotificationInput: CreateNotificationInput;
  Notification: ResolverTypeWrapper<Notification>;
  NotificationQueryResponse: ResolverTypeWrapper<NotificationQueryResponse>;
  NotificationMutationResponse: ResolverTypeWrapper<NotificationMutationResponse>;
  NotificationDeleteResponse: ResolverTypeWrapper<NotificationDeleteResponse>;
  AppearanceInput: AppearanceInput;
  AppearanceUpdateInput: AppearanceUpdateInput;
  ActiveAppearanceResponse: ResolverTypeWrapper<ActiveAppearanceResponse>;
  Appearance: ResolverTypeWrapper<Appearance>;
  ActiveAppearance: ResolverTypeWrapper<ActiveAppearance>;
  PromocodeInput: PromocodeInput;
  PromocodeUpdateInput: PromocodeUpdateInput;
  Promocode: ResolverTypeWrapper<Promocode>;
  FareFamilyInput: FareFamilyInput;
  FareFamilyDeleteInput: FareFamilyDeleteInput;
  FareFamily: ResolverTypeWrapper<FareFamily>;
  SKUInput: SkuInput;
  SKUDetailInput: SkuDetailInput;
  SKUCategoryInput: SkuCategoryInput;
  SKUTypeInput: SkuTypeInput;
  SKUCategoryDetailsInput: SkuCategoryDetailsInput;
  SKUCategoryUpdateInput: SkuCategoryUpdateInput;
  SKUUpdateInput: SkuUpdateInput;
  SkuType: ResolverTypeWrapper<SkuType>;
  Sku_category: ResolverTypeWrapper<Sku_Category>;
  AirlineCode: ResolverTypeWrapper<AirlineCode>;
  PassengerType: ResolverTypeWrapper<PassengerType>;
  ApplicablePtc: ResolverTypeWrapper<ApplicablePtc>;
  GetSkuResponse: ResolverTypeWrapper<GetSkuResponse>;
  SkuDeleteResponse: ResolverTypeWrapper<SkuDeleteResponse>;
  SkucategoryResponse: ResolverTypeWrapper<SkucategoryResponse>;
  SkuResponse: ResolverTypeWrapper<SkuResponse>;
  SkuTypeResponse: ResolverTypeWrapper<SkuTypeResponse>;
  ServicesDropDown: ResolverTypeWrapper<ServicesDropDown>;
  SkuTypeDropdown: ResolverTypeWrapper<SkuTypeDropdown>;
  SkuCategoryDropdown: ResolverTypeWrapper<SkuCategoryDropdown>;
  _FieldSet: ResolverTypeWrapper<Scalars['_FieldSet']['output']>;
  _Any: ResolverTypeWrapper<Scalars['_Any']['output']>;
  _Service: ResolverTypeWrapper<_Service>;
  Boolean: ResolverTypeWrapper<Scalars['Boolean']['output']>;
  String: ResolverTypeWrapper<Scalars['String']['output']>;
};

/** Mapping between all available schema types and the resolvers parents */
export type ResolversParentTypes = {
  AirlineInput: AirlineInput;
  Mutation: Record<PropertyKey, never>;
  Int: Scalars['Int']['output'];
  Query: Record<PropertyKey, never>;
  Airline: Airline;
  Warnings: Warnings;
  Status: Status;
  ResponseData: ResolversUnionTypes<ResolversParentTypes>['ResponseData'];
  Response: Omit<Response, 'data'> & { data?: Maybe<Array<Maybe<ResolversParentTypes['ResponseData']>>> };
  DeleteResponse: DeleteResponse;
  AirportInput: AirportInput;
  Airport: Airport;
  CityInput: CityInput;
  City: City;
  CountryInput: CountryInput;
  Country: Country;
  CurrencyInput: CurrencyInput;
  Currency: Currency;
  fareTypeInput: FareTypeInput;
  FareType: FareType;
  frequentflyerprogramsInput: FrequentflyerprogramsInput;
  FrequentFlyerPrograms: FrequentFlyerPrograms;
  FeatureMappingActionUpdateInput: FeatureMappingActionUpdateInput;
  ActionUpdateEntryInput: ActionUpdateEntryInput;
  NewRoleInput: NewRoleInput;
  DeleteRoleInput: DeleteRoleInput;
  JSON: Scalars['JSON']['output'];
  ChildrenJSON: Scalars['ChildrenJSON']['output'];
  RoleFeatureMappingV2Response: RoleFeatureMappingV2Response;
  DefaultFeatureMappingV2Response: DefaultFeatureMappingV2Response;
  FeatureMappingV2: FeatureMappingV2;
  FeatureContainer: FeatureContainer;
  Action: Action;
  Children: Children;
  ChildrenType: ChildrenType;
  FeatureMappingActionUpdate: FeatureMappingActionUpdate;
  ActionUpdateEntry: ActionUpdateEntry;
  ApplicableAction: ApplicableAction;
  Datalist: Datalist;
  DeleteRoleResponse: DeleteRoleResponse;
  passengerTypesInput: PassengerTypesInput;
  PassengerTypes: PassengerTypes;
  PtcDiscountCodesInput: PtcDiscountCodesInput;
  PTCDiscountCodes: PtcDiscountCodes;
  WaiverReasonsInput: WaiverReasonsInput;
  WaiverReasons: WaiverReasons;
  CabinTypesInput: CabinTypesInput;
  CabinTypes: CabinTypes;
  TripTypesInput: TripTypesInput;
  TripTypes: TripTypes;
  ShoppingTypesInput: ShoppingTypesInput;
  ShoppingTypes: ShoppingTypes;
  LanguagesInput: LanguagesInput;
  Languages: Languages;
  Date: Scalars['Date']['output'];
  CreateNotificationInput: CreateNotificationInput;
  Notification: Notification;
  NotificationQueryResponse: NotificationQueryResponse;
  NotificationMutationResponse: NotificationMutationResponse;
  NotificationDeleteResponse: NotificationDeleteResponse;
  AppearanceInput: AppearanceInput;
  AppearanceUpdateInput: AppearanceUpdateInput;
  ActiveAppearanceResponse: ActiveAppearanceResponse;
  Appearance: Appearance;
  ActiveAppearance: ActiveAppearance;
  PromocodeInput: PromocodeInput;
  PromocodeUpdateInput: PromocodeUpdateInput;
  Promocode: Promocode;
  FareFamilyInput: FareFamilyInput;
  FareFamilyDeleteInput: FareFamilyDeleteInput;
  FareFamily: FareFamily;
  SKUInput: SkuInput;
  SKUDetailInput: SkuDetailInput;
  SKUCategoryInput: SkuCategoryInput;
  SKUTypeInput: SkuTypeInput;
  SKUCategoryDetailsInput: SkuCategoryDetailsInput;
  SKUCategoryUpdateInput: SkuCategoryUpdateInput;
  SKUUpdateInput: SkuUpdateInput;
  SkuType: SkuType;
  Sku_category: Sku_Category;
  AirlineCode: AirlineCode;
  PassengerType: PassengerType;
  ApplicablePtc: ApplicablePtc;
  GetSkuResponse: GetSkuResponse;
  SkuDeleteResponse: SkuDeleteResponse;
  SkucategoryResponse: SkucategoryResponse;
  SkuResponse: SkuResponse;
  SkuTypeResponse: SkuTypeResponse;
  ServicesDropDown: ServicesDropDown;
  SkuTypeDropdown: SkuTypeDropdown;
  SkuCategoryDropdown: SkuCategoryDropdown;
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
  createAirline?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, Partial<MutationCreateAirlineArgs>>;
  deleteAirline?: Resolver<Maybe<ResolversTypes['DeleteResponse']>, ParentType, ContextType, Partial<MutationDeleteAirlineArgs>>;
  updateAirline?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, RequireFields<MutationUpdateAirlineArgs, 'airlinecode'>>;
  createAirport?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, Partial<MutationCreateAirportArgs>>;
  deleteAirport?: Resolver<Maybe<ResolversTypes['DeleteResponse']>, ParentType, ContextType, Partial<MutationDeleteAirportArgs>>;
  updateAirport?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, Partial<MutationUpdateAirportArgs>>;
  createCity?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, Partial<MutationCreateCityArgs>>;
  deleteCity?: Resolver<Maybe<ResolversTypes['DeleteResponse']>, ParentType, ContextType, Partial<MutationDeleteCityArgs>>;
  updateCity?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, Partial<MutationUpdateCityArgs>>;
  createCountry?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, Partial<MutationCreateCountryArgs>>;
  deleteCountry?: Resolver<Maybe<ResolversTypes['DeleteResponse']>, ParentType, ContextType, Partial<MutationDeleteCountryArgs>>;
  updateCountry?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, Partial<MutationUpdateCountryArgs>>;
  createCurrency?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, Partial<MutationCreateCurrencyArgs>>;
  deleteCurrency?: Resolver<Maybe<ResolversTypes['DeleteResponse']>, ParentType, ContextType, Partial<MutationDeleteCurrencyArgs>>;
  updateCurrency?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, RequireFields<MutationUpdateCurrencyArgs, 'input'>>;
  createFareType?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, Partial<MutationCreateFareTypeArgs>>;
  deleteFareType?: Resolver<Maybe<ResolversTypes['DeleteResponse']>, ParentType, ContextType, Partial<MutationDeleteFareTypeArgs>>;
  updateFareType?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, Partial<MutationUpdateFareTypeArgs>>;
  createFrequentFlyerPrograms?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, Partial<MutationCreateFrequentFlyerProgramsArgs>>;
  deleteFrequentFlyerPrograms?: Resolver<Maybe<ResolversTypes['DeleteResponse']>, ParentType, ContextType, Partial<MutationDeleteFrequentFlyerProgramsArgs>>;
  updateFrequentFlyerPrograms?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, Partial<MutationUpdateFrequentFlyerProgramsArgs>>;
  updateFeatureMappingActionUpdate?: Resolver<Array<ResolversTypes['FeatureMappingActionUpdate']>, ParentType, ContextType, RequireFields<MutationUpdateFeatureMappingActionUpdateArgs, 'input'>>;
  addNewRole?: Resolver<ResolversTypes['RoleFeatureMappingV2Response'], ParentType, ContextType, RequireFields<MutationAddNewRoleArgs, 'input'>>;
  deleteRole?: Resolver<ResolversTypes['DeleteRoleResponse'], ParentType, ContextType, RequireFields<MutationDeleteRoleArgs, 'input'>>;
  createPassengerTypes?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, Partial<MutationCreatePassengerTypesArgs>>;
  deletePassengerTypes?: Resolver<Maybe<ResolversTypes['DeleteResponse']>, ParentType, ContextType, Partial<MutationDeletePassengerTypesArgs>>;
  updatePassengerTypes?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, Partial<MutationUpdatePassengerTypesArgs>>;
  createPTCDiscountCodes?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, Partial<MutationCreatePtcDiscountCodesArgs>>;
  deletePTCDiscountCodes?: Resolver<Maybe<ResolversTypes['DeleteResponse']>, ParentType, ContextType, Partial<MutationDeletePtcDiscountCodesArgs>>;
  updatePTCDiscountCodes?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, Partial<MutationUpdatePtcDiscountCodesArgs>>;
  createWaiverReason?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, Partial<MutationCreateWaiverReasonArgs>>;
  deleteWaiverReason?: Resolver<Maybe<ResolversTypes['DeleteResponse']>, ParentType, ContextType, Partial<MutationDeleteWaiverReasonArgs>>;
  updateWavierReason?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, Partial<MutationUpdateWavierReasonArgs>>;
  createCabinTypes?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, Partial<MutationCreateCabinTypesArgs>>;
  deleteCabinTypes?: Resolver<Maybe<ResolversTypes['DeleteResponse']>, ParentType, ContextType, Partial<MutationDeleteCabinTypesArgs>>;
  updateCabinTypes?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, Partial<MutationUpdateCabinTypesArgs>>;
  createTripTypes?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, Partial<MutationCreateTripTypesArgs>>;
  deleteTripTypes?: Resolver<Maybe<ResolversTypes['DeleteResponse']>, ParentType, ContextType, Partial<MutationDeleteTripTypesArgs>>;
  updateTripTypes?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, Partial<MutationUpdateTripTypesArgs>>;
  createShoppingType?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, Partial<MutationCreateShoppingTypeArgs>>;
  deleteShoppingTypes?: Resolver<Maybe<ResolversTypes['DeleteResponse']>, ParentType, ContextType, Partial<MutationDeleteShoppingTypesArgs>>;
  updateShoppingTypes?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, Partial<MutationUpdateShoppingTypesArgs>>;
  createLanguages?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, Partial<MutationCreateLanguagesArgs>>;
  deleteLanguages?: Resolver<Maybe<ResolversTypes['DeleteResponse']>, ParentType, ContextType, Partial<MutationDeleteLanguagesArgs>>;
  updateLanguages?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, Partial<MutationUpdateLanguagesArgs>>;
  createNotification?: Resolver<Maybe<ResolversTypes['NotificationMutationResponse']>, ParentType, ContextType, Partial<MutationCreateNotificationArgs>>;
  updateNotification?: Resolver<Maybe<ResolversTypes['NotificationMutationResponse']>, ParentType, ContextType, Partial<MutationUpdateNotificationArgs>>;
  deleteNotification?: Resolver<Maybe<ResolversTypes['DeleteResponse']>, ParentType, ContextType, Partial<MutationDeleteNotificationArgs>>;
  createAppearance?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, RequireFields<MutationCreateAppearanceArgs, 'input'>>;
  updateAppearance?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, RequireFields<MutationUpdateAppearanceArgs, 'id' | 'input'>>;
  deleteAppearance?: Resolver<Maybe<ResolversTypes['DeleteResponse']>, ParentType, ContextType, RequireFields<MutationDeleteAppearanceArgs, 'id'>>;
  setActiveAppearance?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, RequireFields<MutationSetActiveAppearanceArgs, 'id'>>;
  createPromocode?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, RequireFields<MutationCreatePromocodeArgs, 'airlinecode' | 'input'>>;
  updatePromocode?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, RequireFields<MutationUpdatePromocodeArgs, 'code' | 'airlinecode' | 'input'>>;
  deletePromocode?: Resolver<Maybe<ResolversTypes['DeleteResponse']>, ParentType, ContextType, RequireFields<MutationDeletePromocodeArgs, 'code' | 'airlinecode'>>;
  createFareFamily?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, Partial<MutationCreateFareFamilyArgs>>;
  deleteFareFamily?: Resolver<Maybe<ResolversTypes['DeleteResponse']>, ParentType, ContextType, Partial<MutationDeleteFareFamilyArgs>>;
  updateFareFamily?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, RequireFields<MutationUpdateFareFamilyArgs, 'input'>>;
  createSkuType?: Resolver<Maybe<ResolversTypes['SkuTypeResponse']>, ParentType, ContextType, Partial<MutationCreateSkuTypeArgs>>;
  updateSkuType?: Resolver<Maybe<ResolversTypes['SkuTypeResponse']>, ParentType, ContextType, Partial<MutationUpdateSkuTypeArgs>>;
  deleteSkuType?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType, Partial<MutationDeleteSkuTypeArgs>>;
  createSkucategory?: Resolver<Maybe<Array<Maybe<ResolversTypes['SkucategoryResponse']>>>, ParentType, ContextType, Partial<MutationCreateSkucategoryArgs>>;
  updateSkucategory?: Resolver<Maybe<Array<Maybe<ResolversTypes['SkucategoryResponse']>>>, ParentType, ContextType, Partial<MutationUpdateSkucategoryArgs>>;
  deleteSku_category?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType, Partial<MutationDeleteSku_CategoryArgs>>;
  createSku?: Resolver<Maybe<Array<Maybe<ResolversTypes['SkuResponse']>>>, ParentType, ContextType, Partial<MutationCreateSkuArgs>>;
  updateSku?: Resolver<Maybe<Array<Maybe<ResolversTypes['SkuResponse']>>>, ParentType, ContextType, Partial<MutationUpdateSkuArgs>>;
  deleteSku?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType, Partial<MutationDeleteSkuArgs>>;
};

export type QueryResolvers<ContextType = any, ParentType extends ResolversParentTypes['Query'] = ResolversParentTypes['Query']> = {
  getAirline?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, Partial<QueryGetAirlineArgs>>;
  getAirlines?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType>;
  _service?: Resolver<ResolversTypes['_Service'], ParentType, ContextType>;
  getAirports?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, RequireFields<QueryGetAirportsArgs, 'airlinecode'>>;
  getCities?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, Partial<QueryGetCitiesArgs>>;
  getCountries?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, RequireFields<QueryGetCountriesArgs, 'airlinecode'>>;
  getCurrencies?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, RequireFields<QueryGetCurrenciesArgs, 'airlinecode'>>;
  getFareType?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, RequireFields<QueryGetFareTypeArgs, 'airlinecode'>>;
  getFrequentFlyerPrograms?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, RequireFields<QueryGetFrequentFlyerProgramsArgs, 'airlinecode'>>;
  getDefaultFeatureMappingV2?: Resolver<ResolversTypes['DefaultFeatureMappingV2Response'], ParentType, ContextType>;
  getRoleFeatureMappingV2?: Resolver<ResolversTypes['RoleFeatureMappingV2Response'], ParentType, ContextType, RequireFields<QueryGetRoleFeatureMappingV2Args, 'isAdminPanelRequest'>>;
  getPassengerTypes?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, RequireFields<QueryGetPassengerTypesArgs, 'airlinecode'>>;
  getPTCDiscountCodes?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, RequireFields<QueryGetPtcDiscountCodesArgs, 'airlinecode'>>;
  getWaiverReasons?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, RequireFields<QueryGetWaiverReasonsArgs, 'airlinecode'>>;
  getCabinTypes?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, RequireFields<QueryGetCabinTypesArgs, 'airlinecode'>>;
  getTripTypes?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, Partial<QueryGetTripTypesArgs>>;
  getShoppingTypes?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, Partial<QueryGetShoppingTypesArgs>>;
  getLanguages?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, RequireFields<QueryGetLanguagesArgs, 'airlinecode'>>;
  getNotifications?: Resolver<Maybe<ResolversTypes['NotificationQueryResponse']>, ParentType, ContextType, Partial<QueryGetNotificationsArgs>>;
  getActiveAppearance?: Resolver<Maybe<ResolversTypes['ActiveAppearanceResponse']>, ParentType, ContextType, RequireFields<QueryGetActiveAppearanceArgs, 'airlinecode'>>;
  getAllAppearances?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, RequireFields<QueryGetAllAppearancesArgs, 'airlinecode'>>;
  getPromocodes?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, RequireFields<QueryGetPromocodesArgs, 'airlinecode'>>;
  getPromocode?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, RequireFields<QueryGetPromocodeArgs, 'code' | 'airlinecode'>>;
  getFareFamilies?: Resolver<Maybe<ResolversTypes['Response']>, ParentType, ContextType, RequireFields<QueryGetFareFamiliesArgs, 'airlinecode'>>;
  getServicesMapping?: Resolver<Array<Maybe<ResolversTypes['GetSkuResponse']>>, ParentType, ContextType>;
  getServicesDropDown?: Resolver<ResolversTypes['ServicesDropDown'], ParentType, ContextType>;
};

export type AirlineResolvers<ContextType = any, ParentType extends ResolversParentTypes['Airline'] = ResolversParentTypes['Airline']> = {
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  airlinecode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type WarningsResolvers<ContextType = any, ParentType extends ResolversParentTypes['Warnings'] = ResolversParentTypes['Warnings']> = {
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  message?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type StatusResolvers<ContextType = any, ParentType extends ResolversParentTypes['Status'] = ResolversParentTypes['Status']> = {
  status?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type ResponseDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['ResponseData'] = ResolversParentTypes['ResponseData']> = {
  __resolveType: TypeResolveFn<'Airline' | 'Airport' | 'City' | 'Country' | 'Currency' | 'FareType' | 'FrequentFlyerPrograms' | 'PassengerTypes' | 'PTCDiscountCodes' | 'WaiverReasons' | 'CabinTypes' | 'TripTypes' | 'ShoppingTypes' | 'Languages' | 'Appearance' | 'ActiveAppearance' | 'Promocode' | 'FareFamily', ParentType, ContextType>;
};

export type ResponseResolvers<ContextType = any, ParentType extends ResolversParentTypes['Response'] = ResolversParentTypes['Response']> = {
  warnings?: Resolver<Maybe<Array<Maybe<ResolversTypes['Warnings']>>>, ParentType, ContextType>;
  data?: Resolver<Maybe<Array<Maybe<ResolversTypes['ResponseData']>>>, ParentType, ContextType>;
};

export type DeleteResponseResolvers<ContextType = any, ParentType extends ResolversParentTypes['DeleteResponse'] = ResolversParentTypes['DeleteResponse']> = {
  warnings?: Resolver<Maybe<Array<Maybe<ResolversTypes['Warnings']>>>, ParentType, ContextType>;
  data?: Resolver<Maybe<ResolversTypes['Status']>, ParentType, ContextType>;
};

export type AirportResolvers<ContextType = any, ParentType extends ResolversParentTypes['Airport'] = ResolversParentTypes['Airport']> = {
  airportcode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  airportname?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  airline?: Resolver<Maybe<ResolversTypes['Airline']>, ParentType, ContextType>;
  city?: Resolver<Maybe<ResolversTypes['City']>, ParentType, ContextType>;
  is_active?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type CityResolvers<ContextType = any, ParentType extends ResolversParentTypes['City'] = ResolversParentTypes['City']> = {
  citycode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cityname?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  airline?: Resolver<Maybe<ResolversTypes['Airline']>, ParentType, ContextType>;
  country?: Resolver<Maybe<ResolversTypes['Country']>, ParentType, ContextType>;
  is_active?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type CountryResolvers<ContextType = any, ParentType extends ResolversParentTypes['Country'] = ResolversParentTypes['Country']> = {
  countrycode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  countryname?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  airline?: Resolver<Maybe<ResolversTypes['Airline']>, ParentType, ContextType>;
  is_active?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type CurrencyResolvers<ContextType = any, ParentType extends ResolversParentTypes['Currency'] = ResolversParentTypes['Currency']> = {
  currencycode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  currencyname?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  airline?: Resolver<Maybe<ResolversTypes['Airline']>, ParentType, ContextType>;
  country?: Resolver<Maybe<ResolversTypes['Country']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type FareTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['FareType'] = ResolversParentTypes['FareType']> = {
  cffcode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  farename?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  airline?: Resolver<Maybe<ResolversTypes['Airline']>, ParentType, ContextType>;
  country?: Resolver<Maybe<ResolversTypes['Country']>, ParentType, ContextType>;
  ranking?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  isactive?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type FrequentFlyerProgramsResolvers<ContextType = any, ParentType extends ResolversParentTypes['FrequentFlyerPrograms'] = ResolversParentTypes['FrequentFlyerPrograms']> = {
  companycode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  airline?: Resolver<Maybe<ResolversTypes['Airline']>, ParentType, ContextType>;
  is_active?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export interface JsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['JSON'], any> {
  name: 'JSON';
}

export interface ChildrenJsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['ChildrenJSON'], any> {
  name: 'ChildrenJSON';
}

export type RoleFeatureMappingV2ResponseResolvers<ContextType = any, ParentType extends ResolversParentTypes['RoleFeatureMappingV2Response'] = ResolversParentTypes['RoleFeatureMappingV2Response']> = {
  featureMapping?: Resolver<Maybe<Array<ResolversTypes['FeatureMappingV2']>>, ParentType, ContextType>;
  datalist?: Resolver<Maybe<ResolversTypes['Datalist']>, ParentType, ContextType>;
};

export type DefaultFeatureMappingV2ResponseResolvers<ContextType = any, ParentType extends ResolversParentTypes['DefaultFeatureMappingV2Response'] = ResolversParentTypes['DefaultFeatureMappingV2Response']> = {
  featureMapping?: Resolver<ResolversTypes['FeatureMappingV2'], ParentType, ContextType>;
  datalist?: Resolver<Maybe<ResolversTypes['Datalist']>, ParentType, ContextType>;
};

export type FeatureMappingV2Resolvers<ContextType = any, ParentType extends ResolversParentTypes['FeatureMappingV2'] = ResolversParentTypes['FeatureMappingV2']> = {
  role?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isDefaultRole?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  feature?: Resolver<Array<ResolversTypes['FeatureContainer']>, ParentType, ContextType>;
};

export type FeatureContainerResolvers<ContextType = any, ParentType extends ResolversParentTypes['FeatureContainer'] = ResolversParentTypes['FeatureContainer']> = {
  featureName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
   alias?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  path?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  permission?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  action?: Resolver<Maybe<ResolversTypes['Action']>, ParentType, ContextType>;
  children?: Resolver<Maybe<ResolversTypes['ChildrenJSON']>, ParentType, ContextType>;
  canMakeAction?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
};

export type ActionResolvers<ContextType = any, ParentType extends ResolversParentTypes['Action'] = ResolversParentTypes['Action']> = {
  id?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  action?: Resolver<ResolversTypes['ActionItem'], ParentType, ContextType>;
  description?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type ChildrenResolvers<ContextType = any, ParentType extends ResolversParentTypes['Children'] = ResolversParentTypes['Children']> = {
  id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  alias?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  type?: Resolver<Maybe<ResolversTypes['ChildrenType']>, ParentType, ContextType>;
  action?: Resolver<ResolversTypes['Action'], ParentType, ContextType>;
  path?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  childrenIds?: Resolver<Maybe<Array<ResolversTypes['String']>>, ParentType, ContextType>;
  canMakeAction?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
};

export type ChildrenTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['ChildrenType'] = ResolversParentTypes['ChildrenType']> = {
  id?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  typeName?: Resolver<ResolversTypes['ChildrenItem'], ParentType, ContextType>;
  description?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type FeatureMappingActionUpdateResolvers<ContextType = any, ParentType extends ResolversParentTypes['FeatureMappingActionUpdate'] = ResolversParentTypes['FeatureMappingActionUpdate']> = {
  role?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  actionEntry?: Resolver<Array<ResolversTypes['ActionUpdateEntry']>, ParentType, ContextType>;
};

export type ActionUpdateEntryResolvers<ContextType = any, ParentType extends ResolversParentTypes['ActionUpdateEntry'] = ResolversParentTypes['ActionUpdateEntry']> = {
  path?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  action?: Resolver<ResolversTypes['ActionItem'], ParentType, ContextType>;
};

export type ApplicableActionResolvers<ContextType = any, ParentType extends ResolversParentTypes['ApplicableAction'] = ResolversParentTypes['ApplicableAction']> = {
  type?: Resolver<ResolversTypes['ChildrenItem'], ParentType, ContextType>;
  action?: Resolver<ResolversTypes['ActionItem'], ParentType, ContextType>;
};

export type DatalistResolvers<ContextType = any, ParentType extends ResolversParentTypes['Datalist'] = ResolversParentTypes['Datalist']> = {
  applicableFieldActions?: Resolver<Array<Maybe<ResolversTypes['ApplicableAction']>>, ParentType, ContextType>;
  applicableComponentActions?: Resolver<Array<ResolversTypes['ApplicableAction']>, ParentType, ContextType>;
  applicableFeatureActions?: Resolver<Array<ResolversTypes['ApplicableAction']>, ParentType, ContextType>;
};

export type DeleteRoleResponseResolvers<ContextType = any, ParentType extends ResolversParentTypes['DeleteRoleResponse'] = ResolversParentTypes['DeleteRoleResponse']> = {
  role?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  details?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  success?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  message?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type PassengerTypesResolvers<ContextType = any, ParentType extends ResolversParentTypes['PassengerTypes'] = ResolversParentTypes['PassengerTypes']> = {
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  age_lower_bound?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  age_upper_bound?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  count?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  airline?: Resolver<Maybe<ResolversTypes['Airline']>, ParentType, ContextType>;
  created_at?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  created_by?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updated_at?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  is_seated?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  can_travel_alone?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  is_loyalty_required?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  is_active?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type PtcDiscountCodesResolvers<ContextType = any, ParentType extends ResolversParentTypes['PTCDiscountCodes'] = ResolversParentTypes['PTCDiscountCodes']> = {
  discountcode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  startdate?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  enddate?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isactive?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  airline?: Resolver<Maybe<ResolversTypes['Airline']>, ParentType, ContextType>;
  passengertypes?: Resolver<Maybe<ResolversTypes['PassengerTypes']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type WaiverReasonsResolvers<ContextType = any, ParentType extends ResolversParentTypes['WaiverReasons'] = ResolversParentTypes['WaiverReasons']> = {
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  reason?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  airline?: Resolver<Maybe<ResolversTypes['Airline']>, ParentType, ContextType>;
  is_active?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type CabinTypesResolvers<ContextType = any, ParentType extends ResolversParentTypes['CabinTypes'] = ResolversParentTypes['CabinTypes']> = {
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  airline?: Resolver<Maybe<ResolversTypes['Airline']>, ParentType, ContextType>;
  ranking?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type TripTypesResolvers<ContextType = any, ParentType extends ResolversParentTypes['TripTypes'] = ResolversParentTypes['TripTypes']> = {
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  airline?: Resolver<Maybe<ResolversTypes['Airline']>, ParentType, ContextType>;
  is_active?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type ShoppingTypesResolvers<ContextType = any, ParentType extends ResolversParentTypes['ShoppingTypes'] = ResolversParentTypes['ShoppingTypes']> = {
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  airline?: Resolver<Maybe<ResolversTypes['Airline']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type LanguagesResolvers<ContextType = any, ParentType extends ResolversParentTypes['Languages'] = ResolversParentTypes['Languages']> = {
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  airline?: Resolver<Maybe<ResolversTypes['Airline']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export interface DateScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['Date'], any> {
  name: 'Date';
}

export type NotificationResolvers<ContextType = any, ParentType extends ResolversParentTypes['Notification'] = ResolversParentTypes['Notification']> = {
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  message?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  startdate?: Resolver<Maybe<ResolversTypes['Date']>, ParentType, ContextType>;
  enddate?: Resolver<Maybe<ResolversTypes['Date']>, ParentType, ContextType>;
  isactive?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
};

export type NotificationQueryResponseResolvers<ContextType = any, ParentType extends ResolversParentTypes['NotificationQueryResponse'] = ResolversParentTypes['NotificationQueryResponse']> = {
  warnings?: Resolver<Maybe<Array<Maybe<ResolversTypes['Warnings']>>>, ParentType, ContextType>;
  data?: Resolver<Maybe<Array<Maybe<ResolversTypes['Notification']>>>, ParentType, ContextType>;
};

export type NotificationMutationResponseResolvers<ContextType = any, ParentType extends ResolversParentTypes['NotificationMutationResponse'] = ResolversParentTypes['NotificationMutationResponse']> = {
  warnings?: Resolver<Maybe<Array<Maybe<ResolversTypes['Warnings']>>>, ParentType, ContextType>;
  data?: Resolver<Maybe<ResolversTypes['Notification']>, ParentType, ContextType>;
};

export type NotificationDeleteResponseResolvers<ContextType = any, ParentType extends ResolversParentTypes['NotificationDeleteResponse'] = ResolversParentTypes['NotificationDeleteResponse']> = {
  warnings?: Resolver<Maybe<Array<Maybe<ResolversTypes['Warnings']>>>, ParentType, ContextType>;
  data?: Resolver<Maybe<ResolversTypes['Status']>, ParentType, ContextType>;
};

export type ActiveAppearanceResponseResolvers<ContextType = any, ParentType extends ResolversParentTypes['ActiveAppearanceResponse'] = ResolversParentTypes['ActiveAppearanceResponse']> = {
  data?: Resolver<Maybe<ResolversTypes['ActiveAppearance']>, ParentType, ContextType>;
  warnings?: Resolver<Maybe<Array<Maybe<ResolversTypes['Warnings']>>>, ParentType, ContextType>;
};

export type AppearanceResolvers<ContextType = any, ParentType extends ResolversParentTypes['Appearance'] = ResolversParentTypes['Appearance']> = {
  id?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  themeName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  configuration?: Resolver<ResolversTypes['JSON'], ParentType, ContextType>;
  isActive?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  created_at?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  created_by?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updated_at?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  airline?: Resolver<ResolversTypes['Airline'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type ActiveAppearanceResolvers<ContextType = any, ParentType extends ResolversParentTypes['ActiveAppearance'] = ResolversParentTypes['ActiveAppearance']> = {
  airline?: Resolver<ResolversTypes['Airline'], ParentType, ContextType>;
  themeName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  configuration?: Resolver<ResolversTypes['JSON'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type PromocodeResolvers<ContextType = any, ParentType extends ResolversParentTypes['Promocode'] = ResolversParentTypes['Promocode']> = {
  id?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  code?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  airline?: Resolver<ResolversTypes['Airline'], ParentType, ContextType>;
  passengertypes?: Resolver<Maybe<ResolversTypes['PassengerTypes']>, ParentType, ContextType>;
  startdate?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  enddate?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isactive?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  created_at?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  created_by?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updated_at?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type FareFamilyResolvers<ContextType = any, ParentType extends ResolversParentTypes['FareFamily'] = ResolversParentTypes['FareFamily']> = {
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  airline?: Resolver<Maybe<ResolversTypes['Airline']>, ParentType, ContextType>;
  cabintypes?: Resolver<Maybe<ResolversTypes['CabinTypes']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type SkuTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['SkuType'] = ResolversParentTypes['SkuType']> = {
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  capping?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
};

export type Sku_CategoryResolvers<ContextType = any, ParentType extends ResolversParentTypes['Sku_category'] = ResolversParentTypes['Sku_category']> = {
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  sku_type?: Resolver<Maybe<ResolversTypes['SkuType']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ranking?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
};

export type AirlineCodeResolvers<ContextType = any, ParentType extends ResolversParentTypes['AirlineCode'] = ResolversParentTypes['AirlineCode']> = {
  airlinecode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type PassengerTypeResolvers<ContextType = any, ParentType extends ResolversParentTypes['PassengerType'] = ResolversParentTypes['PassengerType']> = {
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  airlineid?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  age_lower_bound?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  age_upper_bound?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  count?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  created_at?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  created_by?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updated_at?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  is_seated?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  can_travel_alone?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  is_loyalty_required?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  is_active?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  airline?: Resolver<Maybe<ResolversTypes['AirlineCode']>, ParentType, ContextType>;
};

export type ApplicablePtcResolvers<ContextType = any, ParentType extends ResolversParentTypes['ApplicablePtc'] = ResolversParentTypes['ApplicablePtc']> = {
  passengertypes?: Resolver<Maybe<ResolversTypes['PassengerType']>, ParentType, ContextType>;
};

export type GetSkuResponseResolvers<ContextType = any, ParentType extends ResolversParentTypes['GetSkuResponse'] = ResolversParentTypes['GetSkuResponse']> = {
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  sku_category_id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  is_quick_action?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  is_enabled?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ranking?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  capping?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  level?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  created_at?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  created_by?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updated_at?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  sku_category?: Resolver<Maybe<ResolversTypes['Sku_category']>, ParentType, ContextType>;
  applicable_ptc?: Resolver<Maybe<Array<Maybe<ResolversTypes['ApplicablePtc']>>>, ParentType, ContextType>;
};

export type SkuDeleteResponseResolvers<ContextType = any, ParentType extends ResolversParentTypes['SkuDeleteResponse'] = ResolversParentTypes['SkuDeleteResponse']> = {
  message?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type SkucategoryResponseResolvers<ContextType = any, ParentType extends ResolversParentTypes['SkucategoryResponse'] = ResolversParentTypes['SkucategoryResponse']> = {
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  sku_type_id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ranking?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
};

export type SkuResponseResolvers<ContextType = any, ParentType extends ResolversParentTypes['SkuResponse'] = ResolversParentTypes['SkuResponse']> = {
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  sku_category_id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  description?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  is_quick_action?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  is_enabled?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ranking?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  capping?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  level?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  applicable_ptc?: Resolver<Maybe<Array<Maybe<ResolversTypes['ApplicablePtc']>>>, ParentType, ContextType>;
};

export type SkuTypeResponseResolvers<ContextType = any, ParentType extends ResolversParentTypes['SkuTypeResponse'] = ResolversParentTypes['SkuTypeResponse']> = {
  id?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  capping?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
};

export type ServicesDropDownResolvers<ContextType = any, ParentType extends ResolversParentTypes['ServicesDropDown'] = ResolversParentTypes['ServicesDropDown']> = {
  skuTypes?: Resolver<Array<ResolversTypes['SkuTypeDropdown']>, ParentType, ContextType>;
  skuCategories?: Resolver<Array<ResolversTypes['SkuCategoryDropdown']>, ParentType, ContextType>;
};

export type SkuTypeDropdownResolvers<ContextType = any, ParentType extends ResolversParentTypes['SkuTypeDropdown'] = ResolversParentTypes['SkuTypeDropdown']> = {
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  capping?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
};

export type SkuCategoryDropdownResolvers<ContextType = any, ParentType extends ResolversParentTypes['SkuCategoryDropdown'] = ResolversParentTypes['SkuCategoryDropdown']> = {
  skuTypeName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  ranking?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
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
  Query?: QueryResolvers<ContextType>;
  Airline?: AirlineResolvers<ContextType>;
  Warnings?: WarningsResolvers<ContextType>;
  Status?: StatusResolvers<ContextType>;
  ResponseData?: ResponseDataResolvers<ContextType>;
  Response?: ResponseResolvers<ContextType>;
  DeleteResponse?: DeleteResponseResolvers<ContextType>;
  Airport?: AirportResolvers<ContextType>;
  City?: CityResolvers<ContextType>;
  Country?: CountryResolvers<ContextType>;
  Currency?: CurrencyResolvers<ContextType>;
  FareType?: FareTypeResolvers<ContextType>;
  FrequentFlyerPrograms?: FrequentFlyerProgramsResolvers<ContextType>;
  JSON?: GraphQLScalarType;
  ChildrenJSON?: GraphQLScalarType;
  RoleFeatureMappingV2Response?: RoleFeatureMappingV2ResponseResolvers<ContextType>;
  DefaultFeatureMappingV2Response?: DefaultFeatureMappingV2ResponseResolvers<ContextType>;
  FeatureMappingV2?: FeatureMappingV2Resolvers<ContextType>;
  FeatureContainer?: FeatureContainerResolvers<ContextType>;
  Action?: ActionResolvers<ContextType>;
  Children?: ChildrenResolvers<ContextType>;
  ChildrenType?: ChildrenTypeResolvers<ContextType>;
  FeatureMappingActionUpdate?: FeatureMappingActionUpdateResolvers<ContextType>;
  ActionUpdateEntry?: ActionUpdateEntryResolvers<ContextType>;
  ApplicableAction?: ApplicableActionResolvers<ContextType>;
  Datalist?: DatalistResolvers<ContextType>;
  DeleteRoleResponse?: DeleteRoleResponseResolvers<ContextType>;
  PassengerTypes?: PassengerTypesResolvers<ContextType>;
  PTCDiscountCodes?: PtcDiscountCodesResolvers<ContextType>;
  WaiverReasons?: WaiverReasonsResolvers<ContextType>;
  CabinTypes?: CabinTypesResolvers<ContextType>;
  TripTypes?: TripTypesResolvers<ContextType>;
  ShoppingTypes?: ShoppingTypesResolvers<ContextType>;
  Languages?: LanguagesResolvers<ContextType>;
  Date?: GraphQLScalarType;
  Notification?: NotificationResolvers<ContextType>;
  NotificationQueryResponse?: NotificationQueryResponseResolvers<ContextType>;
  NotificationMutationResponse?: NotificationMutationResponseResolvers<ContextType>;
  NotificationDeleteResponse?: NotificationDeleteResponseResolvers<ContextType>;
  ActiveAppearanceResponse?: ActiveAppearanceResponseResolvers<ContextType>;
  Appearance?: AppearanceResolvers<ContextType>;
  ActiveAppearance?: ActiveAppearanceResolvers<ContextType>;
  Promocode?: PromocodeResolvers<ContextType>;
  FareFamily?: FareFamilyResolvers<ContextType>;
  SkuType?: SkuTypeResolvers<ContextType>;
  Sku_category?: Sku_CategoryResolvers<ContextType>;
  AirlineCode?: AirlineCodeResolvers<ContextType>;
  PassengerType?: PassengerTypeResolvers<ContextType>;
  ApplicablePtc?: ApplicablePtcResolvers<ContextType>;
  GetSkuResponse?: GetSkuResponseResolvers<ContextType>;
  SkuDeleteResponse?: SkuDeleteResponseResolvers<ContextType>;
  SkucategoryResponse?: SkucategoryResponseResolvers<ContextType>;
  SkuResponse?: SkuResponseResolvers<ContextType>;
  SkuTypeResponse?: SkuTypeResponseResolvers<ContextType>;
  ServicesDropDown?: ServicesDropDownResolvers<ContextType>;
  SkuTypeDropdown?: SkuTypeDropdownResolvers<ContextType>;
  SkuCategoryDropdown?: SkuCategoryDropdownResolvers<ContextType>;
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

// FeatureMapping DTO alias – re-exported so all existing imports keep compiling
export type { FeatureMappingDto as FeatureMapping } from './FeatureMapping/featureMappingDto';
