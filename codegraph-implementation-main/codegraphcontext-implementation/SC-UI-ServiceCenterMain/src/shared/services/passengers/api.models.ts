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
  _FieldSet: { input: any; output: any; }
  _Any: { input: any; output: any; }
};

export enum Gender {
  Male = 'male',
  Female = 'female',
  Unknown = 'unknown',
  Unspecified = 'unspecified'
}

export enum NameType {
  Universal = 'universal',
  Native = 'native',
  Romanized = 'romanized'
}

export type IdentityDetailsInput = {
  title: Scalars['String']['input'];
  firstName: Scalars['String']['input'];
  lastName: Scalars['String']['input'];
  nameType: NameType;
  dateOfBirth: Scalars['String']['input'];
  gender: Gender;
};

export enum PhoneContactPurpose {
  Standard = 'standard',
  Notification = 'notification',
  Information = 'information',
  Emergency = 'emergency'
}

export type PhoneContactInput = {
  id?: InputMaybe<Scalars['String']['input']>;
  tid?: InputMaybe<Scalars['String']['input']>;
  isDefault: Scalars['Boolean']['input'];
  category: ContactCategoryInput;
  number: Scalars['String']['input'];
  countryCode: Scalars['String']['input'];
  purposes: Array<PhoneContactPurpose>;
  addresseeName?: InputMaybe<Scalars['String']['input']>;
  countrycode?: InputMaybe<Scalars['String']['input']>;
};

export enum EmailContactPurpose {
  Standard = 'standard',
  Notification = 'notification',
  Information = 'information',
  UscdcTracingContactEmail = 'USCDCTracingContactEmail'
}

export type EmailContactInput = {
  id?: InputMaybe<Scalars['String']['input']>;
  tid?: InputMaybe<Scalars['String']['input']>;
  isDefault: Scalars['Boolean']['input'];
  category: ContactCategoryInput;
  emailAddress: Scalars['String']['input'];
  purposes: Array<EmailContactPurpose>;
};

export enum AddressContactPurpose {
  Billing = 'billing',
  Mailing = 'mailing'
}

export type AddressContactInput = {
  id?: InputMaybe<Scalars['String']['input']>;
  tid?: InputMaybe<Scalars['String']['input']>;
  isDefault: Scalars['Boolean']['input'];
  category: ContactCategoryInput;
  addresseeName: Scalars['String']['input'];
  lines: Array<Scalars['String']['input']>;
  countryCode: Scalars['String']['input'];
  stateCode?: InputMaybe<Scalars['String']['input']>;
  cityName?: InputMaybe<Scalars['String']['input']>;
  zipCode: Scalars['String']['input'];
  postalBox?: InputMaybe<Scalars['String']['input']>;
  purposes: Array<AddressContactPurpose>;
};

export enum ContactCategoryInput {
  Personal = 'personal',
  Business = 'business',
  Agency = 'agency',
  Other = 'other'
}

export type ContactDetailsInput = {
  mobile?: InputMaybe<Array<PhoneContactInput>>;
  email?: InputMaybe<Array<EmailContactInput>>;
  landline?: InputMaybe<Array<PhoneContactInput>>;
  address?: InputMaybe<Array<AddressContactInput>>;
  fax?: InputMaybe<Array<PhoneContactInput>>;
};

export enum EmergencyContactDeviceType {
  Mobile = 'mobile',
  Landline = 'landline',
  Fax = 'fax'
}

export type EmergencyContactDetailsInput = {
  isDefault: Scalars['Boolean']['input'];
  category: ContactCategoryInput;
  deviceType: EmergencyContactDeviceType;
  number: Scalars['String']['input'];
  countryPhoneExtension: Scalars['String']['input'];
  areaCode: Scalars['String']['input'];
  countryCode: Scalars['String']['input'];
};

export type FrequentFlyerInput = {
  companyCode: Scalars['String']['input'];
  cardNumber: Scalars['String']['input'];
};

