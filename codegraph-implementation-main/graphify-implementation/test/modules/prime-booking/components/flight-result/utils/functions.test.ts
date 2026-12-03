import {
  calculateFlightDuration,
  calculateTotalJourneyDuration,
  formatTimeFromUTC,
  calculateLayoverDuration,
  formatLayoverDisplay,
  formatDurationFromSeconds,
  isNextDayArrival,
} from '@/modules/prime-booking/components/flight-result/utils/functions'

// ── calculateFlightDuration ──────────────────────────────────────────────────

describe('calculateFlightDuration', () => {
  it('calculates correct duration for same-day flight', () => {
    expect(calculateFlightDuration('2026-04-07T10:00:00Z', '2026-04-07T14:30:00Z')).toBe('4:30')
  })

  it('calculates duration with zero minutes', () => {
    expect(calculateFlightDuration('2026-04-07T10:00:00Z', '2026-04-07T12:00:00Z')).toBe('2:00')
  })

  it('returns 0:00 for invalid departure', () => {
    expect(calculateFlightDuration('invalid', '2026-04-07T14:00:00Z')).toBe('0:00')
  })

  it('returns 0:00 for invalid arrival', () => {
    expect(calculateFlightDuration('2026-04-07T10:00:00Z', 'invalid')).toBe('0:00')
  })

  it('handles overnight flight (arrival before departure string)', () => {
    const result = calculateFlightDuration('2026-04-07T23:00:00Z', '2026-04-08T02:00:00Z')
    expect(result).toBe('3:00')
  })

  it('formats minutes with leading zero', () => {
    expect(calculateFlightDuration('2026-04-07T10:00:00Z', '2026-04-07T10:05:00Z')).toBe('0:05')
  })

  it('handles .000Z format', () => {
    expect(calculateFlightDuration('2026-04-07T10:00:00.000Z', '2026-04-07T11:30:00.000Z')).toBe('1:30')
  })
})

// ── calculateTotalJourneyDuration ────────────────────────────────────────────

describe('calculateTotalJourneyDuration', () => {
  it('returns 0:00 for empty segments', () => {
    expect(calculateTotalJourneyDuration([])).toBe('0:00')
  })

  it('calculates duration from departureTime/arrivalTime fields', () => {
    const segments = [
      { departureTime: '2026-04-07T10:00:00Z', arrivalTime: '2026-04-07T12:00:00Z' },
    ]
    expect(calculateTotalJourneyDuration(segments)).toBe('2:00')
  })

  it('calculates duration from departure.dateTime/arrival.dateTime fields', () => {
    const segments = [
      { departure: { dateTime: '2026-04-07T10:00:00Z' }, arrival: { dateTime: '2026-04-07T13:00:00Z' } },
    ]
    expect(calculateTotalJourneyDuration(segments)).toBe('3:00')
  })

  it('uses first departure and last arrival for multi-segment', () => {
    const segments = [
      { departureTime: '2026-04-07T08:00:00Z', arrivalTime: '2026-04-07T10:00:00Z' },
      { departureTime: '2026-04-07T11:00:00Z', arrivalTime: '2026-04-07T14:00:00Z' },
    ]
    expect(calculateTotalJourneyDuration(segments)).toBe('6:00')
  })

  it('returns 0:00 for missing time fields', () => {
    const segments = [{ id: 'seg1' }]
    expect(calculateTotalJourneyDuration(segments as any)).toBe('0:00')
  })
})

// ── formatTimeFromUTC ────────────────────────────────────────────────────────

describe('formatTimeFromUTC', () => {
  it('returns formatted time string for valid UTC', () => {
    const result = formatTimeFromUTC('2026-04-07T14:30:00Z')
    expect(result).toMatch(/\d{2}:\d{2}/)
  })

  it('returns 00:00 for invalid date', () => {
    expect(formatTimeFromUTC('invalid-date')).toBe('00:00')
  })

  it('returns 00:00 for empty string', () => {
    expect(formatTimeFromUTC('')).toBe('00:00')
  })
})

