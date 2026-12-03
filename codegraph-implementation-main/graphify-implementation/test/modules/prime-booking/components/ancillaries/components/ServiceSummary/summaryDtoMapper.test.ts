jest.mock('@/modules/prime-booking/components/ancillaries/store/ancillary.store', () => ({
  useAncillaryStore: {
    getState: jest.fn(() => ({
      serviceCatalogue: { currencyDetails: { code: 'EUR' } },
    })),
  },
}))

import {
  mapPassengers,
  mapSegments,
  mapSeats,
  mapServices,
  mapSummaryDto,
} from '@/modules/prime-booking/components/ancillaries/components/ServiceSummary/utils/summaryDtoMapper'
import type { CombinedPassengerData } from '@/modules/prime-booking/components/passengers-details/models/PassengerDetails.models'
import type { Service } from '@/modules/prime-booking/components/ancillaries/models/service-catalogue.model'
import type { confrimedSeats } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/types/seatMapping.types'
import type { FlightsData, Connection } from '@/common/models/flights.models'

const makePax = (overrides = {}): CombinedPassengerData => ({
  id: 'PAX001',
  passengerType: 'ADT',
  personalDetails: { firstName: 'John', lastName: 'Doe', title: 'Mr' },
  ...overrides,
} as CombinedPassengerData)

const makeFlightData = (): FlightsData[] => ([
  {
    flightSegments: [
      { flightId: 'FLT001', departure: 'LHR', arrival: 'HEL' } as any,
      { flightId: 'FLT002', departure: 'HEL', arrival: 'ZRH' } as any,
    ],
  } as FlightsData,
])

const makeConnections = (): Connection[] => ([
  {
    flightNumbers: [
      { flightoperatorcode: 'AY', operatorNumbers: '237' },
      { flightoperatorcode: 'AY', operatorNumbers: '238' },
    ],
  } as Connection,
])

const makeConfirmedSeats = (): confrimedSeats => ({
  Seat: [
    {
      flightID: 'FLT001',
      seatID: 'SEAT001',
      noSelection: false,
      seat: [
        {
          travelerId: 'PAX001',
          seatID: 'SEAT001',
          seatNumber: '8D',
          seatCharacteristics: ['Free'],
          isChargeable: true,
          price: 70,
        } as any,
      ],
    } as any,
    {
      flightID: 'FLT002',
      seatID: 'SEAT002',
      noSelection: true,
      seat: [],
    } as any,
  ],
})

const makeService = (overrides = {}): Service => ({
  id: 'SVC001',
  code: 'MEAL',
  passengerId: 'PAX001',
  flightId: 'FLT001',
  boundIndex: 0,
  serviceCategory: 'Meals',
  name: 'Hot Meal',
  unitCapping: 0,
  serviceCapping: 0,
  oncePerPassengerPerFlight: false,
  quantity: 2,
  price: {
    totalAmount: 50,
    baseAmount: 50,
    discount: null,
  },
  quota: null,
  type: 'MEAL',
  ...overrides,
} as Service)

describe('mapPassengers', () => {
  it('maps passenger fields correctly', () => {
    const result = mapPassengers([makePax()])
    expect(result[0]).toEqual({ passengerid: 'PAX001', firstname: 'John', lastname: 'Doe', passengertype: 'ADT' })
  })

  it('handles missing personalDetails gracefully', () => {
    const result = mapPassengers([makePax({ personalDetails: undefined })])
    expect(result[0].firstname).toBe('')
    expect(result[0].lastname).toBe('')
  })

  it('returns empty array for empty input', () => {
    expect(mapPassengers([])).toEqual([])
  })
})

