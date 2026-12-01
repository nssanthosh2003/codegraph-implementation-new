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
  AircraftDataJson: { input: Record<string, AircraftData>; output: Record<string, AircraftData>; }
  AirlineDataJson: { input: Record<string, AirlineData>; output: Record<string, AirlineData>; }
  BookingStatusJson: { input: any; output: any; }
  CountryDataJson: { input: Record<string, CountryData>; output: Record<string, CountryData>; }
  CurrencyDataJson: { input: Record<string, CurrencyData>; output: Record<string, CurrencyData>; }
  FlightDataJson: { input: Record<string, FlightData>; output: Record<string, FlightData>; }
  JSON: { input: Record<string, any>; output: Record<string, any>; }
  LocationDataJson: { input: Record<string, LocationData>; output: Record<string, LocationData>; }
  MealDataJson: { input: any; output: any; }
  ServiceJSON: { input: any; output: any; }
  TaxDataJson: { input: Record<string, TaxData>; output: Record<string, TaxData>; }
};

export type AddressContactInput = {
  addresseeName: Scalars['String']['input'];
  category: ContactCategoryInput;
  cityName?: InputMaybe<Scalars['String']['input']>;
  countryCode: Scalars['String']['input'];
  id?: InputMaybe<Scalars['String']['input']>;
  isDefault: Scalars['Boolean']['input'];
  lines: Array<Scalars['String']['input']>;
  postalBox?: InputMaybe<Scalars['String']['input']>;
  purposes: Array<AddressContactPurpose>;
  stateCode?: InputMaybe<Scalars['String']['input']>;
  tid?: InputMaybe<Scalars['String']['input']>;
  zipCode: Scalars['String']['input'];
};

export enum AddressContactPurpose {
  Billing = 'billing',
  Mailing = 'mailing'
}

export type Air = {
  __typename?: 'Air';
  connections?: Maybe<Array<Maybe<Connections>>>;
  price?: Maybe<Price>;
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
  SKU?: InputMaybe<OfferSku>;
  services?: InputMaybe<Scalars['ServiceJSON']['input']>;
};

export type BaggageCharacteristics = {
  description: Scalars['String']['input'];
  policyDetails: Array<PolicyDetails>;
};

export type Base = {
  __typename?: 'Base';
  currencyCode?: Maybe<Scalars['String']['output']>;
  value?: Maybe<Scalars['Float']['output']>;
};

export type Beverage = {
  beverageType?: InputMaybe<Scalars['String']['input']>;
  isChargeable?: InputMaybe<Scalars['Boolean']['input']>;
};

export type BookingStatusData = {
  __typename?: 'BookingStatusData';
  name?: Maybe<Scalars['String']['output']>;
};

export type CheckoutResponse = {
  __typename?: 'CheckoutResponse';
  air: Air;
  airlinecode?: Maybe<Scalars['String']['output']>;
  airofferid: Scalars['String']['output'];
  cartId: Scalars['String']['output'];
  checkoutId: Scalars['String']['output'];
  passengers?: Maybe<Array<Maybe<Passengers>>>;
};

export type Connections = {
  __typename?: 'Connections';
  destinationLocationCode?: Maybe<Scalars['String']['output']>;
  duration?: Maybe<Scalars['Int']['output']>;
  flights?: Maybe<Array<Maybe<Flights>>>;
  originLocationCode?: Maybe<Scalars['String']['output']>;
};

export type Contact = {
  __typename?: 'Contact';
  contactId: Scalars['String']['output'];
  oldContactId: Scalars['String']['output'];
};

export enum ContactCategoryInput {
  Agency = 'agency',
  Business = 'business',
  Other = 'other',
  Personal = 'personal'
}

export type ContactDetailsInput = {
  address?: InputMaybe<Array<AddressContactInput>>;
  email?: InputMaybe<Array<EmailContactInput>>;
  fax?: InputMaybe<Array<PhoneContactInput>>;
  landline?: InputMaybe<Array<PhoneContactInput>>;
  mobile?: InputMaybe<Array<PhoneContactInput>>;
};

export type CountryData = {
  __typename?: 'CountryData';
  code?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
};

export type CreateCart = {
  agentId?: InputMaybe<Scalars['String']['input']>;
  airlineId: Scalars['String']['input'];
  flightSKU?: InputMaybe<Array<AvailableService>>;
  inBoundDateTime?: InputMaybe<Scalars['String']['input']>;
  outBoundDateTime?: InputMaybe<Scalars['String']['input']>;
  passengers?: InputMaybe<Array<PassengerInput>>;
  skuIds: Array<Scalars['String']['input']>;
};

export type CreateCartResponse = {
  __typename?: 'CreateCartResponse';
  dataList?: Maybe<DataList>;
  response?: Maybe<CheckoutResponse>;
  warnings?: Maybe<Array<Maybe<Error>>>;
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
  bookingStatus?: Maybe<Scalars['BookingStatusJson']['output']>;
  country?: Maybe<Scalars['CountryDataJson']['output']>;
  currency?: Maybe<Scalars['CurrencyDataJson']['output']>;
  flights?: Maybe<Scalars['FlightDataJson']['output']>;
  location?: Maybe<Scalars['LocationDataJson']['output']>;
  meal?: Maybe<Scalars['MealDataJson']['output']>;
  tax?: Maybe<Scalars['TaxDataJson']['output']>;
};

