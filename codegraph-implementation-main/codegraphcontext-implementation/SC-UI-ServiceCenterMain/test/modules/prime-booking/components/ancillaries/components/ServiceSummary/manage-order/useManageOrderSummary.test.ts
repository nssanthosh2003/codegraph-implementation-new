import { act, renderHook } from '@testing-library/react';
import { useManageOrderSummary } from '@/modules/prime-booking/components/ancillaries/components/ServiceSummary/manage-order/useManageOrderSummary';

const mockRows = [{ id: 'pending-1', rowType: 'service' }];
const mockGlobalState: any = {
  retrieveOrderDetails: { response: {} },
  pendingAdditionServices: [],
  pendingAdditionSeats: [],
  removePendingService: jest.fn(),
  removePendingServicesFromCartData: jest.fn(),
  clearPendingSeats: jest.fn(),
  addPendingSeats: jest.fn(),
  setConfirmedSeats: jest.fn(),
};
jest.mock('@/common/store/store/globalStore', () => ({
  useGlobalStore: Object.assign((selector?: any) => selector ? selector(mockGlobalState) : mockGlobalState, {
    getState: () => mockGlobalState,
  }),
}));
jest.mock('@/modules/prime-booking/components/ancillaries/components/ServiceSummary/manage-order/manageOrderSummaryRows', () => ({
  buildPurchasedRows: jest.fn(() => [{ id: 'paid-1', rowType: 'service' }]),
  buildPendingBaseRows: jest.fn(() => mockRows),
  buildPendingAdditionRows: jest.fn(() => []),
  mergePendingRows: jest.fn((base, additions) => [...base, ...additions]),
  selectRowsForView: jest.fn((view, purchased, pending) => view === 'purchased' ? purchased : view === 'pending' ? pending : [...purchased, ...pending]),
}));
jest.mock('@/modules/prime-booking/components/ancillaries/components/ServiceSummary/manage-order/manageOrderSummaryDelete', () => ({
  countLocallyAddedSelected: jest.fn(() => 1),
  splitRowsForDelete: jest.fn(() => ({ pendingAdditionRows: [], localSeatRows: [], backendRows: [] })),
  removeLocalRows: jest.fn(),
  removeLocalRow: jest.fn(() => false),
}));

describe('useManageOrderSummary', () => {
  it('is idle outside manage order', () => {
    const { result } = renderHook(() => useManageOrderSummary({ storeRows: [] as any, isManageOrderFlow: false, selectedIds: [], currencyCode: 'EUR' }));
    expect(result.current.rows).toBeNull();
    expect(result.current.locallyAddedSelectedCount).toBe(0);
  });

  it('switches between all, pending and purchased views', () => {
    const { result } = renderHook(() => useManageOrderSummary({ storeRows: [] as any, isManageOrderFlow: true, selectedIds: ['pending-1'], currencyCode: 'EUR' }));
    expect(result.current.rows?.map((row: any) => row.id)).toEqual(['paid-1', 'pending-1']);
    expect(result.current.pendingRowsCount).toBe(1);
    expect(result.current.purchasedRowsCount).toBe(1);
    expect(result.current.locallyAddedSelectedCount).toBe(1);

    act(() => result.current.setView('purchased'));
    expect(result.current.rows?.map((row: any) => row.id)).toEqual(['paid-1']);
    expect(result.current.isPurchasedView).toBe(true);
  });
});
