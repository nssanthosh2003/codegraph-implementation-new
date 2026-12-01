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

export type RefundEligiblitiesInput = {
  orderId: Scalars['String']['input'];
  lastName?: InputMaybe<Scalars['String']['input']>;
  isEligible: Scalars['Boolean']['input'];
  targetAction: Array<Scalars['String']['input']>;
};

export type Query = {
  __typename?: 'Query';
  RetriveOrderRefundEligiblities?: Maybe<RetriveEligiblitiesResponse>;
  _service: _Service;
};

export type QueryRetriveOrderRefundEligiblitiesArgs = {
  input: RefundEligiblitiesInput;
};

export type RetriveEligiblitiesResponse = {
  __typename?: 'RetriveEligiblitiesResponse';
  system: Scalars['String']['output'];
  data?: Maybe<EligiblitiesResponse>;
};

export type EligiblitiesResponse = {
  __typename?: 'EligiblitiesResponse';
  orderId: Scalars['String']['output'];
  refundStatus: Scalars['String']['output'];
  totalRefund?: Maybe<TotalRefund>;
  travelers: Array<TravelerRefund>;
  refundProposalReferences: Array<RefundProposalReference>;
  nonEligibilityReasons?: Maybe<Array<NonEligibilityReason>>;
  dictionaries?: Maybe<Dictionaries>;
};

export type TotalRefund = {
  __typename?: 'TotalRefund';
  totalRefundAmounts?: Maybe<TotalRefundAmounts>;
  totalPaidAmount?: Maybe<TotalPaidAmount>;
  totalUsedAmount?: Maybe<TotalUsedAmount>;
  totalPenalty?: Maybe<TotalPenaltyAmount>;
  totalNonRefundableAmount?: Maybe<{
    __typename?: 'TotalNonRefundableAmount';
    taxes?: Maybe<Array<TaxAmount>>;
    totalTaxes?: Maybe<Money>;
    fees?: Maybe<Array<{
      __typename?: 'FeeAmount';
      value: Scalars['Float']['output'];
      currencyCode: Scalars['String']['output'];
      code: Scalars['String']['output'];
      nature?: Maybe<Scalars['String']['output']>;
    }>>;
    totalFees?: Maybe<Money>;
  }>;
};

export type TotalRefundAmounts = {
  __typename?: 'TotalRefundAmounts';
  total: Money;
};

export type TotalPaidAmount = {
  __typename?: 'TotalPaidAmount';
  total: Money;
};

export type TotalUsedAmount = {
  __typename?: 'TotalUsedAmount';
  total: Money;
};

export type TotalPenaltyAmount = {
  __typename?: 'TotalPenaltyAmount';
  total: Money;
};

export type TravelerRefund = {
  __typename?: 'TravelerRefund';
  travelerId: Scalars['String']['output'];
  totalRefund?: Maybe<TotalRefund>;
  travelDocuments: Array<TravelDocument>;
};

export type TravelDocument = {
  __typename?: 'TravelDocument';
  travelDocumentId: Scalars['String']['output'];
  documentType: Scalars['String']['output'];
  status: Scalars['String']['output'];
  seatIds?: Maybe<Array<Scalars['String']['output']>>;
  serviceIds?: Maybe<Array<Scalars['String']['output']>>;
  refundAmounts: RefundAmounts;
  paidAmount: PaidAmount;
  usedAmount: UsedAmount;
  nonRefundableAmount?: Maybe<RefundAmounts>;
  penalty: Money;
  refundMethodOptions: Array<RefundMethodOption>;
};

export type RefundAmounts = {
  __typename?: 'RefundAmounts';
  base: Money;
  taxes?: Maybe<Array<TaxAmount>>;
  totalTaxes?: Maybe<Money>;
  total: Money;
};

export type PaidAmount = {
  __typename?: 'PaidAmount';
  base: Money;
  taxes?: Maybe<Array<TaxAmount>>;
  totalRefundableTax?: Maybe<Money>;
  total?: Maybe<Money>;
};

export type UsedAmount = {
  __typename?: 'UsedAmount';
  base: Money;
  taxes?: Maybe<Array<TaxAmount>>;
  totalRefundableTax?: Maybe<Money>;
  total?: Maybe<Money>;
};

