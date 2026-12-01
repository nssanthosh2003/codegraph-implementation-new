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

export type CancellationAndRefundInput = {
  orderId: Scalars['String']['input'];
  lastName?: InputMaybe<Scalars['String']['input']>;
  refundProposalIds: Array<Scalars['String']['input']>;
};

export type Mutation = {
  __typename?: 'Mutation';
  CancellationAndRefund?: Maybe<CancellationRefundResponse>;
};

export type MutationCancellationAndRefundArgs = {
  input: CancellationAndRefundInput;
};

export type CancellationRefundResponse = {
  __typename?: 'CancellationRefundResponse';
  orderId?: Maybe<Scalars['String']['output']>;
  totalRefund?: Maybe<TotalRefund>;
  travelers?: Maybe<Array<TravelerCancellation>>;
  dictionaries?: Maybe<Dictionaries>;
  errors?: Maybe<Array<CancellationError>>;
};

export type TotalRefund = {
  __typename?: 'TotalRefund';
  totalRefundAmounts?: Maybe<TotalRefundAmounts>;
  totalPaidAmount?: Maybe<TotalPaidAmount>;
  totalUsedAmount?: Maybe<TotalUsedAmount>;
  totalNonRefundableAmount?: Maybe<TotalNonRefundableAmount>;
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

export type TotalNonRefundableAmount = {
  __typename?: 'TotalNonRefundableAmount';
  taxes?: Maybe<Array<TaxAmount>>;
  totalTaxes?: Maybe<Money>;
  fees?: Maybe<Array<FeeAmount>>;
  totalFees?: Maybe<Money>;
};

export type FeeAmount = {
  __typename?: 'FeeAmount';
  value: Scalars['Float']['output'];
  currencyCode: Scalars['String']['output'];
  code: Scalars['String']['output'];
  nature?: Maybe<Scalars['String']['output']>;
};

export type TravelerCancellation = {
  __typename?: 'TravelerCancellation';
  travelerId: Scalars['String']['output'];
  totalRefund?: Maybe<TotalRefund>;
  travelDocuments: Array<CancellationDocument>;
};

export type CancellationDocument = {
  __typename?: 'CancellationDocument';
  travelDocumentId: Scalars['String']['output'];
  documentType: Scalars['String']['output'];
  status: Scalars['String']['output'];
  refundAmounts: RefundAmounts;
  paidAmount: PaidAmount;
  usedAmount: UsedAmount;
  paymentDetails: Array<PaymentDetail>;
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

export type CancellationError = {
  __typename?: 'CancellationError';
  code?: Maybe<Scalars['String']['output']>;
  title?: Maybe<Scalars['String']['output']>;
  detail?: Maybe<Scalars['String']['output']>;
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
  CancellationAndRefundInput: CancellationAndRefundInput;
  Mutation: ResolverTypeWrapper<Record<PropertyKey, never>>;
  CancellationRefundResponse: ResolverTypeWrapper<CancellationRefundResponse>;
  TotalRefund: ResolverTypeWrapper<TotalRefund>;
  TotalRefundAmounts: ResolverTypeWrapper<TotalRefundAmounts>;
  TotalPaidAmount: ResolverTypeWrapper<TotalPaidAmount>;
  TotalUsedAmount: ResolverTypeWrapper<TotalUsedAmount>;
  TotalNonRefundableAmount: ResolverTypeWrapper<TotalNonRefundableAmount>;
  FeeAmount: ResolverTypeWrapper<FeeAmount>;
  TravelerCancellation: ResolverTypeWrapper<TravelerCancellation>;
  CancellationDocument: ResolverTypeWrapper<CancellationDocument>;
  RefundAmounts: ResolverTypeWrapper<RefundAmounts>;
  PaidAmount: ResolverTypeWrapper<PaidAmount>;
  TaxAmount: ResolverTypeWrapper<TaxAmount>;
  UsedAmount: ResolverTypeWrapper<UsedAmount>;
  Money: ResolverTypeWrapper<Money>;
  PaymentDetail: ResolverTypeWrapper<PaymentDetail>;
  PaymentMethod: ResolverTypeWrapper<PaymentMethod>;
  CancellationError: ResolverTypeWrapper<CancellationError>;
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
  CancellationAndRefundInput: CancellationAndRefundInput;
  Mutation: Record<PropertyKey, never>;
  CancellationRefundResponse: CancellationRefundResponse;
  TotalRefund: TotalRefund;
  TotalRefundAmounts: TotalRefundAmounts;
  TotalPaidAmount: TotalPaidAmount;
  TotalUsedAmount: TotalUsedAmount;
  TotalNonRefundableAmount: TotalNonRefundableAmount;
  FeeAmount: FeeAmount;
  TravelerCancellation: TravelerCancellation;
  CancellationDocument: CancellationDocument;
  RefundAmounts: RefundAmounts;
  PaidAmount: PaidAmount;
  TaxAmount: TaxAmount;
  UsedAmount: UsedAmount;
  Money: Money;
  PaymentDetail: PaymentDetail;
  PaymentMethod: PaymentMethod;
  CancellationError: CancellationError;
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

export type MutationResolvers<ContextType = any, ParentType extends ResolversParentTypes['Mutation'] = ResolversParentTypes['Mutation']> = {
  CancellationAndRefund?: Resolver<Maybe<ResolversTypes['CancellationRefundResponse']>, ParentType, ContextType, RequireFields<MutationCancellationAndRefundArgs, 'input'>>;
};

export type CancellationRefundResponseResolvers<ContextType = any, ParentType extends ResolversParentTypes['CancellationRefundResponse'] = ResolversParentTypes['CancellationRefundResponse']> = {
  orderId?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  totalRefund?: Resolver<Maybe<ResolversTypes['TotalRefund']>, ParentType, ContextType>;
  travelers?: Resolver<Maybe<Array<ResolversTypes['TravelerCancellation']>>, ParentType, ContextType>;
  dictionaries?: Resolver<Maybe<ResolversTypes['Dictionaries']>, ParentType, ContextType>;
  errors?: Resolver<Maybe<Array<ResolversTypes['CancellationError']>>, ParentType, ContextType>;
};

export type TotalRefundResolvers<ContextType = any, ParentType extends ResolversParentTypes['TotalRefund'] = ResolversParentTypes['TotalRefund']> = {
  totalRefundAmounts?: Resolver<Maybe<ResolversTypes['TotalRefundAmounts']>, ParentType, ContextType>;
  totalPaidAmount?: Resolver<Maybe<ResolversTypes['TotalPaidAmount']>, ParentType, ContextType>;
  totalUsedAmount?: Resolver<Maybe<ResolversTypes['TotalUsedAmount']>, ParentType, ContextType>;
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

export type TravelerCancellationResolvers<ContextType = any, ParentType extends ResolversParentTypes['TravelerCancellation'] = ResolversParentTypes['TravelerCancellation']> = {
  travelerId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  totalRefund?: Resolver<Maybe<ResolversTypes['TotalRefund']>, ParentType, ContextType>;
  travelDocuments?: Resolver<Array<ResolversTypes['CancellationDocument']>, ParentType, ContextType>;
};

export type CancellationDocumentResolvers<ContextType = any, ParentType extends ResolversParentTypes['CancellationDocument'] = ResolversParentTypes['CancellationDocument']> = {
  travelDocumentId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  documentType?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  status?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  refundAmounts?: Resolver<ResolversTypes['RefundAmounts'], ParentType, ContextType>;
  paidAmount?: Resolver<ResolversTypes['PaidAmount'], ParentType, ContextType>;
  usedAmount?: Resolver<ResolversTypes['UsedAmount'], ParentType, ContextType>;
  paymentDetails?: Resolver<Array<ResolversTypes['PaymentDetail']>, ParentType, ContextType>;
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

export type CancellationErrorResolvers<ContextType = any, ParentType extends ResolversParentTypes['CancellationError'] = ResolversParentTypes['CancellationError']> = {
  code?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  title?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  detail?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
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
  Mutation?: MutationResolvers<ContextType>;
  CancellationRefundResponse?: CancellationRefundResponseResolvers<ContextType>;
  TotalRefund?: TotalRefundResolvers<ContextType>;
  TotalRefundAmounts?: TotalRefundAmountsResolvers<ContextType>;
  TotalPaidAmount?: TotalPaidAmountResolvers<ContextType>;
  TotalUsedAmount?: TotalUsedAmountResolvers<ContextType>;
  TravelerCancellation?: TravelerCancellationResolvers<ContextType>;
  CancellationDocument?: CancellationDocumentResolvers<ContextType>;
  RefundAmounts?: RefundAmountsResolvers<ContextType>;
  PaidAmount?: PaidAmountResolvers<ContextType>;
  TaxAmount?: TaxAmountResolvers<ContextType>;
  UsedAmount?: UsedAmountResolvers<ContextType>;
  Money?: MoneyResolvers<ContextType>;
  PaymentDetail?: PaymentDetailResolvers<ContextType>;
  PaymentMethod?: PaymentMethodResolvers<ContextType>;
  CancellationError?: CancellationErrorResolvers<ContextType>;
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
