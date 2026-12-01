export interface Offers{
    connections: Connection[]
}

export interface Connection{
    origin: string
    destination: string
    depatureLocationName: string
    depatureLocationCode: string
    depatureFormatedDay: string
    depatureFormatedDate: string
    depatureFormatedTime: string
    depatureYear: string
    arrivalLocationName: string
    arrivalLocationCode: string
    arrivalFormatedDay: string
    arrivalFormatedDate: string
    arrivalFormatedTime: string
    arrivalYear: string
    formattedTotalDuration: string
    daysIndication: string
    stopsCode: string[]
    passengersCount: PassengerCount[]
    operators: FlightOperators[]
    flightNumbers: AircraftNumbers[]
    farecard: FarecardsData
}

export interface PassengerCount{
    passengerTypes: string
    passengerCounts: number
}

export interface FlightOperators{
    operatorsName: string
    operatorCode?: string
}

export interface AircraftNumbers{
    flightoperatorcode: string
    operatorNumbers: string
}

export interface FarecardsData{
    SKUName: string
    SKUCode:string
    totalPrice: number
    curCode: string
    priceDifference?: number
    bookingClasses?: string[]
    originalPrice?: number | null
}
export interface FlightsData{
    flightSegments: FlightSegments[]
}

export interface FlightSegments{
    flightId: number
    departure: string
    arrival: string
    marketingOperatorCode: string
    marketingFlightNumber: string
}
