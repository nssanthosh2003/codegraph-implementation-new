export interface PriceBreakdownProps {
    isOpen: boolean
    onClose: ()=>void
    loading: boolean
    error?: string
    passengers: PassengerPriceBreakdown[]
    total?: TotalPriceBreakdown
}

export interface PassengerPriceBreakdown {
    name: string
    passengerType: string
    flights: Flight
    seats?: Seat
    services: Service[]
}

export interface TotalPriceBreakdown {
    flightsBaseFare: string
    flightsFees?: string
    flightsTax?: string
    flightsSurcharge?: string
    travelExtras?: string
    grandTotal: string
}

interface Flight {
    pricebreakdown: PriceBreakdown
}

export interface Seat {
    count: number
    total: string
}

export interface Service {
    flight: string
    name: string
    quantity: number
    pricebreakdown: PriceBreakdown
}

interface PriceBreakdown {
    base: string
    total: string
    totalTaxes: string
    taxes: Taxes[]
}

export interface Taxes {
    name: string
    amount: string
}