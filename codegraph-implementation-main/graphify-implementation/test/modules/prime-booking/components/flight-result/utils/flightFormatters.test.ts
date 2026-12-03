import {
  formatTime,
  formatDate,
  formatDuration,
  formatDurationFromMs,
  getCurrencySymbol,
  formatNumberOnly,
  shouldShowNextDay,
  getDepartureHour,
} from '@/modules/prime-booking/components/flight-result/utils/flightFormatters'

describe('formatTime', () => {
  it('returns HH:MM from valid datetime string', () => {
    expect(formatTime('2026-04-07T13:30:00')).toBe('13:30')
  })

  it('returns correct minutes', () => {
    expect(formatTime('2026-04-07T08:05:00')).toBe('08:05')
  })

  it('returns empty string for empty input', () => {
    expect(formatTime('')).toBe('')
  })

  it('returns empty string for null-like input', () => {
    expect(formatTime(null as any)).toBe('')
  })

  it('returns empty string when no T separator', () => {
    expect(formatTime('2026-04-07')).toBe('')
  })

  it('returns empty string for non-string input', () => {
    expect(formatTime(12345 as any)).toBe('')
  })
})

describe('formatDate', () => {
  it('formats January correctly', () => {
    expect(formatDate('2026-01-05T00:00:00')).toBe('05 Jan')
  })

  it('formats December correctly', () => {
    expect(formatDate('2026-12-31T00:00:00')).toBe('31 Dec')
  })

  it('formats single-digit day with leading zero', () => {
    expect(formatDate('2026-03-01T00:00:00')).toBe('01 Mar')
  })

  it('returns empty string for empty input', () => {
    expect(formatDate('')).toBe('')
  })

  it('returns empty string when no T separator', () => {
    expect(formatDate('2026-04-07')).toBe('')
  })

  it('returns empty string for null-like value', () => {
    expect(formatDate(null as any)).toBe('')
  })

  it('formats August correctly', () => {
    expect(formatDate('2026-08-15T12:00:00')).toBe('15 Aug')
  })
})

describe('formatDuration', () => {
  it('formats 3600 seconds as 1h0m', () => {
    expect(formatDuration(3600)).toBe('1h0m')
  })

  it('formats 5400 seconds as 1h30m', () => {
    expect(formatDuration(5400)).toBe('1h30m')
  })

  it('returns 0h0m for 0', () => {
    expect(formatDuration(0)).toBe('0h0m')
  })

  it('returns 0h0m for falsy input', () => {
    expect(formatDuration(null as any)).toBe('0h0m')
  })

  it('converts milliseconds when value > 86400', () => {
    // 7200000ms = 7200s = 2h
    expect(formatDuration(7200000)).toBe('2h0m')
  })

  it('formats 90 seconds as 0h1m', () => {
    expect(formatDuration(90)).toBe('0h1m')
  })
})

describe('formatDurationFromMs', () => {
  it('formats 3600000ms as 1h0m', () => {
    expect(formatDurationFromMs(3600000)).toBe('1h0m')
  })

  it('formats 5400000ms as 1h30m', () => {
    expect(formatDurationFromMs(5400000)).toBe('1h30m')
  })

  it('returns 0h0m for 0', () => {
    expect(formatDurationFromMs(0)).toBe('0h0m')
  })

  it('returns 0h0m for null', () => {
    expect(formatDurationFromMs(null as any)).toBe('0h0m')
  })

  it('formats 90000ms as 0h1m', () => {
    expect(formatDurationFromMs(90000)).toBe('0h1m')
  })
})

describe('getCurrencySymbol', () => {
  it('returns £ for GBP', () => {
    expect(getCurrencySymbol('GBP')).toBe('£')
  })

  it('returns $ for USD', () => {
    expect(getCurrencySymbol('USD')).toBe('$')
  })

  it('returns € for EUR', () => {
    expect(getCurrencySymbol('EUR')).toBe('€')
  })

  it('returns ¥ for JPY', () => {
    expect(getCurrencySymbol('JPY')).toBe('¥')
  })

  it('returns A$ for AUD', () => {
    expect(getCurrencySymbol('AUD')).toBe('A$')
  })

  it('returns C$ for CAD', () => {
    expect(getCurrencySymbol('CAD')).toBe('C$')
  })

  it('returns CHF for CHF', () => {
    expect(getCurrencySymbol('CHF')).toBe('CHF')
  })

  it('returns currency code as fallback for unknown code', () => {
    expect(getCurrencySymbol('XYZ')).toBe('XYZ')
  })
})

describe('formatNumberOnly', () => {
  it('returns "0" for 0', () => {
    expect(formatNumberOnly(0)).toBe('0')
  })

  it('formats single digit with decimals', () => {
    expect(formatNumberOnly(5)).toBe('5')
  })

  it('formats value with trailing zeros removed', () => {
    expect(formatNumberOnly(5.5)).toBe('5.5')
  })

  it('rounds large numbers', () => {
    expect(formatNumberOnly(1234.7)).toBe('1235')
  })

  it('formats two-digit numbers to 1 decimal', () => {
    expect(formatNumberOnly(55.55)).toBe('55.6')
  })

  it('removes trailing zero from 2-decimal value', () => {
    expect(formatNumberOnly(99.10)).toBe('99.1')
  })
})

describe('shouldShowNextDay', () => {
  it('returns true when arrival is next day', () => {
    expect(shouldShowNextDay('2026-04-07T23:00:00', '2026-04-08T01:00:00')).toBe(true)
  })

  it('returns false when departure and arrival are same day', () => {
    expect(shouldShowNextDay('2026-04-07T10:00:00', '2026-04-07T14:00:00')).toBe(false)
  })

  it('returns false when departureDateTime is empty', () => {
    expect(shouldShowNextDay('', '2026-04-08T01:00:00')).toBe(false)
  })

  it('returns false when arrivalDateTime is empty', () => {
    expect(shouldShowNextDay('2026-04-07T23:00:00', '')).toBe(false)
  })

  it('returns false when both are empty', () => {
    expect(shouldShowNextDay('', '')).toBe(false)
  })

  it('returns true when arrival is in different month', () => {
    expect(shouldShowNextDay('2026-04-30T23:00:00', '2026-05-01T01:00:00')).toBe(true)
  })
})

describe('getDepartureHour', () => {
  it('returns hour from T-format datetime string', () => {
    expect(getDepartureHour('2026-04-07T13:30:00')).toBe(13)
  })

  it('returns 0 hour for midnight', () => {
    expect(getDepartureHour('2026-04-07T00:15:00')).toBe(0)
  })

  it('returns 0 for empty string', () => {
    expect(getDepartureHour('')).toBe(0)
  })

  it('returns 0 for null', () => {
    expect(getDepartureHour(null as any)).toBe(0)
  })

  it('returns correct hour for 23:59', () => {
    expect(getDepartureHour('2026-04-07T23:59:00')).toBe(23)
  })
})
