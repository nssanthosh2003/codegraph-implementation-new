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
};

export type UpdateSeatInput = {
  checkoutId: Scalars['String']['input'];
  seats: Array<SeatUpdateInput>;
};

export type SeatUpdateInput = {
  id: Scalars['String']['input'];
  flightId: Scalars['String']['input'];
  seatSelections: SeatSelectionInput;
};

export type SeatSelectionInput = {
  seatNumber: Scalars['String']['input'];
  travelerId: Scalars['String']['input'];
};

export type UpdateSeatResponse = {
  success: Scalars['Boolean']['output'];
  message?: Maybe<Scalars['String']['output']>;
  data?: Maybe<UpdateSeatData>;
  errors?: Maybe<Array<UpdateSeatError>>;
};

export type UpdateSeatData = {
  checkoutId: Scalars['String']['output'];
  seats: Array<UpdatedSeat>;
};

export type UpdatedSeat = {
  id: Scalars['String']['output'];
  seatId: Scalars['String']['output'];
  flightId: Scalars['String']['output'];
  seatSelections: UpdatedSeatSelection;
};

export type UpdatedSeatSelection = {
  seatNumber: Scalars['String']['output'];
  travelerId: Scalars['String']['output'];
  price?: Maybe<Scalars['Float']['output']>;
  currency?: Maybe<Scalars['String']['output']>;
};

export type UpdateSeatError = {
  code: Scalars['String']['output'];
  severity: Scalars['String']['output'];
  message: Scalars['String']['output'];
  field?: Maybe<Scalars['String']['output']>;
};