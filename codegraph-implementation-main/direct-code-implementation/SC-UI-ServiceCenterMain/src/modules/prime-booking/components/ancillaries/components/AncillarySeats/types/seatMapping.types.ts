import { Passengers } from "@/modules/prime-booking/components/ancillaries/components/AncillarySeats/types/passenger.types"
import { Flightsegments } from "@/modules/prime-booking/components/ancillaries/components/AncillarySeats/types/segmentTab.types"

export interface SeatMappingProps{
    flightSegment:Flightsegments,
    selectedpassenger:string,
    passengers:Passengers[],
}

export type TravelerPrice = {
  base: number,
  total: number,
  currencyCode: string,
  totalTaxes: number,
  discount?: {
    originalTotal: number,
    discountCode: string,
  };
};

export interface Traveler{
    id: string,
    seatAvailabilityStatus: string,
    seatCharacteristicsCodes: string[];
    prices: TravelerPrice;
}

export interface SeatData{
    id:string,
    seatnumber:string,
    bundleId?: string,
    traveler:Traveler[],
}

export interface seatsByFlight{
    FlightId:string,
    operationAirline:string,
    seatData:SeatData[],
    flightDetails:Flightsegments,
}
export interface SelectedSeat{
    selectedPassenger:string
    SelectionDetails:seatsByFlight[]
}

export interface confrimedSeats{
    Seat:AddedSeat[],
}

export interface UpdatedSelectedSeat{
    selectedPassenger:string
    SelectionDetails:seatsByFlight[]
}
export interface DeckDimensions {
  width: number;
  length: number;
  exitRowsX: number[];
  startWingsX: number;
  endWingsX: number;
}

export interface FirstAvailableSeat {
  seatNumber: string;
  x: number;
}

export interface CheapestSeat {
  cabin: string;
  seatNumber: string;
  travelers: Traveler[];
  coordinates: Coordinates;
}

export interface AssociatedOfferItem {
  id: string;
  type: string;
  href: string;
}

export interface Facility {
  code: string;
  column: string;
  row: string;
  position: string;
  coordinates: Coordinates;
}

export interface Coordinates {
  x: number;
  y: number;
}
export interface Seat {
  cabin: string;
  seatNumber: string;
  travelers: Traveler[];
  coordinates: Coordinates;
}

export interface Deck{
    deckType:string;
    deckDimensions:DeckDimensions;
    firstAvailableSeat:FirstAvailableSeat;
    cheapestSeat:CheapestSeat;
    facilities:Facility[];
    seats:Seat[];
}


export interface SeatMap{
    computedCoordinates : boolean;
    decks:Deck[];
}


export interface WingClasses {
  wingAreaRow: string;
  wingAreaRowFirst: string;
  wingAreaRowLast: string;
  wingAreaRowFirstAndLast: string;
}


export interface GetWingAreaRowStyleOptions {
  x: number;
  startWings?: number;  
  endWings?: number;   
  baseRowClass?: string;
  wingClasses?: WingClasses;
}

export interface ConfrimedSeatDetails{
    seatID:string | null,
    seatNumber:string,
    travelerId:string,
    price:number,
    currencyCode:string,
    seatCharacteristics:string[],
    isExempted:boolean,
    isChargeable:boolean,
    bundleId?: string,
    bundleType?: string,
    bundleName?: string,
    bundleCode?: string,
}

export interface AddedSeat{
    flightID:string,
    seat:ConfrimedSeatDetails[],
    noSelection:boolean,
    operationAirline:string,
}