describe('mapSegments', () => {
  it('maps segments with connection flight numbers', () => {
    const result = mapSegments(makeFlightData(), makeConnections())
    expect(result[0]).toMatchObject({ flightid: 'FLT001', origin: 'LHR', destination: 'HEL', marketingairlinecode: ['AY'], marketingairlinenumber: ['237'] })
    expect(result[1]).toMatchObject({ flightid: 'FLT002', origin: 'HEL', destination: 'ZRH', marketingairlinecode: ['AY'], marketingairlinenumber: ['238'] })
  })

  it('uses empty arrays when no connections provided', () => {
    const result = mapSegments(makeFlightData(), [])
    expect(result[0].marketingairlinecode).toEqual([])
    expect(result[0].marketingairlinenumber).toEqual([])
  })

  it('returns empty array for empty flightData', () => {
    expect(mapSegments([], [])).toEqual([])
  })
})

describe('mapSeats', () => {
  it('maps confirmed seats correctly', () => {
    const result = mapSeats(makeConfirmedSeats())
    expect(result).toHaveLength(1)
    expect(result[0].flightid).toBe('FLT001')
    expect(result[0].seatlist[0]).toMatchObject({
      passengerid: 'PAX001',
      seatid: 'SEAT001',
      seatnumber: '8D',
      seattype: 'Seat',
      price: 70,
      seatcategory: 'Chargeable Seat',
    })
  })

  it('maps free seat with Seat type and free category', () => {
    const seats: confrimedSeats = {
      Seat: [{
        flightID: 'FLT001',
        seatID: 'SEAT003',
        noSelection: false,
        seat: [{ travelerId: 'PAX001', seatID: 'SEAT003', seatNumber: '9A', seatCharacteristics: ['Free'], isChargeable: false, price: 0 } as any],
      } as any],
    }
    const result = mapSeats(seats)
    expect(result[0].seatlist[0].seattype).toBe('Seat')
    expect(result[0].seatlist[0].seatcategory).toBe('Free Seat')
  })

  it('returns empty array when no seats', () => {
    expect(mapSeats({ Seat: [] })).toEqual([])
  })
})

describe('mapServices', () => {
  it('groups services by flightId', () => {
    const services = [
      makeService({ id: 'SVC001', flightId: 'FLT001' }),
      makeService({ id: 'SVC002', flightId: 'FLT001' }),
      makeService({ id: 'SVC003', flightId: 'FLT002', boundIndex: 1 }),
    ]
    const result = mapServices(services)
    expect(result).toHaveLength(2)
    const flt1 = result.find((r) => r.flightid === 'FLT001')!
    expect(flt1.servicelist).toHaveLength(2)
  })

  it('maps service fields correctly', () => {
    const result = mapServices([makeService()])
    expect(result[0].servicelist[0]).toMatchObject({
      passengerid: 'PAX001',
      serviceid: 'SVC001',
      servicecategory: 'Meals',
      servicename: 'Hot Meal',
      price: 50,
      servicecode: 'MEAL',
      quantity: 2,
    })
  })

  it('returns empty array for empty services', () => {
    expect(mapServices([])).toEqual([])
  })
})

describe('mapSummaryDto', () => {
  it('returns a complete SummaryDto', () => {
    const result = mapSummaryDto(
      [makePax()],
      makeFlightData(),
      makeConfirmedSeats(),
      [makeService()],
      makeConnections(),
    )

    expect(result.passengers).toHaveLength(1)
    expect(result.segments).toHaveLength(3)
    expect(result.seatsummaryList).toHaveLength(1)
    expect(result.servicesummaryList).toHaveLength(1)
  })

  it('uses empty arrays when flightNumber fields are missing', () => {
    const connections: Connection[] = [{ flightNumbers: [{}] } as Connection]
    const flightData: FlightsData[] = [{
      flightSegments: [{ flightId: 'F1', departure: 'A', arrival: 'B' } as any],
    } as FlightsData]

    const result = mapSegments(flightData, connections)

    expect(result[0].marketingairlinecode).toEqual([])
    expect(result[0].marketingairlinenumber).toEqual([])
  })
})