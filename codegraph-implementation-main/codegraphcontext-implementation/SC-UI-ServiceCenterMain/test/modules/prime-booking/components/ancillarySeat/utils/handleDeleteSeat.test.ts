jest.mock('@/common/store/store/globalStore', () => ({
  useGlobalStore: { getState: jest.fn() },
}));

jest.mock('@/shared/services/deleteSeat/deleteSeat', () => ({
  DeleteSeatService: { deleteSeatMap: jest.fn() },
}));

import { handleDeleteSeat } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/handleDeleteSeat';

const getGlobalState = () =>
  jest.requireMock('@/common/store/store/globalStore').useGlobalStore.getState as jest.Mock;

const getDeleteSeatMap = () =>
  jest.requireMock('@/shared/services/deleteSeat/deleteSeat').DeleteSeatService.deleteSeatMap as jest.Mock;

describe('handleDeleteSeat', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns early without calling API when checkoutId is null', async () => {
    getGlobalState().mockReturnValue({ checkoutId: null, getConfirmedSeatBySeatId: jest.fn(), removeConfirmedSeatBySeatId: jest.fn() });
    await handleDeleteSeat('seat-1');
    expect(getDeleteSeatMap()).not.toHaveBeenCalled();
  });

  it('calls deleteSeatMap with correct payload when checkoutId exists', async () => {
    const removeConfirmedSeatBySeatId = jest.fn();
    getGlobalState().mockReturnValue({ checkoutId: 'co-1', getConfirmedSeatBySeatId: jest.fn(), removeConfirmedSeatBySeatId });
    getDeleteSeatMap().mockResolvedValue({ success: true });

    await handleDeleteSeat('seat-1');

    expect(getDeleteSeatMap()).toHaveBeenCalledWith({ checkoutId: 'co-1', seatIds: ['seat-1'] });
  });

  it('calls removeConfirmedSeatBySeatId when response is successful', async () => {
    const removeConfirmedSeatBySeatId = jest.fn();
    getGlobalState().mockReturnValue({ checkoutId: 'co-1', getConfirmedSeatBySeatId: jest.fn(), removeConfirmedSeatBySeatId });
    getDeleteSeatMap().mockResolvedValue({ success: true });

    await handleDeleteSeat('seat-1');

    expect(removeConfirmedSeatBySeatId).toHaveBeenCalledWith('seat-1');
  });

  it('does not call removeConfirmedSeatBySeatId when response is not successful', async () => {
    const removeConfirmedSeatBySeatId = jest.fn();
    getGlobalState().mockReturnValue({ checkoutId: 'co-1', getConfirmedSeatBySeatId: jest.fn(), removeConfirmedSeatBySeatId });
    getDeleteSeatMap().mockResolvedValue({ success: false });

    await handleDeleteSeat('seat-1');

    expect(removeConfirmedSeatBySeatId).not.toHaveBeenCalled();
  });
});
