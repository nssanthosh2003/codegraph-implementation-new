jest.mock('@/common/store/store/globalStore', () => ({
  useGlobalStore: {
    getState: jest.fn(() => ({ ConfirmedSeats: { Seat: [] } })),
  },
}));

jest.mock('@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/SeatmappingStore', () => ({
  UseSeatMappingStore: {
    getState: jest.fn(() => ({ removeSelectedSeat: jest.fn() })),
  },
}));

import {
  countLocallyAddedSelected,
  isLocalPendingSeat,
  isPendingAdditionRow,
  removeLocalRow,
  removeLocalRows,
  splitRowsForDelete,
} from '@/modules/prime-booking/components/ancillaries/components/ServiceSummary/manage-order/manageOrderSummaryDelete';

const row = (overrides: Record<string, unknown> = {}) => ({
  id: 'backend-service',
  passengerName: 'John Doe',
  passengerType: 'ADT',
  serviceCategory: 'Meals',
  serviceName: 'Meal',
  code: 'MEAL',
  boundSegment: 'HEL-LHR',
  flight: 'AY1',
  price: 10,
  quantity: 1,
  currency: 'EUR',
  rowType: 'service' as const,
  flightId: 'F1',
  passengerId: 'P1',
  type: 'Meals',
  ...overrides,
}) as any;

const pendingService = { id: 'meal-pending', passengerId: 'P1', flightId: 'F1' } as any;

const actions = () => ({
  pendingAdditionSeats: [] as any[],
  removePendingService: jest.fn(),
  removePendingServicesFromCartData: jest.fn(),
  clearPendingSeats: jest.fn(),
  addPendingSeats: jest.fn(),
  setConfirmedSeats: jest.fn(),
});

describe('manageOrderSummaryDelete', () => {
  it('recognizes pending service rows by pending ID or pending service identity', () => {
    expect(isPendingAdditionRow(row({ id: 'pending-meal__P1__F1' }), [])).toBe(true);
    expect(isPendingAdditionRow(row({ originalService: pendingService }), [pendingService])).toBe(true);
    expect(isPendingAdditionRow(row(), [pendingService])).toBe(false);
  });

  it('recognizes local seats but excludes bundle seats', () => {
    const localSeat = row({ rowType: 'seat', seatId: '', serviceName: '1x Seat (12A)' });
    const bundleSeat = row({ rowType: 'seat', seatId: '', bundleId: 'bundle-1' });

    expect(isLocalPendingSeat(localSeat, [])).toBe(true);
    expect(isLocalPendingSeat(bundleSeat, [])).toBe(false);
  });

  it('separates local pending services and seats from backend rows', () => {
    const localService = row({ id: 'pending-meal__P1__F1', originalService: pendingService });
    const localSeat = row({ id: 'local-seat', rowType: 'seat', seatId: '' });
    const backendService = row({ id: 'backend-meal' });

    expect(splitRowsForDelete([localService, localSeat, backendService], [pendingService], [])).toEqual({
      pendingAdditionRows: [localService],
      localSeatRows: [localSeat],
      backendRows: [backendService],
    });
  });

  it('counts only selected local additions', () => {
    const localService = row({ id: 'pending-meal__P1__F1', originalService: pendingService });
    const localSeat = row({ id: 'local-seat', rowType: 'seat', seatId: '' });
    const backendService = row({ id: 'backend-meal' });

    expect(
      countLocallyAddedSelected(
        ['pending-meal__P1__F1', 'local-seat', 'backend-meal'],
        [localService, localSeat, backendService],
        [pendingService],
        [],
      ),
    ).toBe(2);
  });

  it('removes a local pending service without requiring a backend delete', () => {
    const localService = row({ id: 'pending-meal__P1__F1', originalService: pendingService });
    const localActions = actions();

    expect(removeLocalRow(localService, [pendingService], localActions as any)).toBe(true);
    expect(localActions.removePendingServicesFromCartData).toHaveBeenCalledWith([pendingService]);
    expect(localActions.removePendingService).toHaveBeenCalledWith('meal-pending');
  });

  it('removes local seats from confirmed and pending state and clears the seat-map selection', () => {
    const store = jest.requireMock('@/common/store/store/globalStore').useGlobalStore;
    const seatStore = jest.requireMock('@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/SeatmappingStore').UseSeatMappingStore;
    const removeSelectedSeat = jest.fn();
    store.getState.mockReturnValue({
      ConfirmedSeats: { Seat: [{ flightID: 'F1', seat: [{ travelerId: 'P1', seatNumber: '12A' }, { travelerId: 'P2', seatNumber: '14B' }] }] },
    });
    seatStore.getState.mockReturnValue({ removeSelectedSeat });
    const localActions = actions();
    localActions.pendingAdditionSeats = [{ flightID: 'F1', seat: [{ travelerId: 'P1', seatNumber: '12A' }] }];
    const localSeat = row({ rowType: 'seat', seatId: '', serviceName: '1x Seat (12A)' });

    expect(removeLocalRow(localSeat, [], localActions as any)).toBe(true);
    expect(localActions.setConfirmedSeats).toHaveBeenCalledWith([{ flightID: 'F1', seat: [{ travelerId: 'P2', seatNumber: '14B' }] }]);
    expect(localActions.clearPendingSeats).toHaveBeenCalled();
    expect(localActions.addPendingSeats).not.toHaveBeenCalled();
    expect(removeSelectedSeat).toHaveBeenCalledWith('P1', 'F1');
  });

  it('removes mixed local services and seats in one bulk operation', () => {
    const localActions = actions();
    const localService = row({ id: 'pending-meal__P1__F1', originalService: pendingService });

    removeLocalRows({ pendingAdditionRows: [localService], localSeatRows: [] }, localActions as any);

    expect(localActions.removePendingService).toHaveBeenCalledWith('meal-pending');
  });
});
