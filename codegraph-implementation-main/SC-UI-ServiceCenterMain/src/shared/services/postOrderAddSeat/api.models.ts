import { InputMaybe, Scalars } from "../searchPanel";

export type Maybe<T> = T | null;

export type AssociatedOfferItem = {
  href: string;
  id: string;
  type: string;
};

export type Warning = {
  code?: Maybe<string>;
  detail?: Maybe<string>;
};

export type Location = {
  locationCode?: Maybe<string>;
};

export type Flight = {
  marketingAirlineCode?: Maybe<string>;
  marketingFlightNumber?: Maybe<string>;
  departure?: Maybe<Location>;
  arrival?: Maybe<Location>;
  aircraftCode?: Maybe<string>;
  aircraftConfigurationVersion?: Maybe<string>;
  cabin?: Maybe<string>;
};

export type SeatSelection = {
  seatNumber?: Maybe<string>;
  travelerId?: Maybe<string>;
};

export type Discount = {
  originalTotal?: Maybe<number>;
  discountCode?: Maybe<string>;
};

export type Price = {
  base?: Maybe<number>;
  total?: Maybe<number>;
  currencyCode?: Maybe<string>;
  totalTaxes?: Maybe<number>;
  discount?: Maybe<Discount>;
};

export type TravelerPricing = {
  id?: Maybe<string>;
  associatedOfferItem?: Maybe<AssociatedOfferItem>;
  seatAvailabilityStatus?: Maybe<string>;
  seatCharacteristicsCodes?: Maybe<Array<Maybe<string>>>;
  prices?: Maybe<Array<Maybe<Price>>>;
};

export type Coordinates = {
  x?: Maybe<number>;
  y?: Maybe<number>;
};

export type CheapestSeat = {
  cabin?: Maybe<string>;
  seatNumber?: Maybe<string>;
  travelers?: Maybe<Array<Maybe<TravelerPricing>>>;
  coordinates?: Maybe<Coordinates>;
};

export type Facility = {
  code?: Maybe<string>;
  column?: Maybe<string>;
  row?: Maybe<string>;
  position?: Maybe<string>;
};

export type Seat = {
  cabin?: Maybe<string>;
  seatNumber?: Maybe<string>;
  travelers?: Maybe<Array<Maybe<TravelerPricing>>>;
  coordinates?: Maybe<Coordinates>;
};

export type DeckDimensions = {
  width?: Maybe<number>;
  length?: Maybe<number>;
  exitRowsX?: Maybe<Array<Maybe<number>>>;
  startWingsX?: Maybe<number>;
  endWingsX?: Maybe<number>;
};

export type FirstAvailableSeat = {
  seatNumber?: Maybe<string>;
  x?: Maybe<number>;
};

export type Deck = {
  deckType?: Maybe<string>;
  deckDimensions?: Maybe<DeckDimensions>;
  firstAvailableSeat?: Maybe<FirstAvailableSeat>;
  cheapestSeat?: Maybe<CheapestSeat>;
  facilities?: Maybe<Array<Maybe<Facility>>>;
  seats?: Maybe<Array<Maybe<Seat>>>;
};

export type SeatMap = {
  computedCoordinates?: Maybe<boolean>;
  decks?: Maybe<Array<Maybe<Deck>>>;
};

export type PostOrderSeatMapData = {
  seatSelections?: Maybe<Array<Maybe<SeatSelection>>>;
  flight?: Maybe<Flight>;
  seatmaps?: Maybe<Array<Maybe<SeatMap>>>;
};

export type PostOrderSeatMapResponse = {
  warnings?: Maybe<Array<Maybe<Warning>>>;
  data?: Maybe<PostOrderSeatMapData>;
  dataLists?: Maybe<any>;
};

export type GetSeatMapByOrderIdQueryResponse = {
  getSeatMapByOrderId: PostOrderSeatMapResponse;
};

// Add seat input types
export type PostOrderSeatInput = {
  orderId: string;
  lastName: string;
  traveller: Array<{
    id: string;
    seat: {
      flightId: string;
      seat: string;
      associatedOfferItem: AssociatedOfferItem;
    };
  }>;
};

export type PostOrderSeatCharacteristic = {
  code?: Maybe<string>;
};

export type PostOrderSeatDataItem = {
  id?: Maybe<string>;
  flightId?: Maybe<string>;
  seat?: Maybe<Array<Maybe<{
    seatNumber?: Maybe<string>;
    travelerId?: Maybe<string>;
    seatCharacteristics?: Maybe<Array<Maybe<PostOrderSeatCharacteristic>>>;
    isExempted?: Maybe<boolean>;
    isChargeable?: Maybe<boolean>;
  }>>>;
};

export type AddPostOrderSeatPayload = {
  data?: Maybe<Array<Maybe<PostOrderSeatDataItem>>>;
  dataLists?: Maybe<any>;
};

export type AddPostOrderSeatMutationResponse = {
  addPostOrderSeats: AddPostOrderSeatPayload;
};


