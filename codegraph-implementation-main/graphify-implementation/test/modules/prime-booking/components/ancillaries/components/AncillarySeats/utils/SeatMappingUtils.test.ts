import {
  findFacilityByCoordinates,
  findSeatByCoordinates,
  getColumnLabelForPosition,
  getCurrencySymbol,
  getDynamicColumnLabelsForVisibleArea,
  getFacilityIcon,
  getWingAreaRowStyle,
  hasSeatsInColumnForRowRange,
  isExitRowPosition,
  transformSeatData,
} from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/SeatMappingUtils'

describe('SeatMappingUtils', () => {
  it('checks exit row correctly', () => {
    expect(isExitRowPosition(5, [2, 5, 8])).toBe(true)
    expect(isExitRowPosition(4, [2, 5, 8])).toBe(false)
  })

  it('returns base class when wing boundaries are missing', () => {
    expect(
      getWingAreaRowStyle({
        x: 2,
        startWings: null as unknown as number,
        endWings: 3,
        baseRowClass: 'base',
        wingClasses: {
          wingAreaRow: 'row',
          wingAreaRowFirst: 'first',
          wingAreaRowLast: 'last',
          wingAreaRowFirstAndLast: 'single',
        },
      }),
    ).toBe('base')
  })

  it('returns wing classes for first/last/middle/single rows', () => {
    const wingClasses = {
      wingAreaRow: 'row',
      wingAreaRowFirst: 'first',
      wingAreaRowLast: 'last',
      wingAreaRowFirstAndLast: 'single',
    }

    expect(getWingAreaRowStyle({ x: 3, startWings: 3, endWings: 3, baseRowClass: 'base', wingClasses })).toContain('single')
    expect(getWingAreaRowStyle({ x: 3, startWings: 3, endWings: 6, baseRowClass: 'base', wingClasses })).toContain('first')
    expect(getWingAreaRowStyle({ x: 6, startWings: 3, endWings: 6, baseRowClass: 'base', wingClasses })).toContain('last')
    expect(getWingAreaRowStyle({ x: 4, startWings: 3, endWings: 6, baseRowClass: 'base', wingClasses })).toContain('row')
    expect(getWingAreaRowStyle({ x: 8, startWings: 3, endWings: 6, baseRowClass: 'base', wingClasses })).toBe('base')
  })

  it('resolves column labels from exact seat and fallback same column seat', () => {
    const seats = [
      { coordinates: { x: 1, y: 0 }, seatNumber: '1A' },
      { coordinates: { x: 4, y: 1 }, seatNumber: '4B' },
    ]

    expect(getColumnLabelForPosition(1, 0, seats, [])).toBe('A')
    expect(getColumnLabelForPosition(10, 1, seats, [])).toBe('B')
    expect(getColumnLabelForPosition(10, 10, seats, [])).toBe('')
  })

  it('builds dynamic labels for visible range and fallback columns', () => {
    const seats = [
      { coordinates: { x: 2, y: 0 }, seatNumber: '2A' },
      { coordinates: { x: 7, y: 1 }, seatNumber: '7B' },
      { coordinates: { x: 8, y: 2 }, seatNumber: '8C' },
    ]

    const labels = getDynamicColumnLabelsForVisibleArea(4, 1, 3, seats, [])
    expect(labels).toEqual(['A', 'B', 'C', ''])
  })

  it('checks seats in row range by column', () => {
    const seats = [
      { coordinates: { x: 2, y: 1 } },
      { coordinates: { x: 9, y: 1 } },
    ]

    expect(hasSeatsInColumnForRowRange(1, 1, 3, seats)).toBe(true)
    expect(hasSeatsInColumnForRowRange(0, 1, 3, seats)).toBe(false)
  })

  it('finds seat/facility by coordinates', () => {
    const seats = [{ coordinates: { x: 2, y: 3 }, seatNumber: '2D' }]
    const facilities = [{ coordinates: { x: 4, y: 5 }, code: 'LA' }]

    expect(findSeatByCoordinates(seats, 2, 3)).toEqual(seats[0])
    expect(findSeatByCoordinates(seats, 1, 1)).toBeUndefined()

    expect(findFacilityByCoordinates(facilities, 4, 5)).toEqual(facilities[0])
    expect(findFacilityByCoordinates(facilities, 1, 1)).toBeUndefined()
  })

  it('maps facility icons and currency symbol safely', () => {
    expect(getFacilityIcon('GN')).toBe('fastfood')
    expect(getFacilityIcon('la')).toBe('toilet')
    expect(getFacilityIcon('xx')).toBe('star')

    expect(getCurrencySymbol('USD')).toBe('$')
    expect(getCurrencySymbol('INVALID')).toBe('INVALID')
  })

  it('transforms API seat data to UI shape', () => {
    const result = transformSeatData([
      {
        seatNumber: '12C',
        coordinates: { x: 12, y: 2 },
        travelers: [{ id: 'P1' }],
      },
      {
        seatNumber: 'X',
        coordinates: { x: 1, y: 7 },
        travelers: [],
      },
    ])

    expect(result[0]).toEqual(
      expect.objectContaining({ id: '12C', row: 12, column: 'C', x: 12, y: 2, seatNumber: '12C' }),
    )
    expect(result[1]).toEqual(expect.objectContaining({ row: 1, column: 'X' }))
  })
})
