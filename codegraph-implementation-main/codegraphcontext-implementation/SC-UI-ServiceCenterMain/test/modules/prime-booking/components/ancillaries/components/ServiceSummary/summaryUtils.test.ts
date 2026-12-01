import { mapSummaryDtoToDisplayRows } from '@/modules/prime-booking/components/ancillaries/components/ServiceSummary/utils/summaryUtils'
import type { SummaryDto } from '@/modules/prime-booking/components/ancillaries/components/ServiceSummary/utils/summaryDtoMapper'

const baseDto: SummaryDto = {
  passengers: [
    { passengerid: 'PAX001', firstname: 'John', lastname: 'Doe', passengertype: 'ADT' },
    { passengerid: 'PAX002', firstname: 'Jane', lastname: 'Smith', passengertype: 'CHD' },
  ],
  segments: [
    { flightid: 'FLT001', origin: 'LHR', destination: 'HEL', marketingairlinecode: ['AY'], marketingairlinenumber: ['237'] },
  ],
  seatsummaryList: [
    {
      flightid: 'FLT001',
        seatlist: [
          { passengerid: 'PAX001', seatid: 'SEAT001', seatnumber: '8D', seatcharacteristics: ['Free'], seattype: 'Seat', price: 70, currencycode: 'EUR', seatcategory: 'Paid Seat' },
        ],
    },
  ],
  servicesummaryList: [
    {
      flightid: 'FLT001',
      boundIndex: 0,
      servicelist: [
        { passengerid: 'PAX002', serviceid: 'SVC001', servicecategory: 'Meals', servicename: 'Hot Meal', price: 50, currencycode: 'EUR', servicecode: 'MEAL', quantity: 2 },
      ],
    },
  ],
}

describe('mapSummaryDtoToDisplayRows', () => {
  it('returns a row for each seat', () => {
    const rows = mapSummaryDtoToDisplayRows(baseDto)
    const seatRows = rows.filter((r) => r.rowType === 'seat')
    expect(seatRows).toHaveLength(1)
  })

  it('returns a row for each service', () => {
    const rows = mapSummaryDtoToDisplayRows(baseDto)
    const serviceRows = rows.filter((r) => r.rowType === 'service')
    expect(serviceRows).toHaveLength(1)
  })

  it('maps seat row fields correctly', () => {
    const rows = mapSummaryDtoToDisplayRows(baseDto)
    const seat = rows.find((r) => r.rowType === 'seat')!
    expect(seat.id).toBe('seat-FLT001-SEAT001-PAX001')
    expect(seat.passengerName).toBe('John Doe')
    expect(seat.passengerType).toBe('ADT')
    expect(seat.serviceCategory).toBe('Seat')
    expect(seat.serviceName).toContain('Paid Seat (8D)')
    expect(seat.code).toBe('Seat')
    expect(seat.boundSegment).toBe('LHR-HEL')
    expect(seat.flight).toBe('AY237')
    expect(seat.price).toBe(70)
    expect(seat.currency).toBe('EUR')
    expect(seat.seatId).toBe('SEAT001')
    expect(seat.flightId).toBe('FLT001')
    expect(seat.passengerId).toBe('PAX001')
  })

  it('maps service row fields correctly', () => {
    const rows = mapSummaryDtoToDisplayRows(baseDto)
    const svc = rows.find((r) => r.rowType === 'service')!
    expect(svc.id).toBe('svc-SVC001')
    expect(svc.passengerName).toBe('Jane Smith')
    expect(svc.passengerType).toBe('CHD')
    expect(svc.serviceCategory).toBe('Meals')
    expect(svc.serviceName).toBe('Hot Meal')
    expect(svc.code).toBe('MEAL')
    expect(svc.price).toBe(100) // 50 * quantity 2
    expect(svc.quantity).toBe(2)
    expect(svc.currency).toBe('EUR')
  })

  it('uses flightid as boundSegment when segment not found', () => {
    const dto: SummaryDto = {
      ...baseDto,
      segments: [],
    }
    const rows = mapSummaryDtoToDisplayRows(dto)
    expect(rows[0].boundSegment).toBe('FLT001')
  })

  it('uses empty string for flight when segment not found', () => {
    const dto: SummaryDto = { ...baseDto, segments: [] }
    const rows = mapSummaryDtoToDisplayRows(dto)
    expect(rows[0].flight).toBe('')
  })

  it('uses passengerid as passengerName when passenger not found', () => {
    const dto: SummaryDto = { ...baseDto, passengers: [] }
    const rows = mapSummaryDtoToDisplayRows(dto)
    const seatRow = rows.find((r) => r.rowType === 'seat')!
    expect(seatRow.passengerName).toBe('PAX001')
  })

  it('returns empty array when dto has no seats or services', () => {
    const dto: SummaryDto = { ...baseDto, seatsummaryList: [], servicesummaryList: [] }
    expect(mapSummaryDtoToDisplayRows(dto)).toEqual([])
  })

  it('attaches originalService to service rows', () => {
    const rows = mapSummaryDtoToDisplayRows(baseDto)
    const svc = rows.find((r) => r.rowType === 'service')!
    expect(svc.originalService).toBeDefined()
    expect(svc.originalService!.id).toBe('SVC001')
  })

  it('does not attach seatId to service rows', () => {
    const rows = mapSummaryDtoToDisplayRows(baseDto)
    const svc = rows.find((r) => r.rowType === 'service')!
    expect(svc.seatId).toBeUndefined()
  })

  it('handles multiple seats per flight', () => {
    const dto: SummaryDto = {
      ...baseDto,
      seatsummaryList: [{
        flightid: 'FLT001',
        seatlist: [
          { passengerid: 'PAX001', seatid: 'S1', seatnumber: '8D', seatcharacteristics: [], seatcode: 'RQST', price: 70, currencycode: 'EUR', seatcategory: 'Paid Seat' },
          { passengerid: 'PAX002', seatid: 'S2', seatnumber: '8E', seatcharacteristics: [], seatcode: 'RQST', price: 70, currencycode: 'EUR', seatcategory: 'Paid Seat' },
        ],
      }],
    }
    const rows = mapSummaryDtoToDisplayRows(dto)
    expect(rows.filter((r) => r.rowType === 'seat')).toHaveLength(2)
  })
})
