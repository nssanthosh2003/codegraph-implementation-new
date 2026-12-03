import { Seat } from "@/modules/prime-booking/components/ancillaries/components/AncillarySeats/types/seatMapping.types";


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