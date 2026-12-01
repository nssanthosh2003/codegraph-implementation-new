export type SeatInput = {
  checkoutId: string;
  traveller: Array<{
    id: string;
    seat: Array<{
      flightId: string;
      seat: string;
      bundleId?: string;
    }>;
  }>;
};

export interface Seat {
  id: string
  flightId: string
  seat: SeatDetail[]
}

export interface SeatDetail {
  travelerId: string
  seatNumber: string
  isExempted: boolean | null
  isChargeable: boolean
  seatCharacteristics: SeatCharacteristicCode[]
  bundleId: string | null
  type: string | null
  category: string | null
  Services: string | null
  code: string | null
  prices: { 
    totalPrices: TotalPrice[],
    unitPrices: {
      travelerIds: string[]
      flightIds: string
      prices: TotalPrice[]
    }[]
  }
}

export interface TotalPrice {
  base: number
  currencyCode: string
  total: number
  totalSurcharges: number
  totalTaxes: number
  discount: {
    originalTotal: number
    discountCode: string
  }
}

export interface SeatCharacteristicCode {
  code: string
}

export interface Service {
  travelerId: string
  quantity: number
  id: string
  flightIds: string[]
  descriptions: ServiceDescription[]
  parameters: ServiceParameter[] | null
  packDetails: PackDetails | null
}

export interface ServiceDescription {
  type: 'shortText' | 'longText'
  content: string
}

export interface ServiceParameter {
  code: string
  value: string
}

export interface PackDetails {
  subServiceIds: string[]
}

export type AddSeatData = {
  seats: Seat[]
  services: Service[]
};

export type AddSeatResponse = {
  data: AddSeatData;
  dataLists: any;
};

export type AddSeatMutationResponse = {
  addSeat: AddSeatResponse;
};