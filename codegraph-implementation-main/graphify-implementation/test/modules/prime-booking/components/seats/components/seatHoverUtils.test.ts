import { handleSeatHover, handleSeatLeaveutils } from '../../../../../../src/modules/prime-booking/components/order-confirmation/components/seats/utils/seatHoverUtils'

jest.mock('@/modules/prime-booking/components/order-confirmation/components/seats/utils/SeatTooltipcontentUtils', () => ({
  getSeatTooltipContent: jest.fn(() => ({
    seatID: '12A',
    seatType: 'free',
    cabinType: 'Economy',
    price: 0,
    originalPrice: null,
    discount: null,
    status: 'Available',
  })),
  getTooltipPosition: jest.fn(() => 'bottom'),
}))

const mockSeat: any = {
  cabin: 'eco',
  seatNumber: '12A',
  coordinates: { x: 12, y: 0 },
  travelers: [
    {
      id: 'PAX1',
      seatAvailabilityStatus: 'Available',
      seatCharacteristicsCodes: [],
      prices: [{ base: 0, total: 0, currencyCode: 'EUR', totalTaxes: 0 }],
    },
  ],
}

const mockDimension = { length: 30, width: 6 }

const createMockEvent = () => ({
  currentTarget: {
    getBoundingClientRect: () => ({ left: 100, top: 200, width: 30, height: 30 }),
  },
} as unknown as React.MouseEvent)

describe('handleSeatHover', () => {
  it('calls setHoveredSeat with correct data', () => {
    const setHoveredSeat = jest.fn()
    handleSeatHover({
      seatID: '12A',
      event: createMockEvent(),
      seat: mockSeat,
      Dimension: mockDimension,
      setHoveredSeat,
    })
    expect(setHoveredSeat).toHaveBeenCalledTimes(1)
    const call = setHoveredSeat.mock.calls[0][0]
    expect(call.content).toBeDefined()
    expect(call.position).toBeDefined()
    expect(call.TooltipPosition).toBe('bottom')
  })

  it('sets position based on bounding rect', () => {
    const setHoveredSeat = jest.fn()
    handleSeatHover({
      seatID: '12A',
      event: createMockEvent(),
      seat: mockSeat,
      Dimension: mockDimension,
      setHoveredSeat,
    })
    const call = setHoveredSeat.mock.calls[0][0]
    expect(call.position.x).toBe(115) // left(100) + width(30)/2
    expect(call.position.y).toBe(200) // top
  })

  it('does not throw when setHoveredSeat is undefined', () => {
    expect(() =>
      handleSeatHover({
        seatID: '12A',
        event: createMockEvent(),
        seat: mockSeat,
        Dimension: mockDimension,
      })
    ).not.toThrow()
  })
})

describe('handleSeatLeaveutils', () => {
  it('calls setHoveredSeat with null', () => {
    const setHoveredSeat = jest.fn()
    handleSeatLeaveutils(setHoveredSeat)
    expect(setHoveredSeat).toHaveBeenCalledWith(null)
  })

  it('does not throw when setHoveredSeat is undefined', () => {
    expect(() => handleSeatLeaveutils(undefined)).not.toThrow()
  })
})
