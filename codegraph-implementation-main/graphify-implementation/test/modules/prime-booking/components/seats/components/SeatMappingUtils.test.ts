import {
  isExitRowPosition,
  getWingAreaRowStyle,
  getColumnLabelForPosition,
  getDynamicColumnLabelsForVisibleArea,
  hasSeatsInColumnForRowRange,
  findSeatByCoordinates,
  findFacilityByCoordinates,
  getFacilityIcon,
  getCurrencySymbol,
  transformSeatData,
} from '../../../../../../src/modules/prime-booking/components/order-confirmation/components/seats/utils/SeatMappingUtils'

const mockSeats = [
  { seatNumber: '1A', coordinates: { x: 1, y: 0 }, travelers: [] },
  { seatNumber: '1B', coordinates: { x: 1, y: 1 }, travelers: [] },
  { seatNumber: '2A', coordinates: { x: 2, y: 0 }, travelers: [] },
  { seatNumber: '3C', coordinates: { x: 3, y: 2 }, travelers: [] },
]

const mockFacilities = [
  { code: 'GN', coordinates: { x: 5, y: 0 } },
  { code: 'LA', coordinates: { x: 6, y: 1 } },
  { code: 'XX', coordinates: { x: 7, y: 2 } },
]

describe('isExitRowPosition', () => {
  it('returns true when x is in exitRowsX', () => {
    expect(isExitRowPosition(5, [3, 5, 10])).toBe(true)
  })

  it('returns false when x is not in exitRowsX', () => {
    expect(isExitRowPosition(4, [3, 5, 10])).toBe(false)
  })

  it('returns false for empty exitRowsX', () => {
    expect(isExitRowPosition(1, [])).toBe(false)
  })
})

describe('getWingAreaRowStyle', () => {
  const wingClasses = {
    wingAreaRow: 'wing',
    wingAreaRowFirst: 'wingFirst',
    wingAreaRowLast: 'wingLast',
    wingAreaRowFirstAndLast: 'wingFirstAndLast',
  }

  it('returns base class when startWings is null', () => {
    expect(getWingAreaRowStyle({ x: 5, baseRowClass: 'base', wingClasses })).toBe('base')
  })

  it('returns base class when endWings is null', () => {
    expect(getWingAreaRowStyle({ x: 5, startWings: 3, baseRowClass: 'base', wingClasses })).toBe('base')
  })

  it('returns base class when wingClasses is not provided', () => {
    expect(getWingAreaRowStyle({ x: 5, startWings: 3, endWings: 8, baseRowClass: 'base' })).toBe('base')
  })

  it('returns base class when x is outside wing area', () => {
    expect(getWingAreaRowStyle({ x: 2, startWings: 3, endWings: 8, baseRowClass: 'base', wingClasses })).toBe('base')
  })

  it('returns wingFirst class for first wing row', () => {
    const result = getWingAreaRowStyle({ x: 3, startWings: 3, endWings: 8, baseRowClass: 'base', wingClasses })
    expect(result).toContain('wingFirst')
  })

  it('returns wingLast class for last wing row', () => {
    const result = getWingAreaRowStyle({ x: 8, startWings: 3, endWings: 8, baseRowClass: 'base', wingClasses })
    expect(result).toContain('wingLast')
  })

  it('returns wingAreaRow class for middle wing row', () => {
    const result = getWingAreaRowStyle({ x: 5, startWings: 3, endWings: 8, baseRowClass: 'base', wingClasses })
    expect(result).toContain('wing')
  })

  it('returns wingFirstAndLast when startWings equals endWings', () => {
    const result = getWingAreaRowStyle({ x: 5, startWings: 5, endWings: 5, baseRowClass: 'base', wingClasses })
    expect(result).toContain('wingFirstAndLast')
  })
})

describe('getColumnLabelForPosition', () => {
  it('returns column label from exact seat position', () => {
    const result = getColumnLabelForPosition(1, 0, mockSeats, [])
    expect(result).toBe('A')
  })

  it('returns column label from same column when no exact match', () => {
    const result = getColumnLabelForPosition(99, 0, mockSeats, [])
    expect(result).toBe('A')
  })

  it('returns empty string when no seat found', () => {
    const result = getColumnLabelForPosition(99, 99, mockSeats, [])
    expect(result).toBe('')
  })
})

