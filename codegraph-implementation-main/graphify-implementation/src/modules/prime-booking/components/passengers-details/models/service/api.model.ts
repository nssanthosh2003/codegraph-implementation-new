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
  Unspecified = 'unspecified',
  Unknown = 'unknown'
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

export type PassengerInput = {
  id: Scalars['ID']['input'];
  tid?: InputMaybe<Scalars['ID']['input']>;
  associatedPassengerId?: InputMaybe<Scalars['String']['input']>;
  passengerTypeCode: Scalars['String']['input'];
  identityDetails: IdentityDetailsInput;
  contactDetails?: InputMaybe<ContactDetailsInput>;
  emergencyContactDetails?: InputMaybe<EmergencyContactDetailsInput>;
};

export type AddPassengerInput = {
  checkoutId: Scalars['String']['input'];
  passengers: Array<PassengerInput>;
};

export type Mutation = {
  __typename?: 'Mutation';
  updatePassengerInformation: SuccessResponse;
};


export type MutationUpdatePassengerInformationArgs = {
  passengerInput: AddPassengerInput;
};

export type SuccessResponse = {
  __typename?: 'SuccessResponse';
  status: Scalars['String']['output'];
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
  PassengerInput: PassengerInput;
  ID: ResolverTypeWrapper<Scalars['ID']['output']>;
  AddPassengerInput: AddPassengerInput;
  Mutation: ResolverTypeWrapper<Record<PropertyKey, never>>;
  SuccessResponse: ResolverTypeWrapper<SuccessResponse>;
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
  PassengerInput: PassengerInput;
  ID: Scalars['ID']['output'];
  AddPassengerInput: AddPassengerInput;
  Mutation: Record<PropertyKey, never>;
  SuccessResponse: SuccessResponse;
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
  updatePassengerInformation?: Resolver<ResolversTypes['SuccessResponse'], ParentType, ContextType, RequireFields<MutationUpdatePassengerInformationArgs, 'passengerInput'>>;
};

export type SuccessResponseResolvers<ContextType = any, ParentType extends ResolversParentTypes['SuccessResponse'] = ResolversParentTypes['SuccessResponse']> = {
  status?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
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