export enum RegulatoryApisType {
  ApisDetailRegulatoryDocument = 'ApisDetailRegulatoryDocument',
  ApisDetailAddress = 'ApisDetailAddress',
  ApisDetailFromReference = 'ApisDetailFromReference'
}

export enum DocumentType {
  Passport = 'passport',
  PassportCard = 'passportCard',
  IdentityCard = 'identityCard',
  CrewMemberCertificate = 'crewMemberCertificate',
  BorderCrossingCard = 'borderCrossingCard',
  MilitaryIdentityCard = 'militaryIdentityCard',
  ReEntryPermit = 'reEntryPermit',
  NaturalisationCardUs = 'naturalisationCardUS',
  ApprovedIdentityDocument = 'approvedIdentityDocument',
  Visa = 'visa',
  ResidentAlienCard = 'residentAlienCard',
  PermanentResidentCard = 'permanentResidentCard',
  RedressNumber = 'redressNumber',
  KnownTravellerNumber = 'knownTravellerNumber',
  NexusCard = 'nexusCard'
}

export type RegulatoryNameInput = {
  firstName: Scalars['String']['input'];
  middleName?: InputMaybe<Scalars['String']['input']>;
  lastName: Scalars['String']['input'];
  title: Scalars['String']['input'];
  nameType?: InputMaybe<Scalars['String']['input']>;
};

export type RegulatoryDocumentInput = {
  documentType: DocumentType;
  number: Scalars['String']['input'];
  issuanceDate: Scalars['String']['input'];
  effectiveDate?: InputMaybe<Scalars['String']['input']>;
  expiryDate: Scalars['String']['input'];
  issuanceLocation?: InputMaybe<Scalars['String']['input']>;
  issuanceCountryCode: Scalars['String']['input'];
  applicableCountryCodes?: InputMaybe<Array<Scalars['String']['input']>>;
  name?: InputMaybe<RegulatoryNameInput>;
  isPreferred?: InputMaybe<Scalars['Boolean']['input']>;
  nationalityCode: Scalars['String']['input'];
  gender: Gender;
  birthDate: Scalars['String']['input'];
  remarks?: InputMaybe<Scalars['String']['input']>;
  birthPlace?: InputMaybe<Scalars['String']['input']>;
};

export type RegulatoryDetailsInput = {
  id?: InputMaybe<Scalars['String']['input']>;
  tid?: InputMaybe<Scalars['String']['input']>;
  flightIds?: InputMaybe<Array<Scalars['String']['input']>>;
  airlineCode?: InputMaybe<Scalars['String']['input']>;
  regulatoryApisType: RegulatoryApisType;
  regulatoryDocument: RegulatoryDocumentInput;
};

export type PassengerInput = {
  id: Scalars['ID']['input'];
  tid?: InputMaybe<Scalars['ID']['input']>;
  associatedPassengerId?: InputMaybe<Scalars['String']['input']>;
  copyContactsToPassengers?: InputMaybe<Array<Scalars['String']['input']>>;
  passengerTypeCode: Scalars['String']['input'];
  identityDetails: IdentityDetailsInput;
  contactDetails?: InputMaybe<ContactDetailsInput>;
  emergencyContactDetails?: InputMaybe<EmergencyContactDetailsInput>;
  frequentFlyer?: InputMaybe<Array<FrequentFlyerInput>>;
  regulatoryDetails?: InputMaybe<Array<RegulatoryDetailsInput>>;
};

export type AddPassengerInput = {
  checkoutId: Scalars['String']['input'];
  passengers: Array<PassengerInput>;
};

export type Mutation = {
  __typename?: 'Mutation';
  updatePassengerInformation: AddPassengerResponse;
  patchPassengerInformation: AddPassengerResponse;
};


export type MutationUpdatePassengerInformationArgs = {
  passengerInput: AddPassengerInput;
};


