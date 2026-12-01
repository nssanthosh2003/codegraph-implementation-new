import {
  capitalizeOperatorName,
  capitalizeModelValue,
  getCabinDisplayNames,
} from '@/modules/prime-booking/components/flight-result/utils/flightDataProcessors'

// ── capitalizeOperatorName ────────────────────────────────────────────────────

describe('capitalizeOperatorName', () => {
  it('capitalizes each word', () => {
    expect(capitalizeOperatorName('finnair')).toBe('Finnair')
  })

  it('capitalizes multi-word names', () => {
    expect(capitalizeOperatorName('british airways')).toBe('British Airways')
  })

  it('handles already capitalized input', () => {
    expect(capitalizeOperatorName('FINNAIR')).toBe('Finnair')
  })

  it('returns empty string for empty input', () => {
    expect(capitalizeOperatorName('')).toBe('')
  })

  it('returns empty string for null input', () => {
    expect(capitalizeOperatorName(null as any)).toBe('')
  })

  it('returns empty string for non-string input', () => {
    expect(capitalizeOperatorName(123 as any)).toBe('')
  })

  it('trims leading and trailing spaces', () => {
    expect(capitalizeOperatorName('  lufthansa  ')).toBe('Lufthansa')
  })

  it('capitalizes three words', () => {
    expect(capitalizeOperatorName('air new zealand')).toBe('Air New Zealand')
  })
})

// ── capitalizeModelValue ──────────────────────────────────────────────────────

describe('capitalizeModelValue', () => {
  it('capitalizes first letter of single word', () => {
    expect(capitalizeModelValue('economy')).toBe('Economy')
  })

  it('preserves ecoPremium camelCase special case', () => {
    expect(capitalizeModelValue('ecopremium')).toBe('ecoPremium')
  })

  it('capitalizes space-separated words', () => {
    expect(capitalizeModelValue('first class')).toBe('First Class')
  })

  it('returns empty string for null', () => {
    expect(capitalizeModelValue(null as any)).toBe('')
  })

  it('returns empty string for empty string', () => {
    expect(capitalizeModelValue('')).toBe('')
  })

  it('returns empty string for non-string input', () => {
    expect(capitalizeModelValue(42 as any)).toBe('')
  })

  it('trims whitespace before processing', () => {
    expect(capitalizeModelValue('  business  ')).toBe('Business')
  })
})

// ── getCabinDisplayNames ──────────────────────────────────────────────────────

describe('getCabinDisplayNames', () => {
  it('returns capitalized cabin display names', () => {
    const dataLists = { filters: { cabin: ['economy', 'business'] } }
    expect(getCabinDisplayNames(dataLists)).toEqual(['Economy', 'Business'])
  })

  it('returns empty array when dataLists is null', () => {
    expect(getCabinDisplayNames(null)).toEqual([])
  })

  it('returns empty array when filters is undefined', () => {
    expect(getCabinDisplayNames({})).toEqual([])
  })

  it('returns empty array when cabin array is empty', () => {
    const dataLists = { filters: { cabin: [] } }
    expect(getCabinDisplayNames(dataLists)).toEqual([])
  })

  it('filters out empty cabin strings', () => {
    const dataLists = { filters: { cabin: ['economy', '', '  '] } }
    const result = getCabinDisplayNames(dataLists)
    expect(result).not.toContain('')
    expect(result).toContain('Economy')
  })

  it('handles non-array cabin property', () => {
    const dataLists = { filters: { cabin: 'economy' } }
    expect(getCabinDisplayNames(dataLists)).toEqual([])
  })
})