// ── calculateLayoverDuration ─────────────────────────────────────────────────

describe('calculateLayoverDuration', () => {
  it('calculates 2-hour layover', () => {
    expect(calculateLayoverDuration('2026-04-07T12:00:00Z', '2026-04-07T14:00:00Z')).toBe('2:00')
  })

  it('calculates layover with minutes', () => {
    expect(calculateLayoverDuration('2026-04-07T12:00:00Z', '2026-04-07T13:45:00Z')).toBe('1:45')
  })

  it('returns 0:00 for invalid arrival time', () => {
    expect(calculateLayoverDuration('invalid', '2026-04-07T14:00:00Z')).toBe('0:00')
  })

  it('returns 0:00 for negative layover', () => {
    expect(calculateLayoverDuration('2026-04-07T14:00:00Z', '2026-04-07T12:00:00Z')).toBe('0:00')
  })

  it('returns 0:00 for invalid departure time', () => {
    expect(calculateLayoverDuration('2026-04-07T12:00:00Z', 'invalid')).toBe('0:00')
  })
})

// ── formatLayoverDisplay ──────────────────────────────────────────────────────

describe('formatLayoverDisplay', () => {
  it('formats layover with hours and minutes', () => {
    const result = formatLayoverDisplay(
      '2026-04-07T10:00:00Z',
      '2026-04-07T11:30:00Z',
      'Helsinki'
    )
    expect(result).toMatch(/1 hr 30 min Layover in Helsinki/i)
  })

  it('formats layover with exact hours only', () => {
    const result = formatLayoverDisplay(
      '2026-04-07T10:00:00Z',
      '2026-04-07T13:00:00Z',
      'Paris'
    )
    expect(result).toMatch(/3 hr Layover in Paris/i)
  })

  it('formats layover in minutes only', () => {
    const result = formatLayoverDisplay(
      '2026-04-07T10:00:00Z',
      '2026-04-07T10:45:00Z',
      'Oslo'
    )
    expect(result).toMatch(/45 min Layover in Oslo/i)
  })

  it('returns empty string for negative layover', () => {
    expect(formatLayoverDisplay('2026-04-07T14:00:00Z', '2026-04-07T12:00:00Z', 'Berlin')).toBe('')
  })

  it('returns empty string for invalid dates', () => {
    expect(formatLayoverDisplay('invalid', '2026-04-07T12:00:00Z', 'Berlin')).toBe('')
  })
})

// ── formatDurationFromSeconds ─────────────────────────────────────────────────

describe('formatDurationFromSeconds', () => {
  it('formats 3600 seconds as 1 hr 0m', () => {
    expect(formatDurationFromSeconds(3600)).toBe('1 hr 0m')
  })

  it('formats 5400 seconds as 1 hr 30m', () => {
    expect(formatDurationFromSeconds(5400)).toBe('1 hr 30m')
  })

  it('formats 0 seconds as 0 hr 0m', () => {
    expect(formatDurationFromSeconds(0)).toBe('0 hr 0m')
  })

  it('returns 0 hr 0m for negative input', () => {
    expect(formatDurationFromSeconds(-100)).toBe('0 hr 0m')
  })

  it('returns 0 hr 0m for non-number input', () => {
    expect(formatDurationFromSeconds('bad' as any)).toBe('0 hr 0m')
  })
})

// ── isNextDayArrival ──────────────────────────────────────────────────────────

describe('isNextDayArrival', () => {
  it('returns true when arrival is next day', () => {
    expect(isNextDayArrival('2026-04-07T23:00:00', '2026-04-08T01:00:00')).toBe(true)
  })

  it('returns false when same day', () => {
    expect(isNextDayArrival('2026-04-07T10:00:00', '2026-04-07T14:00:00')).toBe(false)
  })

  it('returns true for different month arrival', () => {
    expect(isNextDayArrival('2026-04-30T23:00:00', '2026-05-01T01:00:00')).toBe(true)
  })
})
