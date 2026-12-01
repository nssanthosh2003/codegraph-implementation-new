jest.mock('@/common/store/store/globalStore', () => ({
  useGlobalStore: { getState: jest.fn() },
}));

import { checkPassengerHasConfirmedSeat } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/checkConfirmedSeatUtils';

const getGlobalState = () =>
  jest.requireMock('@/common/store/store/globalStore').useGlobalStore.getState as jest.Mock;

describe('checkPassengerHasConfirmedSeat', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns true when traveler has a confirmed seat for the flight', () => {
    getGlobalState().mockReturnValue({
      ConfirmedSeats: {
        Seat: [[{ flightID: 'f1', seatID: 's1', seat: [{ travelerId: 'PAX-1', seatNumber: '12A' }] }]],
      },
    });
    expect(checkPassengerHasConfirmedSeat('PAX-1', 'f1')).toBe(true);
  });

  it('returns false when flightID does not match', () => {
    getGlobalState().mockReturnValue({
      ConfirmedSeats: {
        Seat: [[{ flightID: 'f2', seatID: 's1', seat: [{ travelerId: 'PAX-1', seatNumber: '12A' }] }]],
      },
    });
    expect(checkPassengerHasConfirmedSeat('PAX-1', 'f1')).toBe(false);
  });

  it('returns false when travelerId does not match', () => {
    getGlobalState().mockReturnValue({
      ConfirmedSeats: {
        Seat: [[{ flightID: 'f1', seatID: 's1', seat: [{ travelerId: 'PAX-2', seatNumber: '12A' }] }]],
      },
    });
    expect(checkPassengerHasConfirmedSeat('PAX-1', 'f1')).toBe(false);
  });

  it('returns false when ConfirmedSeats.Seat is empty', () => {
    getGlobalState().mockReturnValue({ ConfirmedSeats: { Seat: [] } });
    expect(checkPassengerHasConfirmedSeat('PAX-1', 'f1')).toBe(false);
  });

  it('returns true when seat is in nested group', () => {
    getGlobalState().mockReturnValue({
      ConfirmedSeats: {
        Seat: [
          [{ flightID: 'f99', seatID: 's0', seat: [{ travelerId: 'PAX-9' }] }],
          [{ flightID: 'f1', seatID: 's1', seat: [{ travelerId: 'PAX-1', seatNumber: '5C' }] }],
        ],
      },
    });
    expect(checkPassengerHasConfirmedSeat('PAX-1', 'f1')).toBe(true);
  });
});
