import { InputMaybe, Scalars } from "../searchPanel"

export type Maybe<T> = T | null

export type Warning = {
  __typename?: 'Warning'
  code?: Maybe<string>
  detail?: Maybe<string>
}

export type Location = {
  __typename?: 'Location'
  locationCode?: Maybe<string>
}

export type Flight = {
  __typename?: 'Flight'
  marketingAirlineCode?: Maybe<string>
  marketingFlightNumber?: Maybe<string>
  departure?: Maybe<Location>
  arrival?: Maybe<Location>
  aircraftCode?: Maybe<string>
  aircraftConfigurationVersion?: Maybe<string>
  cabin?: Maybe<string>
}

export type SeatSelection = {
  __typename?: 'SeatSelection'
  seatNumber?: Maybe<string>
  travelerId?: Maybe<string>
}

export type Discount = {
  __typename?: 'Discount'
  originalTotal?: Maybe<number>
  discountCode?: Maybe<string>
}

export type Price = {
  __typename?: 'Price'
  base?: Maybe<number>
  total?: Maybe<number>
  currencyCode?: Maybe<string>
  totalTaxes?: Maybe<number>
  discount?: Maybe<Discount>
}

export type TravelerPricing = {
  __typename?: 'TravelerPricing'
  id?: Maybe<string>
  seatAvailabilityStatus?: Maybe<string>
  seatCharacteristicsCodes?: Maybe<Array<Maybe<string>>>
  prices?: Maybe<Array<Maybe<Price>>>
}

export type Coordinates = {
  __typename?: 'Coordinates'
  x?: Maybe<number>
  y?: Maybe<number>
}

export type CheapestSeat = {
  __typename?: 'CheapestSeat'
  cabin?: Maybe<string>
  seatNumber?: Maybe<string>
  travelers?: Maybe<Array<Maybe<TravelerPricing>>>
  coordinates?: Maybe<Coordinates>
}

export type Facility = {
  __typename?: 'Facility'
  code?: Maybe<string>
  column?: Maybe<string>
  row?: Maybe<string>
  position?: Maybe<string>
}

export type Seat = {
  __typename?: 'Seat'
  cabin?: Maybe<string>
  seatNumber?: Maybe<string>
  travelers?: Maybe<Array<Maybe<TravelerPricing>>>
  coordinates?: Maybe<Coordinates>
}

export type DeckDimensions = {
  __typename?: 'DeckDimensions'
  width?: Maybe<number>
  length?: Maybe<number>
  exitRowsX?: Maybe<Array<Maybe<number>>>
  startWingsX?: Maybe<number>
  endWingsX?: Maybe<number>
}

export type FirstAvailableSeat = {
  __typename?: 'FirstAvailableSeat'
  seatNumber?: Maybe<string>
  x?: Maybe<number>
}

export type Deck = {
  __typename?: 'Deck'
  deckType?: Maybe<string>
  deckDimensions?: Maybe<DeckDimensions>
  firstAvailableSeat?: Maybe<FirstAvailableSeat>
  cheapestSeat?: Maybe<CheapestSeat>
  facilities?: Maybe<Array<Maybe<Facility>>>
  seats?: Maybe<Array<Maybe<Seat>>>
}

export type SeatMap = {
  __typename?: 'SeatMap'
  computedCoordinates?: Maybe<boolean>
  decks?: Maybe<Array<Maybe<Deck>>>
}

export type PostSeatMapData = {
  __typename?: 'PostSeatMapData'
  seatSelections?: Maybe<Array<Maybe<SeatSelection>>>
  flight?: Maybe<Flight>
  seatmaps?: Maybe<Array<Maybe<SeatMap>>>
}

export type PostSeatMapResponse = {
  __typename?: 'PostSeatMapResponse'
  warnings?: Maybe<Array<Maybe<Warning>>>
  data?: Maybe<PostSeatMapData>
  dataLists?: Maybe<any>
}

export type GetSeatMapByOrderIdQueryResponse = {
  getSeatMapByOrderId: PostSeatMapResponse
}

export interface PostSeatMapInput {
  orderId: string
  flightId: string
  params?: InputMaybe<SeatQueryParams>;
}

export type SeatQueryParams = {
  promotionAirlineCode?: InputMaybe<Scalars['String']['input']>;
  promotionCode?: InputMaybe<Scalars['String']['input']>;
  lastName?: InputMaybe<Scalars['String']['input']>;
};
