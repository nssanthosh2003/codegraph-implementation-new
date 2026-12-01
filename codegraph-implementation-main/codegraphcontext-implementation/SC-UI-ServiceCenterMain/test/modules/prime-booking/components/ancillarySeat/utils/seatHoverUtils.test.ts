jest.mock('@/common/store/store/globalStore', () => ({
  useGlobalStore: { getState: jest.fn() },
}));

jest.mock(
  '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/SeatTooltipcontentUtils',
  () => ({
    getSeatTooltipContent: jest.fn(() => ({ seatID: 'S1', seatType: 'free', cabinType: 'Economy', price: 100, originalPrice: null, discount: null, status: 'available' })),
    getTooltipPosition: jest.fn(() => 'bottom'),
  })
);

import { handleSeatHover } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/seatHoverUtils';

const makeSeat = () => ({
  cabin: 'eco',
  seatNumber: '12A',
  coordinates: { x: 1, y: 0 },
  travelers: [{ id: 'PAX-1', seatAvailabilityStatus: 'available', seatCharacteristicsCodes: [], prices: [{ total: 100, currencyCode: 'USD' }] }],
});

const mockEvent = {
  currentTarget: {
    getBoundingClientRect: jest.fn(() => ({ left: 100, top: 200, width: 30, height: 30 })),
  },
} as any;

describe('handleSeatHover', () => {
  beforeEach(() => jest.clearAllMocks());

  it('calls setHoveredSeat with tooltip data', () => {
    const setHoveredSeat = jest.fn();
    handleSeatHover({
      seatID: '12A',
      event: mockEvent,
      seat: makeSeat() as any,
      Dimension: { width: 10, length: 20, exitRowsX: [], startWingsX: 5, endWingsX: 10 },
      setHoveredSeat,
    });
    expect(setHoveredSeat).toHaveBeenCalledWith(
      expect.objectContaining({
        content: expect.any(Object),
        position: expect.objectContaining({ x: expect.any(Number), y: expect.any(Number) }),
        TooltipPosition: 'bottom',
      })
    );
  });

  it('does not throw when setHoveredSeat is undefined', () => {
    expect(() =>
      handleSeatHover({
        seatID: '12A',
        event: mockEvent,
        seat: makeSeat() as any,
        Dimension: { width: 10, length: 20, exitRowsX: [], startWingsX: 5, endWingsX: 10 },
      })
    ).not.toThrow();
  });

  it('calculates position from getBoundingClientRect', () => {
    const setHoveredSeat = jest.fn();
    handleSeatHover({
      seatID: '12A',
      event: mockEvent,
      seat: makeSeat() as any,
      Dimension: { width: 10, length: 20, exitRowsX: [], startWingsX: 5, endWingsX: 10 },
      setHoveredSeat,
    });
    const call = setHoveredSeat.mock.calls[0][0];
    expect(call.position.x).toBe(115); // 100 + 30/2
    expect(call.position.y).toBe(200);
  });
});