export type MutationPatchPassengerInformationArgs = {
  passengerInput: AddPassengerInput;
};

export type SuccessResponse = {
  __typename?: 'SuccessResponse';
  status: Scalars['String']['output'];
};

export enum ContactCategory {
  Personal = 'personal',
  Business = 'business',
  Agency = 'agency',
  Other = 'other'
}

export type IdentityDetails = {
  __typename?: 'IdentityDetails';
  title: Scalars['String']['output'];
  firstName: Scalars['String']['output'];
  lastName: Scalars['String']['output'];
  nameType: NameType;
  dateOfBirth: Scalars['String']['output'];
  gender: Gender;
};

export type PhoneContact = {
  __typename?: 'PhoneContact';
  id?: Maybe<Scalars['String']['output']>;
  tid?: Maybe<Scalars['String']['output']>;
  isDefault: Scalars['Boolean']['output'];
  category: ContactCategory;
  number: Scalars['String']['output'];
  countryCode: Scalars['String']['output'];
  purposes: Array<PhoneContactPurpose>;
  addresseeName?: Maybe<Scalars['String']['output']>;
  countrycode?: Maybe<Scalars['String']['output']>;
};

export type EmailContact = {
  __typename?: 'EmailContact';
  id?: Maybe<Scalars['String']['output']>;
  tid?: Maybe<Scalars['String']['output']>;
  isDefault: Scalars['Boolean']['output'];
  category: ContactCategory;
  emailAddress: Scalars['String']['output'];
  purposes: Array<EmailContactPurpose>;
};

export type AddressContact = {
  __typename?: 'AddressContact';
  id?: Maybe<Scalars['String']['output']>;
  tid?: Maybe<Scalars['String']['output']>;
  isDefault: Scalars['Boolean']['output'];
  category: ContactCategory;
  addresseeName: Scalars['String']['output'];
  lines: Array<Scalars['String']['output']>;
  countryCode: Scalars['String']['output'];
  stateCode?: Maybe<Scalars['String']['output']>;
  cityName?: Maybe<Scalars['String']['output']>;
  zipCode: Scalars['String']['output'];
  postalBox?: Maybe<Scalars['String']['output']>;
  purposes: Array<AddressContactPurpose>;
};

export type ContactDetails = {
  __typename?: 'ContactDetails';
  mobile?: Maybe<Array<PhoneContact>>;
  email?: Maybe<Array<EmailContact>>;
  landline?: Maybe<Array<PhoneContact>>;
  address?: Maybe<Array<AddressContact>>;
  fax?: Maybe<Array<PhoneContact>>;
};

export type EmergencyContactDetails = {
  __typename?: 'EmergencyContactDetails';
  isDefault: Scalars['Boolean']['output'];
  category: ContactCategory;
  deviceType: EmergencyContactDeviceType;
  number: Scalars['String']['output'];
  countryPhoneExtension: Scalars['String']['output'];
  areaCode: Scalars['String']['output'];
  countryCode: Scalars['String']['output'];
};

export type FrequentFlyer = {
  __typename?: 'FrequentFlyer';
  companyCode: Scalars['String']['output'];
  cardNumber: Scalars['String']['output'];
};

export type RegulatoryName = {
  __typename?: 'RegulatoryName';
  firstName: Scalars['String']['output'];
  middleName?: Maybe<Scalars['String']['output']>;
  lastName: Scalars['String']['output'];
  title: Scalars['String']['output'];
  nameType?: Maybe<Scalars['String']['output']>;
};

