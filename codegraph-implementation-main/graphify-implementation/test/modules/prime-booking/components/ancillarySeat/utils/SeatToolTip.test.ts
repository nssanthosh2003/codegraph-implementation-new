import { handleSeatLeave } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/SeatToolTip';

describe('handleSeatLeave', () => {
  it('calls setHoveredSeat with null when provided', () => {
    const setter = jest.fn();
    handleSeatLeave(setter);
    expect(setter).toHaveBeenCalledWith(null);
  });

  it('does not throw when setHoveredSeat is undefined', () => {
    expect(() => handleSeatLeave(undefined)).not.toThrow();
  });

  it('does not throw when called with no arguments', () => {
    expect(() => handleSeatLeave()).not.toThrow();
  });
});