export type TaxAmount = {
  __typename?: 'TaxAmount';
  value: Scalars['Float']['output'];
  currencyCode: Scalars['String']['output'];
  code: Scalars['String']['output'];
  category: Scalars['String']['output'];
};

export type Money = {
  __typename?: 'Money';
  value: Scalars['Float']['output'];
  currencyCode: Scalars['String']['output'];
};

export type RefundMethodOption = {
  __typename?: 'RefundMethodOption';
  id: Scalars['String']['output'];
  paymentDetails: Array<PaymentDetail>;
};

export type PaymentDetail = {
  __typename?: 'PaymentDetail';
  paymentMethod: PaymentMethod;
  amount: Money;
};

export type PaymentMethod = {
  __typename?: 'PaymentMethod';
  paymentType: Scalars['String']['output'];
  vendorCode?: Maybe<Scalars['String']['output']>;
  cardNumber?: Maybe<Scalars['String']['output']>;
  expiryDate?: Maybe<Scalars['String']['output']>;
};

export type RefundProposalReference = {
  __typename?: 'RefundProposalReference';
  refundProposalId: Scalars['String']['output'];
};

export type NonEligibilityReason = {
  __typename?: 'NonEligibilityReason';
  code: Scalars['String']['output'];
  title: Scalars['String']['output'];
};

export type Dictionaries = {
  __typename?: 'Dictionaries';
  currency: CurrencyInfo;
};

export type CurrencyInfo = {
  __typename?: 'CurrencyInfo';
  name?: Maybe<Scalars['String']['output']>;
  decimalPlaces?: Maybe<Scalars['Int']['output']>;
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
  RefundEligiblitiesInput: RefundEligiblitiesInput;
  Query: ResolverTypeWrapper<Record<PropertyKey, never>>;
  RetriveEligiblitiesResponse: ResolverTypeWrapper<RetriveEligiblitiesResponse>;
  EligiblitiesResponse: ResolverTypeWrapper<EligiblitiesResponse>;
  TotalRefund: ResolverTypeWrapper<TotalRefund>;
  TotalRefundAmounts: ResolverTypeWrapper<TotalRefundAmounts>;
  TotalPaidAmount: ResolverTypeWrapper<TotalPaidAmount>;
  TotalUsedAmount: ResolverTypeWrapper<TotalUsedAmount>;
  TotalPenaltyAmount: ResolverTypeWrapper<TotalPenaltyAmount>;
  TravelerRefund: ResolverTypeWrapper<TravelerRefund>;
  TravelDocument: ResolverTypeWrapper<TravelDocument>;
  RefundAmounts: ResolverTypeWrapper<RefundAmounts>;
  PaidAmount: ResolverTypeWrapper<PaidAmount>;
  TaxAmount: ResolverTypeWrapper<TaxAmount>;
  UsedAmount: ResolverTypeWrapper<UsedAmount>;
  Money: ResolverTypeWrapper<Money>;
  RefundMethodOption: ResolverTypeWrapper<RefundMethodOption>;
  PaymentDetail: ResolverTypeWrapper<PaymentDetail>;
  PaymentMethod: ResolverTypeWrapper<PaymentMethod>;
  RefundProposalReference: ResolverTypeWrapper<RefundProposalReference>;
  NonEligibilityReason: ResolverTypeWrapper<NonEligibilityReason>;
  Dictionaries: ResolverTypeWrapper<Dictionaries>;
  CurrencyInfo: ResolverTypeWrapper<CurrencyInfo>;
  Float: ResolverTypeWrapper<Scalars['Float']['output']>;
  Int: ResolverTypeWrapper<Scalars['Int']['output']>;
  _FieldSet: ResolverTypeWrapper<Scalars['_FieldSet']['output']>;
  _Any: ResolverTypeWrapper<Scalars['_Any']['output']>;
  _Service: ResolverTypeWrapper<_Service>;
  Boolean: ResolverTypeWrapper<Scalars['Boolean']['output']>;
  String: ResolverTypeWrapper<Scalars['String']['output']>;
};

