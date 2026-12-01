export interface Flight{
    flightId:string,
    origin:string,
    destination:string,
    marketingAirlineCode:string,
    marketingAirlineNumber:string,
    operationAirlineName:string,
    aircraftName:string,
}

export interface Passenger{
    passengerId:string,
    firstName:string,
    lastName:string,
    passengerType:string,
    title:string,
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

export interface SelectedSeat{
    selectedPassenger:string
    SelectionDetails:seatsByFlight[]
}

export interface seatsByFlight{
    FlightId:string,
    operationAirline:string,
    seatData:SeatData[],
    flightDetails:Flight,
}

export interface SeatData{
    id:string,
    seatnumber:string,
    traveler:Traveler[],
}

export interface AssociatedOfferItem {
    href: string;
    id: string;
    type: string;
}

export interface Traveler{
    id: string,
    seatAvailabilityStatus: string,
    seatCharacteristicsCodes: string[];
    prices: TravelerPrice;
    associatedOfferItem?: AssociatedOfferItem;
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

export interface SeatTooltipData {
    seat:Seat[]
    seatID:string
    currencyCode:string
}

export interface TooltipContent {
    seatID:string,
    seatType:string,
    cabinType:string,
    price:any,
    originalPrice:string | null,
    discount:any,
    status:string,
}

export interface PositionProps{
    colIndex:number,
    rowIndex:number,
    gridHeight:number,
    gridWidth:number,
}

export interface HoverSeatData{
    content:TooltipContent,
    position:any,
    TooltipPosition:string,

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