export type RegulatoryDocument = {
  __typename?: 'RegulatoryDocument';
  documentType: DocumentType;
  number: Scalars['String']['output'];
  issuanceDate: Scalars['String']['output'];
  effectiveDate?: Maybe<Scalars['String']['output']>;
  expiryDate: Scalars['String']['output'];
  issuanceLocation?: Maybe<Scalars['String']['output']>;
  issuanceCountryCode: Scalars['String']['output'];
  applicableCountryCodes?: Maybe<Array<Scalars['String']['output']>>;
  name?: Maybe<RegulatoryName>;
  isPreferred?: Maybe<Scalars['Boolean']['output']>;
  nationalityCode: Scalars['String']['output'];
  gender: Gender;
  birthDate: Scalars['String']['output'];
  remarks?: Maybe<Scalars['String']['output']>;
  birthPlace?: Maybe<Scalars['String']['output']>;
};

export type RegulatoryDetails = {
  __typename?: 'RegulatoryDetails';
  id?: Maybe<Scalars['String']['output']>;
  tid?: Maybe<Scalars['String']['output']>;
  flightIds?: Maybe<Array<Scalars['String']['output']>>;
  airlineCode?: Maybe<Scalars['String']['output']>;
  regulatoryApisType: RegulatoryApisType;
  regulatoryDocument: RegulatoryDocument;
};

export type Passenger = {
  __typename?: 'Passenger';
  id: Scalars['ID']['output'];
  tid?: Maybe<Scalars['ID']['output']>;
  associatedPassengerId?: Maybe<Scalars['String']['output']>;
  passengerTypeCode: Scalars['String']['output'];
  identityDetails: IdentityDetails;
  contactDetails?: Maybe<ContactDetails>;
  emergencyContactDetails?: Maybe<EmergencyContactDetails>;
  frequentFlyer?: Maybe<Array<FrequentFlyer>>;
  regulatoryDetails?: Maybe<Array<RegulatoryDetails>>;
};

export type AddPassengerResponse = {
  __typename?: 'AddPassengerResponse';
  checkoutId: Scalars['String']['output'];
  warnings: Array<Warnings>;
  passengers: Array<Passenger>;
};

export type Warnings = {
  __typename?: 'Warnings';
  code: Scalars['String']['output'];
  title: Scalars['String']['output'];
  detail: Scalars['String']['output'];
};

export type _Service = {
  __typename?: '_Service';
  sdl?: Maybe<Scalars['String']['output']>;
};

export type Query = {
  __typename?: 'Query';
  _service: _Service;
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
  Gender: Gender;
  NameType: NameType;
  IdentityDetailsInput: IdentityDetailsInput;
  PhoneContactPurpose: PhoneContactPurpose;
  PhoneContactInput: PhoneContactInput;
  EmailContactPurpose: EmailContactPurpose;
  EmailContactInput: EmailContactInput;
  AddressContactPurpose: AddressContactPurpose;
  AddressContactInput: AddressContactInput;
  ContactCategoryInput: ContactCategoryInput;
  ContactDetailsInput: ContactDetailsInput;
  EmergencyContactDeviceType: EmergencyContactDeviceType;
  EmergencyContactDetailsInput: EmergencyContactDetailsInput;
  FrequentFlyerInput: FrequentFlyerInput;
  RegulatoryApisType: RegulatoryApisType;
  DocumentType: DocumentType;
  RegulatoryNameInput: RegulatoryNameInput;
  RegulatoryDocumentInput: RegulatoryDocumentInput;
  RegulatoryDetailsInput: RegulatoryDetailsInput;
  PassengerInput: PassengerInput;
  ID: ResolverTypeWrapper<Scalars['ID']['output']>;
  AddPassengerInput: AddPassengerInput;
  Mutation: ResolverTypeWrapper<Record<PropertyKey, never>>;
  SuccessResponse: ResolverTypeWrapper<SuccessResponse>;
  ContactCategory: ContactCategory;
  IdentityDetails: ResolverTypeWrapper<IdentityDetails>;
  PhoneContact: ResolverTypeWrapper<PhoneContact>;
  EmailContact: ResolverTypeWrapper<EmailContact>;
  AddressContact: ResolverTypeWrapper<AddressContact>;
  ContactDetails: ResolverTypeWrapper<ContactDetails>;
  EmergencyContactDetails: ResolverTypeWrapper<EmergencyContactDetails>;
  FrequentFlyer: ResolverTypeWrapper<FrequentFlyer>;
  RegulatoryName: ResolverTypeWrapper<RegulatoryName>;
  RegulatoryDocument: ResolverTypeWrapper<RegulatoryDocument>;
  RegulatoryDetails: ResolverTypeWrapper<RegulatoryDetails>;
  Passenger: ResolverTypeWrapper<Passenger>;
  AddPassengerResponse: ResolverTypeWrapper<AddPassengerResponse>;
  _FieldSet: ResolverTypeWrapper<Scalars['_FieldSet']['output']>;
  _Any: ResolverTypeWrapper<Scalars['_Any']['output']>;
  _Service: ResolverTypeWrapper<_Service>;
  Query: ResolverTypeWrapper<Record<PropertyKey, never>>;
  Boolean: ResolverTypeWrapper<Scalars['Boolean']['output']>;
  String: ResolverTypeWrapper<Scalars['String']['output']>;
};

