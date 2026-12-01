import { getSeatTooltipContent, getTooltipPosition, getToolTipStyle } from '../../../../../../src/modules/prime-booking/components/order-confirmation/components/seats/utils/SeatTooltipcontentUtils'

jest.mock('@/modules/prime-booking/components/order-confirmation/components/seats/utils/SeatTypesutils', () => ({
  getDesignSystemSeatType: jest.fn(() => 'free'),
}))

jest.mock('@nevioservicecenter/design-system', () => ({
  formatCurrency: jest.fn((amount: number) => `€${amount}`),
}))

jest.mock('@/modules/prime-booking/components/cart/utils/capitalize-utils', () => ({
  capitalize: jest.fn((s: string) => s.charAt(0).toUpperCase() + s.slice(1)),
}))

const makeSeatData = (overrides: any = {}) => ({
  cabin: 'eco',
  seatNumber: '12A',
  coordinates: { x: 12, y: 0 },
  travelers: [
    {
      id: 'PAX1',
      seatAvailabilityStatus: 'Available',
      seatCharacteristicsCodes: [],
      prices: {
        base: 50,
        total: 60,
        currencyCode: 'EUR',
        totalTaxes: 10,
        ...overrides.prices,
      },
    },
  ],
  ...overrides,
})

describe('getSeatTooltipContent', () => {
  it('returns correct tooltip content for a basic seat', () => {
    const result = getSeatTooltipContent({
      seat: makeSeatData(),
      seatID: '12A',
      currencyCode: 'EUR',
    })
    expect(result.seatID).toBe('12A')
    expect(result.cabinType).toBe('Economy')
    expect(result.status).toBe('Available')
  })

  it('maps eco cabin to Economy', () => {
    const result = getSeatTooltipContent({ seat: makeSeatData(), seatID: '1A', currencyCode: 'EUR' })
    expect(result.cabinType).toBe('Economy')
  })

  it('maps business cabin to Business', () => {
    const result = getSeatTooltipContent({ seat: makeSeatData({ cabin: 'business' }), seatID: '1A', currencyCode: 'EUR' })
    expect(result.cabinType).toBe('Business')
  })

  it('maps other cabin to First Class', () => {
    const result = getSeatTooltipContent({ seat: makeSeatData({ cabin: 'first' }), seatID: '1A', currencyCode: 'EUR' })
    expect(result.cabinType).toBe('First Class')
  })

  it('handles array prices format', () => {
    const seatWithArrayPrices = {
      ...makeSeatData(),
      travelers: [
        {
          id: 'PAX1',
          seatAvailabilityStatus: 'Available',
          seatCharacteristicsCodes: [],
          prices: [{ base: 50, total: 60, currencyCode: 'EUR', totalTaxes: 10 }],
        },
      ],
    }
    const result = getSeatTooltipContent({ seat: seatWithArrayPrices, seatID: '12A', currencyCode: 'EUR' })
    expect(result.seatID).toBe('12A')
  })

  it('handles zero price', () => {
    const seatWithZeroPrice = {
      ...makeSeatData(),
      travelers: [
        {
          id: 'PAX1',
          seatAvailabilityStatus: 'Available',
          seatCharacteristicsCodes: [],
          prices: { base: 0, total: 0, currencyCode: 'EUR', totalTaxes: 0 },
        },
      ],
    }
    const result = getSeatTooltipContent({ seat: seatWithZeroPrice, seatID: '12A', currencyCode: 'EUR' })
    expect(result.price).toBe(0)
  })

  it('transforms notavailable seat type', () => {
    const { getDesignSystemSeatType } = require('@/modules/prime-booking/components/order-confirmation/components/seats/utils/SeatTypesutils')
    getDesignSystemSeatType.mockReturnValueOnce('notAvailable')
    const result = getSeatTooltipContent({ seat: makeSeatData(), seatID: '12A', currencyCode: 'EUR' })
    expect(result.seatType).toBe('Not Available')
  })

  it('transforms extralegroom seat type', () => {
    const { getDesignSystemSeatType } = require('@/modules/prime-booking/components/order-confirmation/components/seats/utils/SeatTypesutils')
    getDesignSystemSeatType.mockReturnValueOnce('extraLegRoom')
    const result = getSeatTooltipContent({ seat: makeSeatData(), seatID: '12A', currencyCode: 'EUR' })
    expect(result.seatType).toBe('Extra Legroom')
  })
})

