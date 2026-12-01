import {
  formatLegDuration,
  getSegmentLegs,
} from '@/modules/prime-booking/components/flights/utils/flight-leg-utils'

const baseSegment: any = {
  flightId: 'FL-1',
  depatureLocationCode: 'jfk',
  depatureFormatedTime: '10:00',
  departureAirportName: 'John F. Kennedy',
  departureCountry: 'USA',
  departureTerminal: '4',
  arrivalLocationCode: 'lax',
  arrivalFormatedTime: '13:30',
  arrivalAirportName: 'Los Angeles',
  arrivalCountry: 'USA',
  arrivalTerminal: '2',
  dateandTime: '2026-11-02T10:00:00Z',
  arrivalDateTime: '2026-11-02T13:30:00Z',
  marketingFlightNumber: '101',
  operatorAirlineCode: 'AA',
  operatorAirlineName: 'American Airlines',
  aircraftName: 'Boeing 737',
}

const stop: any = {
  locationCode: 'DEN',
  cityName: 'Denver',
  airportName: 'Denver International',
  countryName: 'USA',
  departureTerminal: 'B',
  arrivalTime: '11:30',
  departureTime: '12:15',
  arrivalDateTime: '2026-11-02T11:30:00Z',
  departureDateTime: '2026-11-02T12:15:00Z',
  duration: '45m',
  isChangeOfGauge: false,
}

describe('flight-leg-utils', () => {
  describe('formatLegDuration', () => {
    it('returns an empty string for NaN, infinity, zero, and negative values', () => {
      expect(formatLegDuration(Number.NaN)).toBe('')
      expect(formatLegDuration(Number.POSITIVE_INFINITY)).toBe('')
      expect(formatLegDuration(0)).toBe('')
      expect(formatLegDuration(-30)).toBe('')
    })

    it('formats minute-only durations', () => {
      expect(formatLegDuration(45)).toBe('45m')
      expect(formatLegDuration(59)).toBe('59m')
    })

    it('formats hour-only durations', () => {
      expect(formatLegDuration(60)).toBe('1hr')
      expect(formatLegDuration(180)).toBe('3hr')
    })

    it('formats mixed hour and minute durations', () => {
      expect(formatLegDuration(75)).toBe('1hr 15m')
      expect(formatLegDuration(125)).toBe('2hr 5m')
    })

    it('handles positive fractional minutes without throwing', () => {
      expect(formatLegDuration(60.8)).toBe('1hr 0.7999999999999972m')
    })
  })

  describe('getSegmentLegs', () => {
    it('returns one leg when the segment has no technical stops', () => {
      const result = getSegmentLegs(baseSegment, '3hr 30m')

      expect(result).toHaveLength(1)
      expect(result[0]).toEqual({
        departure: {
          time: '10:00',
          code: 'JFK',
          airport: 'John F. Kennedy',
          country: 'USA',
          terminal: 'T4',
        },
        arrival: {
          time: '13:30',
          code: 'LAX',
          airport: 'Los Angeles',
          country: 'USA',
          terminal: 'T2',
        },
        duration: '3hr 30m',
      })
    })

    it('returns an empty stop list for an explicit empty stops array', () => {
      const result = getSegmentLegs({ ...baseSegment, stops: [] }, '3hr 30m')
      expect(result).toHaveLength(1)
    })

    it('splits a segment into two legs at a technical stop', () => {
      const result = getSegmentLegs({ ...baseSegment, stops: [stop] }, 'fallback')

      expect(result).toHaveLength(2)
      expect(result[0].departure.code).toBe('JFK')
      expect(result[0].arrival.code).toBe('DEN')
      expect(result[0].arrival.terminal).toBe('')
      expect(result[0].duration).toBe('1hr 30m')
      expect(result[0].stop).toBe(stop)
      expect(result[1].departure.code).toBe('DEN')
      expect(result[1].departure.terminal).toBe('TB')
      expect(result[1].arrival.code).toBe('LAX')
      expect(result[1].duration).toBe('1hr 15m')
    })

    it('splits segments with multiple technical stops in order', () => {
      const secondStop: any = {
        ...stop,
        locationCode: 'PHX',
        airportName: 'Phoenix Sky Harbor',
        countryName: 'USA',
        departureTerminal: '3',
        arrivalTime: '12:45',
        departureTime: '13:15',
        arrivalDateTime: '2026-11-02T12:45:00Z',
        departureDateTime: '2026-11-02T13:15:00Z',
      }
      const segment = {
        ...baseSegment,
        stops: [stop, secondStop],
        arrivalDateTime: '2026-11-02T14:30:00Z',
      }

      const result = getSegmentLegs(segment, 'fallback')

      expect(result).toHaveLength(3)
      expect(result.map((leg) => leg.arrival.code)).toEqual(['DEN', 'PHX', 'LAX'])
      expect(result[1].departure.code).toBe('DEN')
      expect(result[2].duration).toBe('1hr 15m')
    })

    it('returns empty durations when date boundaries are missing', () => {
      const result = getSegmentLegs({
        ...baseSegment,
        dateandTime: '',
        stops: [{ ...stop, arrivalDateTime: '', departureDateTime: '' }],
      }, 'fallback')

      expect(result).toHaveLength(2)
      expect(result[0].duration).toBe('')
      expect(result[1].duration).toBe('')
    })

    it('handles invalid technical-stop dates without throwing', () => {
      const result = getSegmentLegs({
        ...baseSegment,
        stops: [{ ...stop, arrivalDateTime: 'invalid', departureDateTime: 'invalid' }],
        arrivalDateTime: 'invalid',
      }, 'fallback')

      expect(result).toHaveLength(2)
      expect(result[0].duration).toBe('')
      expect(result[1].duration).toBe('')
    })

    it('falls back to empty arrival and departure terminal text', () => {
      const result = getSegmentLegs({
        ...baseSegment,
        departureTerminal: '',
        arrivalTerminal: '',
        stops: [{ ...stop, departureTerminal: '' }],
      }, 'fallback')

      expect(result[0].departure.terminal).toBe('')
      expect(result[0].arrival.terminal).toBe('')
      expect(result[1].departure.terminal).toBe('')
      expect(result[1].arrival.terminal).toBe('')
    })
  })
})
