import { getDesignSystemSeatType } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/SeatTypesutils';

const makeSeat = (status: string, codes: string[] = []) => ({
  cabin: 'eco',
  seatNumber: '12A',
  coordinates: { x: 1, y: 0 },
  travelers: [{ id: 'PAX-1', seatAvailabilityStatus: status, seatCharacteristicsCodes: codes, prices: null }],
});

describe('getDesignSystemSeatType', () => {
  it('returns extraLegRoom when available with L characteristic', () => {
    expect(getDesignSystemSeatType(makeSeat('available', ['L']))).toBe('extraLegRoom');
  });

  it('returns accessible when available with H characteristic', () => {
    expect(getDesignSystemSeatType(makeSeat('available', ['H']))).toBe('accessible');
  });

  it('returns bassinet when available with B characteristic', () => {
    expect(getDesignSystemSeatType(makeSeat('available', ['B']))).toBe('bassinet');
  });

  it('returns paid when available with CH characteristic', () => {
    expect(getDesignSystemSeatType(makeSeat('available', ['CH']))).toBe('paid');
  });

  it('returns free when available with no special characteristics', () => {
    expect(getDesignSystemSeatType(makeSeat('available', []))).toBe('free');
  });

  it('returns notAvailable when status is blocked', () => {
    expect(getDesignSystemSeatType(makeSeat('blocked'))).toBe('notAvailable');
  });

  it('returns notAvailable when status is occupied', () => {
    expect(getDesignSystemSeatType(makeSeat('occupied'))).toBe('notAvailable');
  });

  it('returns free for unknown status', () => {
    expect(getDesignSystemSeatType(makeSeat('unknown'))).toBe('free');
  });

  it('is case-insensitive for status (AVAILABLE)', () => {
    expect(getDesignSystemSeatType(makeSeat('AVAILABLE', []))).toBe('free');
  });

  it('returns free when travelers is empty', () => {
    const seat = { cabin: 'eco', seatNumber: '12A', coordinates: { x: 1, y: 0 }, travelers: [] };
    expect(getDesignSystemSeatType(seat as any)).toBe('free');
  });
});
