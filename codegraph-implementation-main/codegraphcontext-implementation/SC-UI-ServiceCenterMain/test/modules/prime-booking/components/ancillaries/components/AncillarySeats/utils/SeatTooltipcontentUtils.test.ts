import {
  getSeatTooltipContent,
  getToolTipStyle,
  getTooltipPosition,
} from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/SeatTooltipcontentUtils'

describe('SeatTooltipcontentUtils', () => {
  it('maps paid seat tooltip values', () => {
    const result = getSeatTooltipContent({
      seatID: '12A',
      currencyCode: 'USD',
      seat: {
        cabin: 'eco',
        travelers: [
          {
            seatAvailabilityStatus: 'AVAILABLE',
            seatCharacteristicsCodes: ['CH'],
            prices: [{ total: 12.5, discount: { originalTotal: 18 }, currencyCode: 'USD' }],
          },
        ],
      } as any,
    })

    expect(result.seatType).toBe('Chargeable')
    expect(result.cabinType).toBe('Economy')
    expect(String(result.price)).toContain('12.50')
    expect(String(result.originalPrice)).toContain('18.00')
  })

  it('maps not available and extra legroom labels plus fallback cabin', () => {
    const blocked = getSeatTooltipContent({
      seatID: '1C',
      currencyCode: 'EUR',
      seat: {
        cabin: 'first',
        travelers: [{ seatAvailabilityStatus: 'BLOCKED', prices: { total: 0 } }],
      } as any,
    })

    const legroom = getSeatTooltipContent({
      seatID: '1D',
      currencyCode: 'EUR',
      seat: {
        cabin: 'business',
        travelers: [{ seatAvailabilityStatus: 'AVAILABLE', seatCharacteristicsCodes: ['L'], prices: [{ base: 0 }] }],
      } as any,
    })

    expect(blocked.seatType).toBe('Not Available')
    expect(blocked.cabinType).toBe('First Class')
    expect(legroom.seatType).toBe('Extra Legroom')
    expect(legroom.cabinType).toBe('Business')
  })

  it('chooses tooltip direction by position rules', () => {
    expect(getTooltipPosition({ rowIndex: 1, colIndex: 5, gridHeight: 10, gridWidth: 10 })).toBe('bottom')
    expect(getTooltipPosition({ rowIndex: 9, colIndex: 5, gridHeight: 10, gridWidth: 10 })).toBe('top')
    expect(getTooltipPosition({ rowIndex: 5, colIndex: 1, gridHeight: 10, gridWidth: 10 })).toBe('right')
    expect(getTooltipPosition({ rowIndex: 5, colIndex: 9, gridHeight: 10, gridWidth: 10 })).toBe('left')
    expect(getTooltipPosition({ rowIndex: 5, colIndex: 4, gridHeight: 10, gridWidth: 10 })).toBe('bottom')
  })

  it('builds tooltip style for each direction', () => {
    const base = {
      content: {
        seatID: '1A',
        seatType: 'Free',
        cabinType: 'Economy',
        price: '$0',
        originalPrice: null,
        discount: null,
        status: 'AVAILABLE',
      },
      position: { x: 100, y: 200 },
    }

    expect(getToolTipStyle({ ...base, TooltipPosition: 'left' } as any).left).toBe(-110)
    expect(getToolTipStyle({ ...base, TooltipPosition: 'right' } as any).left).toBe(120)
    expect(getToolTipStyle({ ...base, TooltipPosition: 'top' } as any).top).toBe(0)
    expect(getToolTipStyle({ ...base, TooltipPosition: 'bottom' } as any).top).toBe(240)
  })
})