export enum DocumentType {
  ApprovedIdentityDocument = 'approvedIdentityDocument',
  BorderCrossingCard = 'borderCrossingCard',
  CrewMemberCertificate = 'crewMemberCertificate',
  IdentityCard = 'identityCard',
  KnownTravellerNumber = 'knownTravellerNumber',
  MilitaryIdentityCard = 'militaryIdentityCard',
  NaturalisationCardUs = 'naturalisationCardUS',
  NexusCard = 'nexusCard',
  Passport = 'passport',
  PassportCard = 'passportCard',
  PermanentResidentCard = 'permanentResidentCard',
  ReEntryPermit = 'reEntryPermit',
  RedressNumber = 'redressNumber',
  ResidentAlienCard = 'residentAlienCard',
  Visa = 'visa'
}

export type EmailContactInput = {
  category?: InputMaybe<ContactCategoryInput>;
  emailAddress: Scalars['String']['input'];
  id?: InputMaybe<Scalars['String']['input']>;
  isDefault: Scalars['Boolean']['input'];
  purposes: Array<EmailContactPurpose>;
  tid?: InputMaybe<Scalars['String']['input']>;
};

export enum EmailContactPurpose {
  UscdcTracingContactEmail = 'USCDCTracingContactEmail',
  Information = 'information',
  Notification = 'notification',
  Standard = 'standard'
}

export type EmergencyContactDetailsInput = {
  areaCode: Scalars['String']['input'];
  category: ContactCategoryInput;
  countryCode: Scalars['String']['input'];
  countryPhoneExtension: Scalars['String']['input'];
  deviceType: EmergencyContactDeviceType;
  isDefault: Scalars['Boolean']['input'];
  number: Scalars['String']['input'];
};

export enum EmergencyContactDeviceType {
  Fax = 'fax',
  Landline = 'landline',
  Mobile = 'mobile'
}

export type Entertainment = {
  entertainmentType?: InputMaybe<Scalars['String']['input']>;
  isChargeable?: InputMaybe<Scalars['Boolean']['input']>;
};

export type Error = {
  __typename?: 'Error';
  code: Scalars['String']['output'];
  message: Scalars['String']['output'];
  severity: Scalars['String']['output'];
};

export type Fees = {
  __typename?: 'Fees';
  currencyCode?: Maybe<Scalars['String']['output']>;
  nature?: Maybe<Scalars['String']['output']>;
  value?: Maybe<Scalars['Float']['output']>;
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
};

export type FlightLocation = {
  __typename?: 'FlightLocation';
  dateTime?: Maybe<Scalars['String']['output']>;
  locationCode?: Maybe<Scalars['String']['output']>;
  terminal?: Maybe<Scalars['String']['output']>;
};

export type Flights = {
  __typename?: 'Flights';
  bookingClass?: Maybe<Scalars['String']['output']>;
  cabin?: Maybe<Scalars['String']['output']>;
  connectionTime?: Maybe<Scalars['Int']['output']>;
  fareFamilyCode?: Maybe<Scalars['String']['output']>;
  id?: Maybe<Scalars['String']['output']>;
  statusCode?: Maybe<Scalars['String']['output']>;
};

export type Food = {
  foodType?: InputMaybe<Scalars['String']['input']>;
  isChargeable?: InputMaybe<Scalars['Boolean']['input']>;
};

export type FrequentFlyer = {
  __typename?: 'FrequentFlyer';
  frequentFlyerId?: Maybe<Scalars['String']['output']>;
  oldFrequentFlyerId?: Maybe<Scalars['String']['output']>;
  tid?: Maybe<Scalars['String']['output']>;
};

export type FrequentFlyerInput = {
  cardNumber: Scalars['String']['input'];
  companyCode: Scalars['String']['input'];
  id?: InputMaybe<Scalars['String']['input']>;
  tid?: InputMaybe<Scalars['String']['input']>;
};

export enum Gender {
  Female = 'female',
  Male = 'male',
  Unknown = 'unknown',
  Unspecified = 'unspecified'
}

