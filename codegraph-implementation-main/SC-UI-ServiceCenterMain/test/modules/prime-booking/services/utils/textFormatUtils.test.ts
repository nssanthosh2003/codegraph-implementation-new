import {
  formatServiceName,
  getOperatedByString,
  formatAirlineName,
} from '@/modules/prime-booking/components/services/utils/textFormatUtils'

describe('textFormatUtils', () => {
  describe('formatServiceName', () => {
    it('returns empty string for empty input', () => {
      expect(formatServiceName('')).toBe('')
    })

    it('formats uppercase text to title case', () => {
      expect(formatServiceName('UNACCOMPANIED MINOR FEE')).toBe('Unaccompanied Minor Fee')
    })

    it('formats mixed-case text to normalized title case', () => {
      expect(formatServiceName('wIfI packAGE')).toBe('Wifi Package')
    })
  })

  describe('getOperatedByString', () => {
    it('returns unique airline names in order of first appearance', () => {
      const segments = [
        { flightId: 'f1' },
        { flightId: 'f2' },
        { flightId: 'f3' },
      ]
      const flights = {
        f1: { operatingAirlineCode: 'AA' },
        f2: { operatingAirlineCode: 'BA' },
        f3: { operatingAirlineCode: 'AA' },
      }
      const airlines = {
        AA: { name: 'Air Alpha' },
        BA: { name: 'Beta Air' },
      }

      expect(getOperatedByString(segments, flights, airlines)).toBe('Air Alpha, Beta Air')
    })

    it('falls back to airline code when name is missing', () => {
      const segments = [{ flightId: 'f1' }]
      const flights = { f1: { operatingAirlineCode: 'XY' } }
      const airlines = {}

      expect(getOperatedByString(segments, flights, airlines)).toBe('XY')
    })

    it('ignores segments whose flight id is not found', () => {
      const segments = [{ flightId: 'missing' }]
      const flights = {}
      const airlines = {}

      expect(getOperatedByString(segments, flights, airlines)).toBe('')
    })
  })

  describe('formatAirlineName', () => {
    it('returns empty string for empty input', () => {
      expect(formatAirlineName('')).toBe('')
    })

    it('capitalizes words and lowercases remaining letters', () => {
      expect(formatAirlineName('eMIRATES AIR')).toBe('Emirates Air')
    })

    it('handles single-word names', () => {
      expect(formatAirlineName('qatar')).toBe('Qatar')
    })
  })
})
