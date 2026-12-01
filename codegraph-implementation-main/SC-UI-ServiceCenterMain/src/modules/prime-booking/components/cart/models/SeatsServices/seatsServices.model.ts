import { ConfrimedSeatDetails } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/types/seatMapping.types';
import { Service } from '@/modules/prime-booking/components/ancillaries/models/service-catalogue.model';

export interface CartSeat extends Partial<ConfrimedSeatDetails> {
  passengerName: string
}

export interface SegmentSeat {
  route: string
  flightId: string
  seatId: string | null
  noSelection: boolean
  seats: CartSeat[]
  operatingAirline: string
}

export interface CartService extends Service {
  passengerName: string
}

export interface SegmentService {
  route: string
  noSelection: boolean
  operatingAirline: string
  services: CartService[]
}

export interface CartServiceSummary {
  type: string
  count: number
  totalPrice: string
  items: SegmentSeat[] | SegmentService[]
}

export interface SeatsAndServices {
  itemsSummary?: CartServiceSummary[]
  actionVisible?: boolean
}