export type IdentityDetailsInput = {
  dateOfBirth?: InputMaybe<Scalars['String']['input']>;
  firstName: Scalars['String']['input'];
  gender: Gender;
  lastName: Scalars['String']['input'];
  nameType: NameType;
  title?: InputMaybe<Scalars['String']['input']>;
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

export type Mutation = {
  __typename?: 'Mutation';
  createCart: CreateCartResponse;
};


export type MutationCreateCartArgs = {
  requestBody: CreateCart;
};

export enum NameType {
  Native = 'native',
  Romanized = 'romanized',
  Universal = 'universal'
}

export type OfferSku = {
  SKUCode: Scalars['String']['input'];
  SKUId: Scalars['String']['input'];
  SKUName: Scalars['String']['input'];
  cabinClass: Scalars['String']['input'];
  prices: SkuPrices;
  restrictions: Array<InputMaybe<Scalars['String']['input']>>;
  seatsLeft: Scalars['Int']['input'];
  services: Array<SkuService>;
};

export type PassengerInput = {
  associatedPassengerId?: InputMaybe<Scalars['String']['input']>;
  contactDetails?: InputMaybe<ContactDetailsInput>;
  copyContactsToPassengers?: InputMaybe<Array<Scalars['String']['input']>>;
  emergencyContactDetails?: InputMaybe<EmergencyContactDetailsInput>;
  frequentFlyer?: InputMaybe<Array<FrequentFlyerInput>>;
  id: Scalars['ID']['input'];
  identityDetails: IdentityDetailsInput;
  passengerTypeCode: Scalars['String']['input'];
  regulatoryDetails?: InputMaybe<Array<RegulatoryDetailsInput>>;
  tid?: InputMaybe<Scalars['ID']['input']>;
};

export type Passengers = {
  __typename?: 'Passengers';
  contacts?: Maybe<Array<Contact>>;
  copyContactsToPassengers?: Maybe<Array<Scalars['String']['output']>>;
  frequentFlyer?: Maybe<Array<FrequentFlyer>>;
  oldPassengerId?: Maybe<Scalars['String']['output']>;
  passengerId: Scalars['String']['output'];
  passengerTypeCode: Scalars['String']['output'];
};

export type PhoneContactInput = {
  addresseeName?: InputMaybe<Scalars['String']['input']>;
  category?: InputMaybe<ContactCategoryInput>;
  countryCode?: InputMaybe<Scalars['String']['input']>;
  countrycode?: InputMaybe<Scalars['String']['input']>;
  id?: InputMaybe<Scalars['String']['input']>;
  isDefault: Scalars['Boolean']['input'];
  number: Scalars['String']['input'];
  purposes?: InputMaybe<Array<PhoneContactPurpose>>;
  tid?: InputMaybe<Scalars['String']['input']>;
};

export enum PhoneContactPurpose {
  Emergency = 'emergency',
  Information = 'information',
  Notification = 'notification',
  Standard = 'standard'
}

export type PolicyDetails = {
  qualifier: Scalars['String']['input'];
  type: Scalars['String']['input'];
  unit: Scalars['String']['input'];
  value: Scalars['String']['input'];
};

export type Power = {
  isChargeable?: InputMaybe<Scalars['Boolean']['input']>;
  powerType?: InputMaybe<Scalars['String']['input']>;
};

export type Price = {
  __typename?: 'Price';
  totalPrices?: Maybe<Array<Maybe<Prices>>>;
  unitPrices?: Maybe<Array<Maybe<UnitPrices>>>;
};

export type Prices = {
  __typename?: 'Prices';
  base?: Maybe<Scalars['Float']['output']>;
  fees?: Maybe<Array<Maybe<Fees>>>;
  taxes?: Maybe<Array<Maybe<Taxes>>>;
  total?: Maybe<Scalars['Float']['output']>;
  totalFees?: Maybe<Scalars['Float']['output']>;
  totalTaxes?: Maybe<Scalars['Float']['output']>;
};

export enum RegulatoryApisType {
  ApisDetailAddress = 'ApisDetailAddress',
  ApisDetailFromReference = 'ApisDetailFromReference',
  ApisDetailRegulatoryDocument = 'ApisDetailRegulatoryDocument'
}

export type RegulatoryDetailsInput = {
  airlineCode?: InputMaybe<Scalars['String']['input']>;
  flightIds?: InputMaybe<Array<Scalars['String']['input']>>;
  id?: InputMaybe<Scalars['String']['input']>;
  regulatoryApisType: RegulatoryApisType;
  regulatoryDocument: RegulatoryDocumentInput;
  tid?: InputMaybe<Scalars['String']['input']>;
};

export type RegulatoryDocumentInput = {
  applicableCountryCodes?: InputMaybe<Array<Scalars['String']['input']>>;
  birthDate: Scalars['String']['input'];
  birthPlace?: InputMaybe<Scalars['String']['input']>;
  documentType: DocumentType;
  effectiveDate?: InputMaybe<Scalars['String']['input']>;
  expiryDate: Scalars['String']['input'];
  gender: Gender;
  isPreferred?: InputMaybe<Scalars['Boolean']['input']>;
  issuanceCountryCode: Scalars['String']['input'];
  issuanceDate: Scalars['String']['input'];
  issuanceLocation?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<RegulatoryNameInput>;
  nationalityCode: Scalars['String']['input'];
  number: Scalars['String']['input'];
  remarks?: InputMaybe<Scalars['String']['input']>;
};

export type RegulatoryNameInput = {
  firstName: Scalars['String']['input'];
  lastName: Scalars['String']['input'];
  middleName?: InputMaybe<Scalars['String']['input']>;
  nameType?: InputMaybe<Scalars['String']['input']>;
  title: Scalars['String']['input'];
};

export type SkuPriceDetail = {
  baseAmount: Scalars['Float']['input'];
  curCode: Scalars['String']['input'];
  taxSummary: Array<TaxSummary>;
  totalAmount: Scalars['Float']['input'];
  totalTaxAmount: Scalars['Float']['input'];
};

export type SkuPrices = {
  totalPrices: Array<SkuTotalPrice>;
  unitPrices: Array<SkuUnitPrice>;
};

export type SkuService = {
  flightId: Scalars['String']['input'];
  services: Array<Scalars['String']['input']>;
};

export type SkuTotalPrice = {
  baseAmount: Scalars['Float']['input'];
  curCode: Scalars['String']['input'];
  taxSummary: Array<TaxSummary>;
  totalAmount: Scalars['Float']['input'];
  totalTaxAmount: Scalars['Float']['input'];
};

export type SkuUnitPrice = {
  paxID: Array<InputMaybe<Scalars['String']['input']>>;
  prices: SkuPriceDetail;
};

export type Seat = {
  legSpace?: InputMaybe<Scalars['Int']['input']>;
  legSpaceDecimalPlace?: InputMaybe<Scalars['Int']['input']>;
  rowLayout?: InputMaybe<Scalars['String']['input']>;
  spaceUnit?: InputMaybe<Scalars['String']['input']>;
  tilt?: InputMaybe<Scalars['String']['input']>;
};

export type Service = {
  beverage?: InputMaybe<Beverage>;
  entertainments?: InputMaybe<Array<InputMaybe<Entertainment>>>;
  food?: InputMaybe<Food>;
  isAmentity: Scalars['Boolean']['input'];
  power?: InputMaybe<Power>;
  seat?: InputMaybe<Seat>;
  serviceCode: Scalars['String']['input'];
  serviceDescription: Array<ServiceDescription>;
  serviceType: Scalars['String']['input'];
  wifi?: InputMaybe<Wifi>;
};

export type ServiceDescription = {
  baggageCharacteristics: Array<BaggageCharacteristics>;
  quantity: Scalars['Int']['input'];
  type: Scalars['String']['input'];
};

export type TaxData = {
  __typename?: 'TaxData';
  code?: Maybe<Scalars['String']['output']>;
  name?: Maybe<Scalars['String']['output']>;
};

export type TaxSummary = {
  amount: Scalars['Float']['input'];
  taxCode: Scalars['String']['input'];
  taxName: Scalars['String']['input'];
};

export type Taxes = {
  __typename?: 'Taxes';
  code?: Maybe<Scalars['String']['output']>;
  currencyCode?: Maybe<Scalars['String']['output']>;
  value?: Maybe<Scalars['Float']['output']>;
};

export type Total = {
  __typename?: 'Total';
  currencyCode?: Maybe<Scalars['String']['output']>;
  value?: Maybe<Scalars['Float']['output']>;
};

export type TotalFees = {
  __typename?: 'TotalFees';
  currencyCode?: Maybe<Scalars['String']['output']>;
  value?: Maybe<Scalars['Float']['output']>;
};

export type TotalRefundableTaxes = {
  __typename?: 'TotalRefundableTaxes';
  currencyCode?: Maybe<Scalars['String']['output']>;
  value?: Maybe<Scalars['Float']['output']>;
};

export type TotalTaxes = {
  __typename?: 'TotalTaxes';
  currencyCode?: Maybe<Scalars['String']['output']>;
  value?: Maybe<Scalars['Float']['output']>;
};

export type UnitPrices = {
  __typename?: 'UnitPrices';
  prices?: Maybe<Array<Maybe<Prices>>>;
  travelerIds?: Maybe<Array<Maybe<Scalars['String']['output']>>>;
};

export type Wifi = {
  isChargeable?: InputMaybe<Scalars['Boolean']['input']>;
  wifiCoverage?: InputMaybe<Scalars['String']['input']>;
};

export type WithIndex<TObject> = TObject & Record<string, any>;
export type ResolversObject<TObject> = WithIndex<TObject>;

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
export type ResolversTypes = ResolversObject<{
  AddressContactInput: AddressContactInput;
  AddressContactPurpose: AddressContactPurpose;
  Air: ResolverTypeWrapper<Air>;
  AircraftData: ResolverTypeWrapper<AircraftData>;
  AircraftDataJson: ResolverTypeWrapper<Scalars['AircraftDataJson']['output']>;
  AirlineData: ResolverTypeWrapper<AirlineData>;
  AirlineDataJson: ResolverTypeWrapper<Scalars['AirlineDataJson']['output']>;
  AvailableService: AvailableService;
  BaggageCharacteristics: BaggageCharacteristics;
  Base: ResolverTypeWrapper<Base>;
  Beverage: Beverage;
  BookingStatusData: ResolverTypeWrapper<BookingStatusData>;
  BookingStatusJson: ResolverTypeWrapper<Scalars['BookingStatusJson']['output']>;
  Boolean: ResolverTypeWrapper<Scalars['Boolean']['output']>;
  CheckoutResponse: ResolverTypeWrapper<CheckoutResponse>;
  Connections: ResolverTypeWrapper<Connections>;
  Contact: ResolverTypeWrapper<Contact>;
  ContactCategoryInput: ContactCategoryInput;
  ContactDetailsInput: ContactDetailsInput;
  CountryData: ResolverTypeWrapper<CountryData>;
  CountryDataJson: ResolverTypeWrapper<Scalars['CountryDataJson']['output']>;
  CreateCart: CreateCart;
  CreateCartResponse: ResolverTypeWrapper<CreateCartResponse>;
  CurrencyData: ResolverTypeWrapper<CurrencyData>;
  CurrencyDataJson: ResolverTypeWrapper<Scalars['CurrencyDataJson']['output']>;
  DataList: ResolverTypeWrapper<DataList>;
  DocumentType: DocumentType;
  EmailContactInput: EmailContactInput;
  EmailContactPurpose: EmailContactPurpose;
  EmergencyContactDetailsInput: EmergencyContactDetailsInput;
  EmergencyContactDeviceType: EmergencyContactDeviceType;
  Entertainment: Entertainment;
  Error: ResolverTypeWrapper<Error>;
  Fees: ResolverTypeWrapper<Fees>;
  FlightData: ResolverTypeWrapper<FlightData>;
  FlightDataJson: ResolverTypeWrapper<Scalars['FlightDataJson']['output']>;
  FlightLocation: ResolverTypeWrapper<FlightLocation>;
  Flights: ResolverTypeWrapper<Flights>;
  Float: ResolverTypeWrapper<Scalars['Float']['output']>;
  Food: Food;
  FrequentFlyer: ResolverTypeWrapper<FrequentFlyer>;
  FrequentFlyerInput: FrequentFlyerInput;
  Gender: Gender;
  ID: ResolverTypeWrapper<Scalars['ID']['output']>;
  IdentityDetailsInput: IdentityDetailsInput;
  Int: ResolverTypeWrapper<Scalars['Int']['output']>;
  JSON: ResolverTypeWrapper<Scalars['JSON']['output']>;
  LocationData: ResolverTypeWrapper<LocationData>;
  LocationDataJson: ResolverTypeWrapper<Scalars['LocationDataJson']['output']>;
  MealData: ResolverTypeWrapper<MealData>;
  MealDataJson: ResolverTypeWrapper<Scalars['MealDataJson']['output']>;
  Mutation: ResolverTypeWrapper<{}>;
  NameType: NameType;
  OfferSKU: OfferSku;
  PassengerInput: PassengerInput;
  Passengers: ResolverTypeWrapper<Passengers>;
  PhoneContactInput: PhoneContactInput;
  PhoneContactPurpose: PhoneContactPurpose;
  PolicyDetails: PolicyDetails;
  Power: Power;
  Price: ResolverTypeWrapper<Price>;
  Prices: ResolverTypeWrapper<Prices>;
  RegulatoryApisType: RegulatoryApisType;
  RegulatoryDetailsInput: RegulatoryDetailsInput;
  RegulatoryDocumentInput: RegulatoryDocumentInput;
  RegulatoryNameInput: RegulatoryNameInput;
  SKUPriceDetail: SkuPriceDetail;
  SKUPrices: SkuPrices;
  SKUService: SkuService;
  SKUTotalPrice: SkuTotalPrice;
  SKUUnitPrice: SkuUnitPrice;
  Seat: Seat;
  Service: Service;
  ServiceDescription: ServiceDescription;
  ServiceJSON: ResolverTypeWrapper<Scalars['ServiceJSON']['output']>;
  String: ResolverTypeWrapper<Scalars['String']['output']>;
  TaxData: ResolverTypeWrapper<TaxData>;
  TaxDataJson: ResolverTypeWrapper<Scalars['TaxDataJson']['output']>;
  TaxSummary: TaxSummary;
  Taxes: ResolverTypeWrapper<Taxes>;
  Total: ResolverTypeWrapper<Total>;
  TotalFees: ResolverTypeWrapper<TotalFees>;
  TotalRefundableTaxes: ResolverTypeWrapper<TotalRefundableTaxes>;
  TotalTaxes: ResolverTypeWrapper<TotalTaxes>;
  UnitPrices: ResolverTypeWrapper<UnitPrices>;
  Wifi: Wifi;
}>;

/** Mapping between all available schema types and the resolvers parents */
export type ResolversParentTypes = ResolversObject<{
  AddressContactInput: AddressContactInput;
  Air: Air;
  AircraftData: AircraftData;
  AircraftDataJson: Scalars['AircraftDataJson']['output'];
  AirlineData: AirlineData;
  AirlineDataJson: Scalars['AirlineDataJson']['output'];
  AvailableService: AvailableService;
  BaggageCharacteristics: BaggageCharacteristics;
  Base: Base;
  Beverage: Beverage;
  BookingStatusData: BookingStatusData;
  BookingStatusJson: Scalars['BookingStatusJson']['output'];
  Boolean: Scalars['Boolean']['output'];
  CheckoutResponse: CheckoutResponse;
  Connections: Connections;
  Contact: Contact;
  ContactDetailsInput: ContactDetailsInput;
  CountryData: CountryData;
  CountryDataJson: Scalars['CountryDataJson']['output'];
  CreateCart: CreateCart;
  CreateCartResponse: CreateCartResponse;
  CurrencyData: CurrencyData;
  CurrencyDataJson: Scalars['CurrencyDataJson']['output'];
  DataList: DataList;
  EmailContactInput: EmailContactInput;
  EmergencyContactDetailsInput: EmergencyContactDetailsInput;
  Entertainment: Entertainment;
  Error: Error;
  Fees: Fees;
  FlightData: FlightData;
  FlightDataJson: Scalars['FlightDataJson']['output'];
  FlightLocation: FlightLocation;
  Flights: Flights;
  Float: Scalars['Float']['output'];
  Food: Food;
  FrequentFlyer: FrequentFlyer;
  FrequentFlyerInput: FrequentFlyerInput;
  ID: Scalars['ID']['output'];
  IdentityDetailsInput: IdentityDetailsInput;
  Int: Scalars['Int']['output'];
  JSON: Scalars['JSON']['output'];
  LocationData: LocationData;
  LocationDataJson: Scalars['LocationDataJson']['output'];
  MealData: MealData;
  MealDataJson: Scalars['MealDataJson']['output'];
  Mutation: {};
  OfferSKU: OfferSku;
  PassengerInput: PassengerInput;
  Passengers: Passengers;
  PhoneContactInput: PhoneContactInput;
  PolicyDetails: PolicyDetails;
  Power: Power;
  Price: Price;
  Prices: Prices;
  RegulatoryDetailsInput: RegulatoryDetailsInput;
  RegulatoryDocumentInput: RegulatoryDocumentInput;
  RegulatoryNameInput: RegulatoryNameInput;
  SKUPriceDetail: SkuPriceDetail;
  SKUPrices: SkuPrices;
  SKUService: SkuService;
  SKUTotalPrice: SkuTotalPrice;
  SKUUnitPrice: SkuUnitPrice;
  Seat: Seat;
  Service: Service;
  ServiceDescription: ServiceDescription;
  ServiceJSON: Scalars['ServiceJSON']['output'];
  String: Scalars['String']['output'];
  TaxData: TaxData;
  TaxDataJson: Scalars['TaxDataJson']['output'];
  TaxSummary: TaxSummary;
  Taxes: Taxes;
  Total: Total;
  TotalFees: TotalFees;
  TotalRefundableTaxes: TotalRefundableTaxes;
  TotalTaxes: TotalTaxes;
  UnitPrices: UnitPrices;
  Wifi: Wifi;
}>;

export type AirResolvers<ContextType = any, ParentType extends ResolversParentTypes['Air'] = ResolversParentTypes['Air']> = ResolversObject<{
  connections?: Resolver<Maybe<Array<Maybe<ResolversTypes['Connections']>>>, ParentType, ContextType>;
  price?: Resolver<Maybe<ResolversTypes['Price']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
}>;

export type AircraftDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['AircraftData'] = ResolversParentTypes['AircraftData']> = ResolversObject<{
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
}>;

export interface AircraftDataJsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['AircraftDataJson'], any> {
  name: 'AircraftDataJson';
}

export type AirlineDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['AirlineData'] = ResolversParentTypes['AirlineData']> = ResolversObject<{
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
}>;

export interface AirlineDataJsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['AirlineDataJson'], any> {
  name: 'AirlineDataJson';
}

export type BaseResolvers<ContextType = any, ParentType extends ResolversParentTypes['Base'] = ResolversParentTypes['Base']> = ResolversObject<{
  currencyCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  value?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
}>;

export type BookingStatusDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['BookingStatusData'] = ResolversParentTypes['BookingStatusData']> = ResolversObject<{
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
}>;

export interface BookingStatusJsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['BookingStatusJson'], any> {
  name: 'BookingStatusJson';
}

export type CheckoutResponseResolvers<ContextType = any, ParentType extends ResolversParentTypes['CheckoutResponse'] = ResolversParentTypes['CheckoutResponse']> = ResolversObject<{
  air?: Resolver<ResolversTypes['Air'], ParentType, ContextType>;
  airlinecode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  airofferid?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  cartId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  checkoutId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  passengers?: Resolver<Maybe<Array<Maybe<ResolversTypes['Passengers']>>>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
}>;

export type ConnectionsResolvers<ContextType = any, ParentType extends ResolversParentTypes['Connections'] = ResolversParentTypes['Connections']> = ResolversObject<{
  destinationLocationCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  duration?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  flights?: Resolver<Maybe<Array<Maybe<ResolversTypes['Flights']>>>, ParentType, ContextType>;
  originLocationCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
}>;

export type ContactResolvers<ContextType = any, ParentType extends ResolversParentTypes['Contact'] = ResolversParentTypes['Contact']> = ResolversObject<{
  contactId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  oldContactId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
}>;

export type CountryDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['CountryData'] = ResolversParentTypes['CountryData']> = ResolversObject<{
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
}>;

export interface CountryDataJsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['CountryDataJson'], any> {
  name: 'CountryDataJson';
}

export type CreateCartResponseResolvers<ContextType = any, ParentType extends ResolversParentTypes['CreateCartResponse'] = ResolversParentTypes['CreateCartResponse']> = ResolversObject<{
  dataList?: Resolver<Maybe<ResolversTypes['DataList']>, ParentType, ContextType>;
  response?: Resolver<Maybe<ResolversTypes['CheckoutResponse']>, ParentType, ContextType>;
  warnings?: Resolver<Maybe<Array<Maybe<ResolversTypes['Error']>>>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
}>;

export type CurrencyDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['CurrencyData'] = ResolversParentTypes['CurrencyData']> = ResolversObject<{
  decimalPlaces?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
}>;

export interface CurrencyDataJsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['CurrencyDataJson'], any> {
  name: 'CurrencyDataJson';
}

export type DataListResolvers<ContextType = any, ParentType extends ResolversParentTypes['DataList'] = ResolversParentTypes['DataList']> = ResolversObject<{
  aircraft?: Resolver<Maybe<ResolversTypes['AircraftDataJson']>, ParentType, ContextType>;
  airline?: Resolver<Maybe<ResolversTypes['AirlineDataJson']>, ParentType, ContextType>;
  bookingStatus?: Resolver<Maybe<ResolversTypes['BookingStatusJson']>, ParentType, ContextType>;
  country?: Resolver<Maybe<ResolversTypes['CountryDataJson']>, ParentType, ContextType>;
  currency?: Resolver<Maybe<ResolversTypes['CurrencyDataJson']>, ParentType, ContextType>;
  flights?: Resolver<Maybe<ResolversTypes['FlightDataJson']>, ParentType, ContextType>;
  location?: Resolver<Maybe<ResolversTypes['LocationDataJson']>, ParentType, ContextType>;
  meal?: Resolver<Maybe<ResolversTypes['MealDataJson']>, ParentType, ContextType>;
  tax?: Resolver<Maybe<ResolversTypes['TaxDataJson']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
}>;

export type ErrorResolvers<ContextType = any, ParentType extends ResolversParentTypes['Error'] = ResolversParentTypes['Error']> = ResolversObject<{
  code?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  message?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  severity?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
}>;

export type FeesResolvers<ContextType = any, ParentType extends ResolversParentTypes['Fees'] = ResolversParentTypes['Fees']> = ResolversObject<{
  currencyCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  nature?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  value?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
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
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
}>;

export interface FlightDataJsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['FlightDataJson'], any> {
  name: 'FlightDataJson';
}

export type FlightLocationResolvers<ContextType = any, ParentType extends ResolversParentTypes['FlightLocation'] = ResolversParentTypes['FlightLocation']> = ResolversObject<{
  dateTime?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  locationCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  terminal?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
}>;

export type FlightsResolvers<ContextType = any, ParentType extends ResolversParentTypes['Flights'] = ResolversParentTypes['Flights']> = ResolversObject<{
  bookingClass?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cabin?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  connectionTime?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  fareFamilyCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  id?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  statusCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
}>;

export type FrequentFlyerResolvers<ContextType = any, ParentType extends ResolversParentTypes['FrequentFlyer'] = ResolversParentTypes['FrequentFlyer']> = ResolversObject<{
  frequentFlyerId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  oldFrequentFlyerId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  tid?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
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
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
}>;

export interface LocationDataJsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['LocationDataJson'], any> {
  name: 'LocationDataJson';
}

export type MealDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['MealData'] = ResolversParentTypes['MealData']> = ResolversObject<{
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
}>;

export interface MealDataJsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['MealDataJson'], any> {
  name: 'MealDataJson';
}

export type MutationResolvers<ContextType = any, ParentType extends ResolversParentTypes['Mutation'] = ResolversParentTypes['Mutation']> = ResolversObject<{
  createCart?: Resolver<ResolversTypes['CreateCartResponse'], ParentType, ContextType, RequireFields<MutationCreateCartArgs, 'requestBody'>>;
}>;

export type PassengersResolvers<ContextType = any, ParentType extends ResolversParentTypes['Passengers'] = ResolversParentTypes['Passengers']> = ResolversObject<{
  contacts?: Resolver<Maybe<Array<ResolversTypes['Contact']>>, ParentType, ContextType>;
  copyContactsToPassengers?: Resolver<Maybe<Array<ResolversTypes['String']>>, ParentType, ContextType>;
  frequentFlyer?: Resolver<Maybe<Array<ResolversTypes['FrequentFlyer']>>, ParentType, ContextType>;
  oldPassengerId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  passengerId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  passengerTypeCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
}>;

export type PriceResolvers<ContextType = any, ParentType extends ResolversParentTypes['Price'] = ResolversParentTypes['Price']> = ResolversObject<{
  totalPrices?: Resolver<Maybe<Array<Maybe<ResolversTypes['Prices']>>>, ParentType, ContextType>;
  unitPrices?: Resolver<Maybe<Array<Maybe<ResolversTypes['UnitPrices']>>>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
}>;

export type PricesResolvers<ContextType = any, ParentType extends ResolversParentTypes['Prices'] = ResolversParentTypes['Prices']> = ResolversObject<{
  base?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  fees?: Resolver<Maybe<Array<Maybe<ResolversTypes['Fees']>>>, ParentType, ContextType>;
  taxes?: Resolver<Maybe<Array<Maybe<ResolversTypes['Taxes']>>>, ParentType, ContextType>;
  total?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  totalFees?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  totalTaxes?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
}>;

export interface ServiceJsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['ServiceJSON'], any> {
  name: 'ServiceJSON';
}

export type TaxDataResolvers<ContextType = any, ParentType extends ResolversParentTypes['TaxData'] = ResolversParentTypes['TaxData']> = ResolversObject<{
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
}>;

export interface TaxDataJsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['TaxDataJson'], any> {
  name: 'TaxDataJson';
}

export type TaxesResolvers<ContextType = any, ParentType extends ResolversParentTypes['Taxes'] = ResolversParentTypes['Taxes']> = ResolversObject<{
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  currencyCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  value?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
}>;

export type TotalResolvers<ContextType = any, ParentType extends ResolversParentTypes['Total'] = ResolversParentTypes['Total']> = ResolversObject<{
  currencyCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  value?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
}>;

export type TotalFeesResolvers<ContextType = any, ParentType extends ResolversParentTypes['TotalFees'] = ResolversParentTypes['TotalFees']> = ResolversObject<{
  currencyCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  value?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
}>;

export type TotalRefundableTaxesResolvers<ContextType = any, ParentType extends ResolversParentTypes['TotalRefundableTaxes'] = ResolversParentTypes['TotalRefundableTaxes']> = ResolversObject<{
  currencyCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  value?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
}>;

export type TotalTaxesResolvers<ContextType = any, ParentType extends ResolversParentTypes['TotalTaxes'] = ResolversParentTypes['TotalTaxes']> = ResolversObject<{
  currencyCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  value?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
}>;

export type UnitPricesResolvers<ContextType = any, ParentType extends ResolversParentTypes['UnitPrices'] = ResolversParentTypes['UnitPrices']> = ResolversObject<{
  prices?: Resolver<Maybe<Array<Maybe<ResolversTypes['Prices']>>>, ParentType, ContextType>;
  travelerIds?: Resolver<Maybe<Array<Maybe<ResolversTypes['String']>>>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
}>;

export type Resolvers<ContextType = any> = ResolversObject<{
  Air?: AirResolvers<ContextType>;
  AircraftData?: AircraftDataResolvers<ContextType>;
  AircraftDataJson?: GraphQLScalarType;
  AirlineData?: AirlineDataResolvers<ContextType>;
  AirlineDataJson?: GraphQLScalarType;
  Base?: BaseResolvers<ContextType>;
  BookingStatusData?: BookingStatusDataResolvers<ContextType>;
  BookingStatusJson?: GraphQLScalarType;
  CheckoutResponse?: CheckoutResponseResolvers<ContextType>;
  Connections?: ConnectionsResolvers<ContextType>;
  Contact?: ContactResolvers<ContextType>;
  CountryData?: CountryDataResolvers<ContextType>;
  CountryDataJson?: GraphQLScalarType;
  CreateCartResponse?: CreateCartResponseResolvers<ContextType>;
  CurrencyData?: CurrencyDataResolvers<ContextType>;
  CurrencyDataJson?: GraphQLScalarType;
  DataList?: DataListResolvers<ContextType>;
  Error?: ErrorResolvers<ContextType>;
  Fees?: FeesResolvers<ContextType>;
  FlightData?: FlightDataResolvers<ContextType>;
  FlightDataJson?: GraphQLScalarType;
  FlightLocation?: FlightLocationResolvers<ContextType>;
  Flights?: FlightsResolvers<ContextType>;
  FrequentFlyer?: FrequentFlyerResolvers<ContextType>;
  JSON?: GraphQLScalarType;
  LocationData?: LocationDataResolvers<ContextType>;
  LocationDataJson?: GraphQLScalarType;
  MealData?: MealDataResolvers<ContextType>;
  MealDataJson?: GraphQLScalarType;
  Mutation?: MutationResolvers<ContextType>;
  Passengers?: PassengersResolvers<ContextType>;
  Price?: PriceResolvers<ContextType>;
  Prices?: PricesResolvers<ContextType>;
  ServiceJSON?: GraphQLScalarType;
  TaxData?: TaxDataResolvers<ContextType>;
  TaxDataJson?: GraphQLScalarType;
  Taxes?: TaxesResolvers<ContextType>;
  Total?: TotalResolvers<ContextType>;
  TotalFees?: TotalFeesResolvers<ContextType>;
  TotalRefundableTaxes?: TotalRefundableTaxesResolvers<ContextType>;
  TotalTaxes?: TotalTaxesResolvers<ContextType>;
  UnitPrices?: UnitPricesResolvers<ContextType>;
}>;

