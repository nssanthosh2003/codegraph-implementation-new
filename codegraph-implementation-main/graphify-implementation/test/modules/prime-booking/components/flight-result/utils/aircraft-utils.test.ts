import {
  getAircraftName,
  getFormattedAircraftDisplay,
  createAircraftNameGetter,
} from '@/modules/prime-booking/components/flight-result/utils/aircraft-utils'

const mockDataLists = {
  aircraft: {
    '359': { name: 'AIRBUS A350-900' },
    '32N': { name: 'AIRBUS A320NEO' },
  },
}

describe('getAircraftName', () => {
  it('returns aircraft name from dataLists', () => {
    expect(getAircraftName('359', mockDataLists)).toBe('AIRBUS A350-900')
  })

  it('returns aircraft code as fallback when not in dataLists', () => {
    expect(getAircraftName('XXX', mockDataLists)).toBe('XXX')
  })

  it('returns fallback string for empty code', () => {
    expect(getAircraftName('', mockDataLists)).toBeTruthy()
  })

  it('returns aircraft code when dataLists is undefined', () => {
    expect(getAircraftName('359', undefined)).toBe('359')
  })

  it('returns aircraft code when dataLists has no aircraft property', () => {
    expect(getAircraftName('359', {})).toBe('359')
  })

  it('returns correct name for 32N', () => {
    expect(getAircraftName('32N', mockDataLists)).toBe('AIRBUS A320NEO')
  })
})

describe('getFormattedAircraftDisplay', () => {
  it('formats display with airline, flight number and aircraft name', () => {
    const result = getFormattedAircraftDisplay('AY', '122', '359', mockDataLists)
    expect(result).toBe('AY 122 - AIRBUS A350-900')
  })

  it('uses aircraft code in display when name not found', () => {
    const result = getFormattedAircraftDisplay('AY', '999', 'ZZZ', mockDataLists)
    expect(result).toBe('AY 999 - ZZZ')
  })

  it('uses code as name when dataLists is undefined', () => {
    const result = getFormattedAircraftDisplay('BA', '200', '359', undefined)
    expect(result).toBe('BA 200 - 359')
  })

  it('formats correctly when dataLists aircraft has a name', () => {
    const result = getFormattedAircraftDisplay('LH', '400', '32N', mockDataLists)
    expect(result).toContain('LH 400')
    expect(result).toContain('AIRBUS A320NEO')
  })
})

describe('createAircraftNameGetter', () => {
  it('returns a function', () => {
    const getter = createAircraftNameGetter(mockDataLists)
    expect(typeof getter).toBe('function')
  })

  it('returned function resolves correct aircraft name', () => {
    const getter = createAircraftNameGetter(mockDataLists)
    expect(getter('359')).toBe('AIRBUS A350-900')
  })

  it('returned function falls back to code when not found', () => {
    const getter = createAircraftNameGetter(mockDataLists)
    expect(getter('ZZZ')).toBe('ZZZ')
  })

  it('works with undefined dataLists', () => {
    const getter = createAircraftNameGetter(undefined)
    expect(getter('359')).toBe('359')
  })
})