/** Mapping between all available schema types and the resolvers parents */
export type ResolversParentTypes = {
  IdentityDetailsInput: IdentityDetailsInput;
  PhoneContactInput: PhoneContactInput;
  EmailContactInput: EmailContactInput;
  AddressContactInput: AddressContactInput;
  ContactDetailsInput: ContactDetailsInput;
  EmergencyContactDetailsInput: EmergencyContactDetailsInput;
  FrequentFlyerInput: FrequentFlyerInput;
  RegulatoryNameInput: RegulatoryNameInput;
  RegulatoryDocumentInput: RegulatoryDocumentInput;
  RegulatoryDetailsInput: RegulatoryDetailsInput;
  PassengerInput: PassengerInput;
  ID: Scalars['ID']['output'];
  AddPassengerInput: AddPassengerInput;
  Mutation: Record<PropertyKey, never>;
  SuccessResponse: SuccessResponse;
  IdentityDetails: IdentityDetails;
  PhoneContact: PhoneContact;
  EmailContact: EmailContact;
  AddressContact: AddressContact;
  ContactDetails: ContactDetails;
  EmergencyContactDetails: EmergencyContactDetails;
  FrequentFlyer: FrequentFlyer;
  RegulatoryName: RegulatoryName;
  RegulatoryDocument: RegulatoryDocument;
  RegulatoryDetails: RegulatoryDetails;
  Passenger: Passenger;
  AddPassengerResponse: AddPassengerResponse;
  _FieldSet: Scalars['_FieldSet']['output'];
  _Any: Scalars['_Any']['output'];
  _Service: _Service;
  Query: Record<PropertyKey, never>;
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
  updatePassengerInformation?: Resolver<ResolversTypes['AddPassengerResponse'], ParentType, ContextType, RequireFields<MutationUpdatePassengerInformationArgs, 'passengerInput'>>;
  patchPassengerInformation?: Resolver<ResolversTypes['AddPassengerResponse'], ParentType, ContextType, RequireFields<MutationPatchPassengerInformationArgs, 'passengerInput'>>;
};

