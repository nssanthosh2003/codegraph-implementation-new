import { hasSecureFlight } from '@/modules/prime-booking/components/flight-result/utils/secure-flight-utils'

describe('hasSecureFlight', () => {
  it('returns true when at least one flight has isSecureFlight=true', () => {
    const flightsData = {
      flight1: { isSecureFlight: true },
      flight2: { isSecureFlight: false },
    }
    expect(hasSecureFlight(flightsData)).toBe(true)
  })

  it('returns false when no flight has isSecureFlight=true', () => {
    const flightsData = {
      flight1: { isSecureFlight: false },
      flight2: { isSecureFlight: false },
    }
    expect(hasSecureFlight(flightsData)).toBe(false)
  })

  it('returns false when all flights have isSecureFlight undefined', () => {
    const flightsData = {
      flight1: { departure: 'LHR' },
      flight2: { departure: 'CDG' },
    }
    expect(hasSecureFlight(flightsData)).toBe(false)
  })

  it('returns false for empty object', () => {
    expect(hasSecureFlight({})).toBe(false)
  })

  it('returns false for null input', () => {
    expect(hasSecureFlight(null as any)).toBe(false)
  })

  it('returns false for undefined input', () => {
    expect(hasSecureFlight(undefined as any)).toBe(false)
  })

  it('returns false for non-object input', () => {
    expect(hasSecureFlight('string' as any)).toBe(false)
  })

  it('returns true when all flights have isSecureFlight=true', () => {
    const flightsData = {
      flight1: { isSecureFlight: true },
      flight2: { isSecureFlight: true },
    }
    expect(hasSecureFlight(flightsData)).toBe(true)
  })

  it('handles flights with null values safely', () => {
    const flightsData = {
      flight1: null,
      flight2: { isSecureFlight: true },
    }
    expect(hasSecureFlight(flightsData)).toBe(true)
  })
})