describe('getTooltipPosition', () => {
  it('returns bottom for top rows (rowPercent <= 0.2)', () => {
    expect(getTooltipPosition({ rowIndex: 1, colIndex: 3, gridHeight: 10, gridWidth: 6 })).toBe('bottom')
  })

  it('returns top for bottom rows (rowPercent >= 0.8)', () => {
    expect(getTooltipPosition({ rowIndex: 9, colIndex: 3, gridHeight: 10, gridWidth: 6 })).toBe('top')
  })

  it('returns right for left columns (colPercent <= 0.2)', () => {
    expect(getTooltipPosition({ rowIndex: 5, colIndex: 0, gridHeight: 10, gridWidth: 6 })).toBe('right')
  })

  it('returns left for right columns (colPercent >= 0.8)', () => {
    expect(getTooltipPosition({ rowIndex: 5, colIndex: 5, gridHeight: 10, gridWidth: 6 })).toBe('left')
  })

  it('returns right for upper-left middle area', () => {
    expect(getTooltipPosition({ rowIndex: 3, colIndex: 2, gridHeight: 10, gridWidth: 6 })).toBe('right')
  })

  it('returns left for upper-right middle area', () => {
    expect(getTooltipPosition({ rowIndex: 3, colIndex: 4, gridHeight: 10, gridWidth: 6 })).toBe('left')
  })

  it('returns bottom for lower-left middle area', () => {
    expect(getTooltipPosition({ rowIndex: 7, colIndex: 2, gridHeight: 10, gridWidth: 6 })).toBe('bottom')
  })

  it('returns top for lower-right middle area', () => {
    expect(getTooltipPosition({ rowIndex: 7, colIndex: 4, gridHeight: 10, gridWidth: 6 })).toBe('top')
  })

  it('returns bottom for center area', () => {
    expect(getTooltipPosition({ rowIndex: 5, colIndex: 2, gridHeight: 10, gridWidth: 6 })).toBe('bottom')
  })
})

describe('getToolTipStyle', () => {
  const baseHoveredSeat = {
    content: { seatID: '12A', seatType: 'free', cabinType: 'Economy', price: 0, originalPrice: null, discount: null, status: 'Available' },
    position: { x: 100, y: 200 },
    TooltipPosition: 'bottom',
  }

  it('returns fixed position style', () => {
    const style = getToolTipStyle(baseHoveredSeat)
    expect(style.position).toBe('fixed')
    expect(style.zIndex).toBe(999999)
    expect(style.pointerEvents).toBe('none')
  })

  it('positions correctly for bottom tooltip', () => {
    const style = getToolTipStyle({ ...baseHoveredSeat, TooltipPosition: 'bottom' })
    expect(style.top).toBe(240)
  })

  it('positions correctly for top tooltip', () => {
    const style = getToolTipStyle({ ...baseHoveredSeat, TooltipPosition: 'top' })
    expect(style.top).toBe(0)
  })

  it('positions correctly for left tooltip', () => {
    const style = getToolTipStyle({ ...baseHoveredSeat, TooltipPosition: 'left' })
    expect(style.left).toBe(-110)
    expect(style.transform).toBe('none')
  })

  it('positions correctly for right tooltip', () => {
    const style = getToolTipStyle({ ...baseHoveredSeat, TooltipPosition: 'right' })
    expect(style.left).toBe(120)
    expect(style.transform).toBe('none')
  })

  it('applies translateX transform for top/bottom positions', () => {
    const style = getToolTipStyle({ ...baseHoveredSeat, TooltipPosition: 'bottom' })
    expect(style.transform).toBe('translateX(-50%)')
  })
})