export type SuccessResponseResolvers<ContextType = any, ParentType extends ResolversParentTypes['SuccessResponse'] = ResolversParentTypes['SuccessResponse']> = {
  status?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type IdentityDetailsResolvers<ContextType = any, ParentType extends ResolversParentTypes['IdentityDetails'] = ResolversParentTypes['IdentityDetails']> = {
  title?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  firstName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  lastName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  nameType?: Resolver<ResolversTypes['NameType'], ParentType, ContextType>;
  dateOfBirth?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  gender?: Resolver<ResolversTypes['Gender'], ParentType, ContextType>;
};

export type PhoneContactResolvers<ContextType = any, ParentType extends ResolversParentTypes['PhoneContact'] = ResolversParentTypes['PhoneContact']> = {
  id?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  tid?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isDefault?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  category?: Resolver<ResolversTypes['ContactCategory'], ParentType, ContextType>;
  number?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  countryCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  purposes?: Resolver<Array<ResolversTypes['PhoneContactPurpose']>, ParentType, ContextType>;
  addresseeName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  countrycode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type EmailContactResolvers<ContextType = any, ParentType extends ResolversParentTypes['EmailContact'] = ResolversParentTypes['EmailContact']> = {
  id?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  tid?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isDefault?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  category?: Resolver<ResolversTypes['ContactCategory'], ParentType, ContextType>;
  emailAddress?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  purposes?: Resolver<Array<ResolversTypes['EmailContactPurpose']>, ParentType, ContextType>;
};

export type AddressContactResolvers<ContextType = any, ParentType extends ResolversParentTypes['AddressContact'] = ResolversParentTypes['AddressContact']> = {
  id?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  tid?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  isDefault?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  category?: Resolver<ResolversTypes['ContactCategory'], ParentType, ContextType>;
  addresseeName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  lines?: Resolver<Array<ResolversTypes['String']>, ParentType, ContextType>;
  countryCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  stateCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cityName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  zipCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  postalBox?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  purposes?: Resolver<Array<ResolversTypes['AddressContactPurpose']>, ParentType, ContextType>;
};

export type ContactDetailsResolvers<ContextType = any, ParentType extends ResolversParentTypes['ContactDetails'] = ResolversParentTypes['ContactDetails']> = {
  mobile?: Resolver<Maybe<Array<ResolversTypes['PhoneContact']>>, ParentType, ContextType>;
  email?: Resolver<Maybe<Array<ResolversTypes['EmailContact']>>, ParentType, ContextType>;
  landline?: Resolver<Maybe<Array<ResolversTypes['PhoneContact']>>, ParentType, ContextType>;
  address?: Resolver<Maybe<Array<ResolversTypes['AddressContact']>>, ParentType, ContextType>;
  fax?: Resolver<Maybe<Array<ResolversTypes['PhoneContact']>>, ParentType, ContextType>;
};

export type EmergencyContactDetailsResolvers<ContextType = any, ParentType extends ResolversParentTypes['EmergencyContactDetails'] = ResolversParentTypes['EmergencyContactDetails']> = {
  isDefault?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  category?: Resolver<ResolversTypes['ContactCategory'], ParentType, ContextType>;
  deviceType?: Resolver<ResolversTypes['EmergencyContactDeviceType'], ParentType, ContextType>;
  number?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  countryPhoneExtension?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  areaCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  countryCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type FrequentFlyerResolvers<ContextType = any, ParentType extends ResolversParentTypes['FrequentFlyer'] = ResolversParentTypes['FrequentFlyer']> = {
  companyCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  cardNumber?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type RegulatoryNameResolvers<ContextType = any, ParentType extends ResolversParentTypes['RegulatoryName'] = ResolversParentTypes['RegulatoryName']> = {
  firstName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  middleName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  lastName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  title?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  nameType?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type RegulatoryDocumentResolvers<ContextType = any, ParentType extends ResolversParentTypes['RegulatoryDocument'] = ResolversParentTypes['RegulatoryDocument']> = {
  documentType?: Resolver<ResolversTypes['DocumentType'], ParentType, ContextType>;
  number?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  issuanceDate?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  effectiveDate?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  expiryDate?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  issuanceLocation?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  issuanceCountryCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  applicableCountryCodes?: Resolver<Maybe<Array<ResolversTypes['String']>>, ParentType, ContextType>;
  name?: Resolver<Maybe<ResolversTypes['RegulatoryName']>, ParentType, ContextType>;
  isPreferred?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  nationalityCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  gender?: Resolver<ResolversTypes['Gender'], ParentType, ContextType>;
  birthDate?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  remarks?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  birthPlace?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type RegulatoryDetailsResolvers<ContextType = any, ParentType extends ResolversParentTypes['RegulatoryDetails'] = ResolversParentTypes['RegulatoryDetails']> = {
  id?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  tid?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  flightIds?: Resolver<Maybe<Array<ResolversTypes['String']>>, ParentType, ContextType>;
  airlineCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  regulatoryApisType?: Resolver<ResolversTypes['RegulatoryApisType'], ParentType, ContextType>;
  regulatoryDocument?: Resolver<ResolversTypes['RegulatoryDocument'], ParentType, ContextType>;
};

export type PassengerResolvers<ContextType = any, ParentType extends ResolversParentTypes['Passenger'] = ResolversParentTypes['Passenger']> = {
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  tid?: Resolver<Maybe<ResolversTypes['ID']>, ParentType, ContextType>;
  associatedPassengerId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  passengerTypeCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  identityDetails?: Resolver<ResolversTypes['IdentityDetails'], ParentType, ContextType>;
  contactDetails?: Resolver<Maybe<ResolversTypes['ContactDetails']>, ParentType, ContextType>;
  emergencyContactDetails?: Resolver<Maybe<ResolversTypes['EmergencyContactDetails']>, ParentType, ContextType>;
  frequentFlyer?: Resolver<Maybe<Array<ResolversTypes['FrequentFlyer']>>, ParentType, ContextType>;
  regulatoryDetails?: Resolver<Maybe<Array<ResolversTypes['RegulatoryDetails']>>, ParentType, ContextType>;
};

export type AddPassengerResponseResolvers<ContextType = any, ParentType extends ResolversParentTypes['AddPassengerResponse'] = ResolversParentTypes['AddPassengerResponse']> = {
  checkoutId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  passengers?: Resolver<Array<ResolversTypes['Passenger']>, ParentType, ContextType>;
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

export type QueryResolvers<ContextType = any, ParentType extends ResolversParentTypes['Query'] = ResolversParentTypes['Query']> = {
  _service?: Resolver<ResolversTypes['_Service'], ParentType, ContextType>;
};

export type Resolvers<ContextType = any> = {
  Mutation?: MutationResolvers<ContextType>;
  SuccessResponse?: SuccessResponseResolvers<ContextType>;
  IdentityDetails?: IdentityDetailsResolvers<ContextType>;
  PhoneContact?: PhoneContactResolvers<ContextType>;
  EmailContact?: EmailContactResolvers<ContextType>;
  AddressContact?: AddressContactResolvers<ContextType>;
  ContactDetails?: ContactDetailsResolvers<ContextType>;
  EmergencyContactDetails?: EmergencyContactDetailsResolvers<ContextType>;
  FrequentFlyer?: FrequentFlyerResolvers<ContextType>;
  RegulatoryName?: RegulatoryNameResolvers<ContextType>;
  RegulatoryDocument?: RegulatoryDocumentResolvers<ContextType>;
  RegulatoryDetails?: RegulatoryDetailsResolvers<ContextType>;
  Passenger?: PassengerResolvers<ContextType>;
  AddPassengerResponse?: AddPassengerResponseResolvers<ContextType>;
  _FieldSet?: GraphQLScalarType;
  _Any?: GraphQLScalarType;
  _Service?: _ServiceResolvers<ContextType>;
  Query?: QueryResolvers<ContextType>;
};

export type DirectiveResolvers<ContextType = any> = {
  key?: KeyDirectiveResolver<any, any, ContextType>;
  requires?: RequiresDirectiveResolver<any, any, ContextType>;
  provides?: ProvidesDirectiveResolver<any, any, ContextType>;
  external?: ExternalDirectiveResolver<any, any, ContextType>;
  tag?: TagDirectiveResolver<any, any, ContextType>;
  extends?: ExtendsDirectiveResolver<any, any, ContextType>;
};