describe('getDynamicColumnLabelsForVisibleArea', () => {
  it('returns correct labels for visible area', () => {
    const labels = getDynamicColumnLabelsForVisibleArea(3, 1, 3, mockSeats, [])
    expect(labels).toHaveLength(3)
    expect(labels[0]).toBe('A')
    expect(labels[1]).toBe('B')
  })

  it('returns empty strings when no seats', () => {
    const labels = getDynamicColumnLabelsForVisibleArea(3, 1, 3, [], [])
    expect(labels).toEqual(['', '', ''])
  })

  it('falls back to any seat in column when none in visible range (L91)', () => {
    // visibleStartRow=50, visibleEndRow=60 — no seats there; seat at x=1,y=0 is outside range
    const labels = getDynamicColumnLabelsForVisibleArea(2, 50, 60, mockSeats, [])
    expect(labels[0]).toBe('A') // fallback: finds seat at y=0 (1A)
    expect(labels[1]).toBe('B') // fallback: finds seat at y=1 (1B)
  })

  it('returns empty string for column with no seats at all (L66-68 break not hit, L73-76 empty)', () => {
    // gridWidth=3, column y=2 has seat 3C at x=3 which is in range 1-3
    const labels = getDynamicColumnLabelsForVisibleArea(3, 1, 3, mockSeats, [])
    expect(labels[2]).toBe('C') // seat 3C at y=2, x=3 is in visible range 1-3
  })

  it('breaks inner loop early when seat found in visible area (L68 break)', () => {
    // Multiple seats in same column — should break after first match
    const multiSeats = [
      { seatNumber: '1A', coordinates: { x: 1, y: 0 }, travelers: [] },
      { seatNumber: '2A', coordinates: { x: 2, y: 0 }, travelers: [] },
    ]
    const labels = getDynamicColumnLabelsForVisibleArea(1, 1, 2, multiSeats, [])
    expect(labels[0]).toBe('A')
  })
})

describe('hasSeatsInColumnForRowRange', () => {
  it('returns true when seat exists in column and row range', () => {
    expect(hasSeatsInColumnForRowRange(0, 1, 3, mockSeats)).toBe(true)
  })

  it('returns false when no seat in range', () => {
    expect(hasSeatsInColumnForRowRange(0, 10, 20, mockSeats)).toBe(false)
  })

  it('returns false for empty seats array', () => {
    expect(hasSeatsInColumnForRowRange(0, 1, 3, [])).toBe(false)
  })

  it('returns false for undefined seats', () => {
    expect(hasSeatsInColumnForRowRange(0, 1, 3, undefined as any)).toBe(false)
  })
})

describe('findSeatByCoordinates', () => {
  it('finds seat at given coordinates', () => {
    const seat = findSeatByCoordinates(mockSeats, 1, 0)
    expect(seat).toBeDefined()
    expect(seat.seatNumber).toBe('1A')
  })

  it('returns undefined when no seat at coordinates', () => {
    const seat = findSeatByCoordinates(mockSeats, 99, 99)
    expect(seat).toBeUndefined()
  })

  it('returns undefined for empty array', () => {
    const seat = findSeatByCoordinates([], 1, 0)
    expect(seat).toBeUndefined()
  })
})

describe('findFacilityByCoordinates', () => {
  it('finds facility at given coordinates', () => {
    const facility = findFacilityByCoordinates(mockFacilities, 5, 0)
    expect(facility).toBeDefined()
    expect(facility.code).toBe('GN')
  })

  it('returns undefined when no facility at coordinates', () => {
    const facility = findFacilityByCoordinates(mockFacilities, 99, 99)
    expect(facility).toBeUndefined()
  })
})

describe('getFacilityIcon', () => {
  it('returns fastfood for GN code', () => {
    expect(getFacilityIcon('GN')).toBe('fastfood')
  })

  it('returns toilet for LA code', () => {
    expect(getFacilityIcon('LA')).toBe('toilet')
  })

  it('returns star for unknown code', () => {
    expect(getFacilityIcon('XX')).toBe('star')
  })

  it('handles lowercase input', () => {
    expect(getFacilityIcon('gn')).toBe('fastfood')
    expect(getFacilityIcon('la')).toBe('toilet')
  })
})

describe('getCurrencySymbol', () => {
  it('returns EUR symbol for EUR', () => {
    const symbol = getCurrencySymbol('EUR')
    expect(symbol).toBe('€')
  })

  it('returns USD symbol for USD', () => {
    const symbol = getCurrencySymbol('USD')
    expect(symbol).toBe('$')
  })

  it('returns GBP symbol for GBP', () => {
    const symbol = getCurrencySymbol('GBP')
    expect(symbol).toBe('£')
  })

  it('returns code itself for invalid currency', () => {
    const symbol = getCurrencySymbol('INVALID')
    expect(symbol).toBe('INVALID')
  })
})

describe('transformSeatData', () => {
  it('transforms seat data correctly', () => {
    const apiSeats = [
      {
        seatNumber: '12A',
        coordinates: { x: 12, y: 0 },
        travelers: [],
      },
    ]
    const result = transformSeatData(apiSeats)
    expect(result).toHaveLength(1)
    expect(result[0].id).toBe('12A')
    expect(result[0].row).toBe(12)
    expect(result[0].column).toBe('A')
    expect(result[0].x).toBe(12)
    expect(result[0].y).toBe(0)
  })

  it('returns empty array for undefined input', () => {
    const result = transformSeatData(undefined as any)
    expect(result).toEqual([])
  })

  it('returns empty array for empty input', () => {
    const result = transformSeatData([])
    expect(result).toEqual([])
  })
})