/** Mapping between all available schema types and the resolvers parents */
export type ResolversParentTypes = {
  RefundEligiblitiesInput: RefundEligiblitiesInput;
  Query: Record<PropertyKey, never>;
  RetriveEligiblitiesResponse: RetriveEligiblitiesResponse;
  EligiblitiesResponse: EligiblitiesResponse;
  TotalRefund: TotalRefund;
  TotalRefundAmounts: TotalRefundAmounts;
  TotalPaidAmount: TotalPaidAmount;
  TotalUsedAmount: TotalUsedAmount;
  TotalPenaltyAmount: TotalPenaltyAmount;
  TravelerRefund: TravelerRefund;
  TravelDocument: TravelDocument;
  RefundAmounts: RefundAmounts;
  PaidAmount: PaidAmount;
  TaxAmount: TaxAmount;
  UsedAmount: UsedAmount;
  Money: Money;
  RefundMethodOption: RefundMethodOption;
  PaymentDetail: PaymentDetail;
  PaymentMethod: PaymentMethod;
  RefundProposalReference: RefundProposalReference;
  NonEligibilityReason: NonEligibilityReason;
  Dictionaries: Dictionaries;
  CurrencyInfo: CurrencyInfo;
  Float: Scalars['Float']['output'];
  Int: Scalars['Int']['output'];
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

export type RequiresDirectiveArgs = { fields: Scalars['_FieldSet']['input']; };
export type RequiresDirectiveResolver<Result, Parent, ContextType = any, Args = RequiresDirectiveArgs> = DirectiveResolverFn<Result, Parent, ContextType, Args>;

export type ProvidesDirectiveArgs = { fields: Scalars['_FieldSet']['input']; };
export type ProvidesDirectiveResolver<Result, Parent, ContextType = any, Args = ProvidesDirectiveArgs> = DirectiveResolverFn<Result, Parent, ContextType, Args>;

export type ExternalDirectiveArgs = { reason?: Maybe<Scalars['String']['input']>; };
export type ExternalDirectiveResolver<Result, Parent, ContextType = any, Args = ExternalDirectiveArgs> = DirectiveResolverFn<Result, Parent, ContextType, Args>;

export type TagDirectiveArgs = { name: Scalars['String']['input']; };
export type TagDirectiveResolver<Result, Parent, ContextType = any, Args = TagDirectiveArgs> = DirectiveResolverFn<Result, Parent, ContextType, Args>;

export type ExtendsDirectiveArgs = { };
export type ExtendsDirectiveResolver<Result, Parent, ContextType = any, Args = ExtendsDirectiveArgs> = DirectiveResolverFn<Result, Parent, ContextType, Args>;

export type QueryResolvers<ContextType = any, ParentType extends ResolversParentTypes['Query'] = ResolversParentTypes['Query']> = {
  RetriveOrderRefundEligiblities?: Resolver<Maybe<ResolversTypes['RetriveEligiblitiesResponse']>, ParentType, ContextType, RequireFields<QueryRetriveOrderRefundEligiblitiesArgs, 'input'>>;
  _service?: Resolver<ResolversTypes['_Service'], ParentType, ContextType>;
};

export type RetriveEligiblitiesResponseResolvers<ContextType = any, ParentType extends ResolversParentTypes['RetriveEligiblitiesResponse'] = ResolversParentTypes['RetriveEligiblitiesResponse']> = {
  system?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  data?: Resolver<Maybe<ResolversTypes['EligiblitiesResponse']>, ParentType, ContextType>;
};

export type EligiblitiesResponseResolvers<ContextType = any, ParentType extends ResolversParentTypes['EligiblitiesResponse'] = ResolversParentTypes['EligiblitiesResponse']> = {
  orderId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  refundStatus?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  totalRefund?: Resolver<Maybe<ResolversTypes['TotalRefund']>, ParentType, ContextType>;
  travelers?: Resolver<Array<ResolversTypes['TravelerRefund']>, ParentType, ContextType>;
  refundProposalReferences?: Resolver<Array<ResolversTypes['RefundProposalReference']>, ParentType, ContextType>;
  nonEligibilityReasons?: Resolver<Maybe<Array<ResolversTypes['NonEligibilityReason']>>, ParentType, ContextType>;
  dictionaries?: Resolver<Maybe<ResolversTypes['Dictionaries']>, ParentType, ContextType>;
};

export type TotalRefundResolvers<ContextType = any, ParentType extends ResolversParentTypes['TotalRefund'] = ResolversParentTypes['TotalRefund']> = {
  totalRefundAmounts?: Resolver<Maybe<ResolversTypes['TotalRefundAmounts']>, ParentType, ContextType>;
  totalPaidAmount?: Resolver<Maybe<ResolversTypes['TotalPaidAmount']>, ParentType, ContextType>;
  totalUsedAmount?: Resolver<Maybe<ResolversTypes['TotalUsedAmount']>, ParentType, ContextType>;
  totalPenalty?: Resolver<Maybe<ResolversTypes['TotalPenaltyAmount']>, ParentType, ContextType>;
};

export type TotalRefundAmountsResolvers<ContextType = any, ParentType extends ResolversParentTypes['TotalRefundAmounts'] = ResolversParentTypes['TotalRefundAmounts']> = {
  total?: Resolver<ResolversTypes['Money'], ParentType, ContextType>;
};

export type TotalPaidAmountResolvers<ContextType = any, ParentType extends ResolversParentTypes['TotalPaidAmount'] = ResolversParentTypes['TotalPaidAmount']> = {
  total?: Resolver<ResolversTypes['Money'], ParentType, ContextType>;
};

export type TotalUsedAmountResolvers<ContextType = any, ParentType extends ResolversParentTypes['TotalUsedAmount'] = ResolversParentTypes['TotalUsedAmount']> = {
  total?: Resolver<ResolversTypes['Money'], ParentType, ContextType>;
};

export type TotalPenaltyAmountResolvers<ContextType = any, ParentType extends ResolversParentTypes['TotalPenaltyAmount'] = ResolversParentTypes['TotalPenaltyAmount']> = {
  total?: Resolver<ResolversTypes['Money'], ParentType, ContextType>;
};

export type TravelerRefundResolvers<ContextType = any, ParentType extends ResolversParentTypes['TravelerRefund'] = ResolversParentTypes['TravelerRefund']> = {
  travelerId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  totalRefund?: Resolver<Maybe<ResolversTypes['TotalRefund']>, ParentType, ContextType>;
  travelDocuments?: Resolver<Array<ResolversTypes['TravelDocument']>, ParentType, ContextType>;
};

export type TravelDocumentResolvers<ContextType = any, ParentType extends ResolversParentTypes['TravelDocument'] = ResolversParentTypes['TravelDocument']> = {
  travelDocumentId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  documentType?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  status?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  seatIds?: Resolver<Maybe<Array<ResolversTypes['String']>>, ParentType, ContextType>;
  serviceIds?: Resolver<Maybe<Array<ResolversTypes['String']>>, ParentType, ContextType>;
  refundAmounts?: Resolver<ResolversTypes['RefundAmounts'], ParentType, ContextType>;
  paidAmount?: Resolver<ResolversTypes['PaidAmount'], ParentType, ContextType>;
  usedAmount?: Resolver<ResolversTypes['UsedAmount'], ParentType, ContextType>;
  penalty?: Resolver<ResolversTypes['Money'], ParentType, ContextType>;
  refundMethodOptions?: Resolver<Array<ResolversTypes['RefundMethodOption']>, ParentType, ContextType>;
};

export type RefundAmountsResolvers<ContextType = any, ParentType extends ResolversParentTypes['RefundAmounts'] = ResolversParentTypes['RefundAmounts']> = {
  base?: Resolver<ResolversTypes['Money'], ParentType, ContextType>;
  taxes?: Resolver<Maybe<Array<ResolversTypes['TaxAmount']>>, ParentType, ContextType>;
  totalTaxes?: Resolver<Maybe<ResolversTypes['Money']>, ParentType, ContextType>;
  total?: Resolver<ResolversTypes['Money'], ParentType, ContextType>;
};

export type PaidAmountResolvers<ContextType = any, ParentType extends ResolversParentTypes['PaidAmount'] = ResolversParentTypes['PaidAmount']> = {
  base?: Resolver<ResolversTypes['Money'], ParentType, ContextType>;
  taxes?: Resolver<Maybe<Array<ResolversTypes['TaxAmount']>>, ParentType, ContextType>;
  totalRefundableTax?: Resolver<Maybe<ResolversTypes['Money']>, ParentType, ContextType>;
  total?: Resolver<Maybe<ResolversTypes['Money']>, ParentType, ContextType>;
};

export type UsedAmountResolvers<ContextType = any, ParentType extends ResolversParentTypes['UsedAmount'] = ResolversParentTypes['UsedAmount']> = {
  base?: Resolver<ResolversTypes['Money'], ParentType, ContextType>;
  taxes?: Resolver<Maybe<Array<ResolversTypes['TaxAmount']>>, ParentType, ContextType>;
  totalRefundableTax?: Resolver<Maybe<ResolversTypes['Money']>, ParentType, ContextType>;
  total?: Resolver<Maybe<ResolversTypes['Money']>, ParentType, ContextType>;
};

export type TaxAmountResolvers<ContextType = any, ParentType extends ResolversParentTypes['TaxAmount'] = ResolversParentTypes['TaxAmount']> = {
  value?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  currencyCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  code?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  category?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type MoneyResolvers<ContextType = any, ParentType extends ResolversParentTypes['Money'] = ResolversParentTypes['Money']> = {
  value?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  currencyCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type RefundMethodOptionResolvers<ContextType = any, ParentType extends ResolversParentTypes['RefundMethodOption'] = ResolversParentTypes['RefundMethodOption']> = {
  id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  paymentDetails?: Resolver<Array<ResolversTypes['PaymentDetail']>, ParentType, ContextType>;
};

export type PaymentDetailResolvers<ContextType = any, ParentType extends ResolversParentTypes['PaymentDetail'] = ResolversParentTypes['PaymentDetail']> = {
  paymentMethod?: Resolver<ResolversTypes['PaymentMethod'], ParentType, ContextType>;
  amount?: Resolver<ResolversTypes['Money'], ParentType, ContextType>;
};

export type PaymentMethodResolvers<ContextType = any, ParentType extends ResolversParentTypes['PaymentMethod'] = ResolversParentTypes['PaymentMethod']> = {
  paymentType?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  vendorCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  cardNumber?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  expiryDate?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
};

export type RefundProposalReferenceResolvers<ContextType = any, ParentType extends ResolversParentTypes['RefundProposalReference'] = ResolversParentTypes['RefundProposalReference']> = {
  refundProposalId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type NonEligibilityReasonResolvers<ContextType = any, ParentType extends ResolversParentTypes['NonEligibilityReason'] = ResolversParentTypes['NonEligibilityReason']> = {
  code?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  title?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type DictionariesResolvers<ContextType = any, ParentType extends ResolversParentTypes['Dictionaries'] = ResolversParentTypes['Dictionaries']> = {
  currency?: Resolver<ResolversTypes['CurrencyInfo'], ParentType, ContextType>;
};

export type CurrencyInfoResolvers<ContextType = any, ParentType extends ResolversParentTypes['CurrencyInfo'] = ResolversParentTypes['CurrencyInfo']> = {
  name?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  decimalPlaces?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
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
  RetriveEligiblitiesResponse?: RetriveEligiblitiesResponseResolvers<ContextType>;
  EligiblitiesResponse?: EligiblitiesResponseResolvers<ContextType>;
  TotalRefund?: TotalRefundResolvers<ContextType>;
  TotalRefundAmounts?: TotalRefundAmountsResolvers<ContextType>;
  TotalPaidAmount?: TotalPaidAmountResolvers<ContextType>;
  TotalUsedAmount?: TotalUsedAmountResolvers<ContextType>;
  TotalPenaltyAmount?: TotalPenaltyAmountResolvers<ContextType>;
  TravelerRefund?: TravelerRefundResolvers<ContextType>;
  TravelDocument?: TravelDocumentResolvers<ContextType>;
  RefundAmounts?: RefundAmountsResolvers<ContextType>;
  PaidAmount?: PaidAmountResolvers<ContextType>;
  TaxAmount?: TaxAmountResolvers<ContextType>;
  UsedAmount?: UsedAmountResolvers<ContextType>;
  Money?: MoneyResolvers<ContextType>;
  RefundMethodOption?: RefundMethodOptionResolvers<ContextType>;
  PaymentDetail?: PaymentDetailResolvers<ContextType>;
  PaymentMethod?: PaymentMethodResolvers<ContextType>;
  RefundProposalReference?: RefundProposalReferenceResolvers<ContextType>;
  NonEligibilityReason?: NonEligibilityReasonResolvers<ContextType>;
  Dictionaries?: DictionariesResolvers<ContextType>;
  CurrencyInfo?: CurrencyInfoResolvers<ContextType>;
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
