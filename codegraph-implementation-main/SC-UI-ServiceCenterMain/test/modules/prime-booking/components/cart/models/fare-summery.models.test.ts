import type {
  FareSummaryProps,
  FareSummaryDetail,
  FareSummaryBoundDetail,
  PassengerDetail,
  FareSummarySeatsAndServices,
  SeatWrapper,
  ServiceWrapper,
  Service,
  PassengerDetailServiceInfo,
  Seat,
  PassengerDetailSeatInfo,
} from '@/modules/prime-booking/components/cart/models/fare-summery.models'
import { PASSENGER_DISPLAY_ORDER } from '@/modules/prime-booking/components/cart/models/fare-summery.models'
import type { RawBound } from '@/shared/services/flightSearch/types'

const basePassengerDetail: PassengerDetail = {
  title: 'Mr',
  fullname: 'John Doe',
  typeCode: 'ADT',
  price: 100,
}

describe('fare-summery.models (PASSENGER_DISPLAY_ORDER)', () => {
  it('exports the expected passenger display order at runtime', () => {
    expect(PASSENGER_DISPLAY_ORDER).toEqual({
      ADT: 1,
      CHD: 2,
      INF: 3,
      INS: 4,
      C15: 5,
    })
  })

  it('orders passenger type codes correctly using the constant', () => {
    const codes: (keyof typeof PASSENGER_DISPLAY_ORDER)[] = ['INF', 'ADT', 'CHD']
    const sorted = [...codes].sort((a, b) => PASSENGER_DISPLAY_ORDER[a] - PASSENGER_DISPLAY_ORDER[b])
    expect(sorted).toEqual(['ADT', 'CHD', 'INF'])
  })
})

describe('fare-summery.models (FareSummaryProps)', () => {
  it('builds a valid FareSummaryProps object', () => {
    const props: FareSummaryProps = {
      bounds: [{} as unknown as RawBound],
      totalPrice: 250,
      currency: 'USD',
    }

    expect(props.bounds).toHaveLength(1)
    expect(props.totalPrice).toBe(250)
    expect(props.currency).toBe('USD')
  })
})

describe('fare-summery.models (PassengerDetail)', () => {
  it('builds a PassengerDetail with an optional passengerSuffix', () => {
    const passenger: PassengerDetail = { ...basePassengerDetail, passengerSuffix: 'A1' }
    expect(passenger.passengerSuffix).toBe('A1')
  })

  it('allows PassengerDetail without a passengerSuffix', () => {
    expect(basePassengerDetail.passengerSuffix).toBeUndefined()
  })
})

describe('fare-summery.models (FareSummaryBoundDetail)', () => {
  it('builds a valid FareSummaryBoundDetail', () => {
    const boundDetail: FareSummaryBoundDetail = {
      from: 'JFK',
      to: 'LAX',
      class: 'Economy',
      passengerDetail: { ADT: [basePassengerDetail] },
      price: 100,
    }

    expect(boundDetail.passengerDetail.ADT).toHaveLength(1)
  })
})

describe('fare-summery.models (Seat / Service wrappers)', () => {
  const passengerSeatInfo: PassengerDetailSeatInfo = {
    ...basePassengerDetail,
    seatNumber: '12A',
    seatCharacteristic: 'Window',
  }

  const passengerServiceInfo: PassengerDetailServiceInfo = {
    ...basePassengerDetail,
    serviceName: 'Extra Bag',
    serviceCode: 'BAG',
    quantity: 1,
    isChargeable: true,
  }

  const seat: Seat = {
    from: 'JFK',
    to: 'LAX',
    passengerDetail: { ADT: [passengerSeatInfo] },
  }

  const service: Service = {
    from: 'JFK',
    to: 'LAX',
    passengerDetail: { ADT: [passengerServiceInfo] },
  }

  it('builds a valid SeatWrapper', () => {
    const seatWrapper: SeatWrapper = { seat: [[seat]], totalPrice: 50, title: 'Seats' }
    expect(seatWrapper.seat[0][0]).toBe(seat)
  })

  it('builds a valid ServiceWrapper', () => {
    const serviceWrapper: ServiceWrapper = { services: [[service]], totalPrice: 30, title: 'Services' }
    expect(serviceWrapper.services[0][0]).toBe(service)
  })

  it('builds a valid FareSummarySeatsAndServices with both seat and services', () => {
    const seatsAndServices: FareSummarySeatsAndServices = {
      totalPrice: 80,
      seat: { seat: [[seat]], totalPrice: 50, title: 'Seats' },
      services: { services: [[service]], totalPrice: 30, title: 'Services' },
    }

    expect(seatsAndServices.totalPrice).toBe(80)
    expect(seatsAndServices.services?.services).toHaveLength(1)
  })

  it('allows FareSummarySeatsAndServices.services to be omitted', () => {
    const seatsAndServices: FareSummarySeatsAndServices = {
      totalPrice: 50,
      seat: { seat: [[seat]], totalPrice: 50, title: 'Seats' },
    }

    expect(seatsAndServices.services).toBeUndefined()
  })
})

describe('fare-summery.models (FareSummaryDetail)', () => {
  it('builds a full FareSummaryDetail object', () => {
    const detail: FareSummaryDetail = {
      currencyCode: 'USD',
      totalPrice: 300,
      boundPriceDetails: [
        {
          from: 'JFK',
          to: 'LAX',
          class: 'Economy',
          passengerDetail: { ADT: [basePassengerDetail] },
          price: 100,
        },
      ],
      seatsAndServicesPriceDetail: {
        totalPrice: 0,
        seat: { seat: [], totalPrice: 0, title: 'Seats' },
      },
    }

    expect(detail.currencyCode).toBe('USD')
    expect(detail.boundPriceDetails).toHaveLength(1)
  })

  it('allows FareSummaryDetail.boundPriceDetails to be omitted', () => {
    const detail: FareSummaryDetail = {
      currencyCode: 'USD',
      totalPrice: 0,
      seatsAndServicesPriceDetail: {
        totalPrice: 0,
        seat: { seat: [], totalPrice: 0, title: 'Seats' },
      },
    }

    expect(detail.boundPriceDetails).toBeUndefined()
  })
})
