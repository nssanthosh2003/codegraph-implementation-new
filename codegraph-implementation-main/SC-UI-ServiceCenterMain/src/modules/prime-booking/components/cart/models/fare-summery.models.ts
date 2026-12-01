import { RawBound } from '@/shared/services/flightSearch/types';

export type FareSummaryProps = {
  bounds: RawBound[]
  totalPrice: number
  currency: string
}

export type FareSummaryDetail = {
    currencyCode: string
    totalPrice: number
    boundPriceDetails?: FareSummaryBoundDetail[]
    seatsAndServicesPriceDetail: FareSummarySeatsAndServices
}

export type FareSummaryBoundDetail = {
    from: string
    to: string
    class: string
    passengerDetail: Record<string, PassengerDetail[]>
    price: number
}

export type PassengerDetail = {
    title: string
    fullname: string
    typeCode: string
    price: number
    passengerSuffix?: string // A1, A2, C1, C2, I1, etc.
}

export type FareSummarySeatsAndServices = {
    totalPrice: number
    seat: SeatWrapper
    services?: ServiceWrapper
}

export type SeatWrapper = {
    seat: Seat[][]
    totalPrice: number
    title: string
};

export type ServiceWrapper = {
    services: Service[][]
    totalPrice: number
    title: string
};

export type Service = {
    from: string
    to: string
    passengerDetail: Record<string, PassengerDetailServiceInfo[]>
}

export type PassengerDetailServiceInfo = PassengerDetail & {
    serviceName: string
    serviceCode: string
    quantity: number
    isChargeable: boolean
}

export type Seat = {
    from: string
    to: string
    passengerDetail: Record<string, PassengerDetailSeatInfo[]>
}

export type PassengerDetailSeatInfo = PassengerDetail & {
    seatNumber?: string
    seatCharacteristic?: string
}

export type PassengerDisplayOrder = {
    ADT: 1
    CHD: 2
    INF: 3
    INS: 4
    C15: 5
};

export const PASSENGER_DISPLAY_ORDER: PassengerDisplayOrder = {
    ADT: 1,
    CHD: 2,
    INF: 3,
    INS: 4,
    C15: 5
};