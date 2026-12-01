import type {
  CartSeat,
  SegmentSeat,
  CartService,
  SegmentService,
  CartServiceSummary,
  SeatsAndServices,
} from '@/modules/prime-booking/components/cart/models/SeatsServices/seatsServices.model'
import type { Service } from '@/modules/prime-booking/components/ancillaries/models/service-catalogue.model'

const baseService: Service = {
  id: 'svc-1',
  code: 'MEAL',
  passengerId: 'p1',
  flightId: 'f1',
  boundIndex: 0,
  serviceCategory: 'Meal',
  name: 'Vegetarian Meal',
  unitCapping: 1,
  serviceCapping: 1,
  oncePerPassengerPerFlight: true,
  quantity: 1,
  price: { totalAmount: 10, baseAmount: 10, discount: null },
  quota: null,
  type: 'meal',
}

describe('seatsServices.model (CartSeat / SegmentSeat)', () => {
  it('builds a valid CartSeat with a passenger name', () => {
    const cartSeat: CartSeat = {
      passengerName: 'John Doe',
      seatID: 'seat-1',
      seatNumber: '12A',
      travelerId: 'p1',
      price: 20,
      currencyCode: 'USD',
      seatCharacteristics: ['W'],
      isExempted: false,
      isChargeable: true,
    }

    expect(cartSeat.passengerName).toBe('John Doe')
    expect(cartSeat.seatNumber).toBe('12A')
  })

  it('allows CartSeat with only the required passengerName (Partial base)', () => {
    const cartSeat: CartSeat = { passengerName: 'Jane Doe' }
    expect(cartSeat.passengerName).toBe('Jane Doe')
    expect(cartSeat.seatNumber).toBeUndefined()
  })

  it('builds a valid SegmentSeat', () => {
    const segmentSeat: SegmentSeat = {
      route: 'JFK-LAX',
      flightId: 'f1',
      seatId: 'seat-1',
      noSelection: false,
      seats: [{ passengerName: 'John Doe' }],
      operatingAirline: 'Test Air',
    }

    expect(segmentSeat.route).toBe('JFK-LAX')
    expect(segmentSeat.seats).toHaveLength(1)
  })

  it('allows SegmentSeat.seatId to be null and noSelection true', () => {
    const segmentSeat: SegmentSeat = {
      route: 'JFK-LAX',
      flightId: 'f1',
      seatId: null,
      noSelection: true,
      seats: [],
      operatingAirline: 'Test Air',
    }

    expect(segmentSeat.seatId).toBeNull()
    expect(segmentSeat.noSelection).toBe(true)
  })
})

describe('seatsServices.model (CartService / SegmentService)', () => {
  it('builds a valid CartService extending Service', () => {
    const cartService: CartService = { ...baseService, passengerName: 'John Doe' }

    expect(cartService.passengerName).toBe('John Doe')
    expect(cartService.name).toBe('Vegetarian Meal')
  })

  it('builds a valid SegmentService', () => {
    const segmentService: SegmentService = {
      route: 'JFK-LAX',
      noSelection: false,
      operatingAirline: 'Test Air',
      services: [{ ...baseService, passengerName: 'John Doe' }],
    }

    expect(segmentService.services).toHaveLength(1)
    expect(segmentService.services[0].passengerName).toBe('John Doe')
  })
})

describe('seatsServices.model (CartServiceSummary / SeatsAndServices)', () => {
  it('builds a CartServiceSummary for seats', () => {
    const summary: CartServiceSummary = {
      type: 'Seat',
      count: 1,
      totalPrice: '20.00',
      items: [
        {
          route: 'JFK-LAX',
          flightId: 'f1',
          seatId: 'seat-1',
          noSelection: false,
          seats: [{ passengerName: 'John Doe' }],
          operatingAirline: 'Test Air',
        },
      ],
    }

    expect(summary.type).toBe('Seat')
    expect(summary.items).toHaveLength(1)
  })

  it('builds a CartServiceSummary for services', () => {
    const summary: CartServiceSummary = {
      type: 'Service',
      count: 1,
      totalPrice: '10.00',
      items: [
        {
          route: 'JFK-LAX',
          noSelection: false,
          operatingAirline: 'Test Air',
          services: [{ ...baseService, passengerName: 'John Doe' }],
        },
      ],
    }

    expect(summary.items).toHaveLength(1)
  })

  it('builds a SeatsAndServices object with optional fields omitted', () => {
    const seatsAndServices: SeatsAndServices = {}
    expect(seatsAndServices.itemsSummary).toBeUndefined()
    expect(seatsAndServices.actionVisible).toBeUndefined()
  })

  it('builds a SeatsAndServices object with all fields set', () => {
    const seatsAndServices: SeatsAndServices = {
      itemsSummary: [
        { type: 'Seat', count: 0, totalPrice: '0.00', items: [] },
      ],
      actionVisible: true,
    }

    expect(seatsAndServices.itemsSummary).toHaveLength(1)
    expect(seatsAndServices.actionVisible).toBe(true)
  })
})
