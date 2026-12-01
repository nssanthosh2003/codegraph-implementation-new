import { Flightsegments } from '../../SegmentTab/Components/SegmentTab.types'

export interface Passengers{
    firstName:string,
    lastName:string,
    id:string,
    title:string,
    passengertype:string,
}


export interface PassengerTabProps{
    passengers:Passengers[],
    selectedpassenger:string,
    flightSegment:Flightsegments[][],
}