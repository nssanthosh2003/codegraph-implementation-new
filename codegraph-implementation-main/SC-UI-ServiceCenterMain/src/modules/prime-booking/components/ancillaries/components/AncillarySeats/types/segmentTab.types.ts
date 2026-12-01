import { Passengers } from "@/modules/prime-booking/components/ancillaries/components/AncillarySeats/types/passenger.types"

export interface Flightsegments {
    flightId: string,
    origin: string,
    destination: string,
    label: string,
    operatingAirlineCode: string,
    operatingAirline:string,
}

export interface SegmentTabClickProps{
    boundIndex:number,
    segmentIndex:number,
    flightId:string,
}

export interface Segmentprops{
    flightsegments:Flightsegments[][],
    passengers:Passengers[]
}

export interface TotalBarProps {
    FlightSegment: Flightsegments[][];
}
