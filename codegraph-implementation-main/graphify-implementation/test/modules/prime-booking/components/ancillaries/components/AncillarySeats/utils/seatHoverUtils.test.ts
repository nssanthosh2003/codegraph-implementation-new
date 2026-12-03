import { handleSeatHover } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/seatHoverUtils'

jest.mock('@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/SeatTooltipcontentUtils', () => ({
  getSeatTooltipContent: jest.fn(() => ({ seatID: '12A', seatType: 'Free' })),
  getTooltipPosition: jest.fn(() => 'right'),
}))

describe('seatHoverUtils', () => {
  it('sets hovered seat details from seat and pointer location', () => {
    const setHoveredSeat = jest.fn()
    const event = {
      currentTarget: {
        getBoundingClientRect: () => ({ left: 10, top: 20, width: 40 }),
      },
    }

    handleSeatHover({
      seatID: '12A',
      event: event as any,
      seat: {
        coordinates: { x: 3, y: 2 },
        travelers: [{ prices: [{ currencyCode: 'USD' }] }],
      } as any,
      Dimension: { length: 20, width: 6 } as any,
      setHoveredSeat,
    })

    expect(setHoveredSeat).toHaveBeenCalledWith(
      expect.objectContaining({
        content: expect.any(Object),
        position: { x: 30, y: 20 },
        TooltipPosition: 'right',
      }),
    )
  })

  it('does not throw when callback is omitted', () => {
    const event = {
      currentTarget: {
        getBoundingClientRect: () => ({ left: 0, top: 0, width: 0 }),
      },
    }

    expect(() =>
      handleSeatHover({
        seatID: '1A',
        event: event as any,
        seat: { coordinates: { x: 1, y: 1 }, travelers: [{ prices: [{ currencyCode: 'USD' }] }] } as any,
        Dimension: { length: 5, width: 5 } as any,
      }),
    ).not.toThrow()
  })
})
