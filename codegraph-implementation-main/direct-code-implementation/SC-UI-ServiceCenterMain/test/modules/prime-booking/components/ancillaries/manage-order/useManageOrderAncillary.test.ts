import { act, renderHook } from '@testing-library/react';
import {
  getManageOrderSeedFilters,
  useManageOrderAncillary,
  useManageOrderAutoSelectCategory,
} from '@/modules/prime-booking/components/ancillaries/manage-order/useManageOrderAncillary';

const mockSetSuppressAutoInitialization = jest.fn();
const mockClearPendingServices = jest.fn();
const mockAddPendingService = jest.fn();
const mockRemovePendingServicesFromCartData = jest.fn();
const mockAppendServicesToCartData = jest.fn();
const mockPreviousPendingServiceKeysRef = { current: new Set<string>() };
const mockGlobalState: any = {
  retrieveOrderDetails: { response: { paymentStatus: 'Paid', paymentInfo: [{ id: 'pay-1' }] } },
  pendingAdditionServices: [],
};
const mockGlobalActions = {
  clearPendingServices: mockClearPendingServices,
  addPendingService: mockAddPendingService,
  removePendingServicesFromCartData: mockRemovePendingServicesFromCartData,
  appendServicesToCartData: mockAppendServicesToCartData,
};

jest.mock('@/common/store/store/globalStore', () => ({
  useGlobalStore: Object.assign((selector: any) => selector(mockGlobalState), {
    getState: () => mockGlobalActions,
  }),
}));
jest.mock('@/modules/prime-booking/components/ancillaries/store/ancillary.store', () => ({
  useAncillaryStore: (selector: any) => selector({ setSuppressAutoInitialization: mockSetSuppressAutoInitialization }),
}));
jest.mock('@/modules/prime-booking/components/ancillaries/components/AncillarySeats/store/SeatmappingStore', () => ({
  UseSeatMappingStore: () => ({ SeatMappingData: { system: 'NEVIO' } }),
}));
jest.mock('@/modules/prime-booking/components/ancillaries/manage-order/useManageOrderServiceSync', () => ({
  useManageOrderServiceSync: () => ({ previousPendingServiceKeysRef: mockPreviousPendingServiceKeysRef }),
}));
jest.mock('@/modules/prime-booking/components/ancillaries/utils/ancillaryHeaders.utils', () => ({
  getScopedCategoriesForFilters: jest.fn(() => ['Hot meals']),
}));

const meal = (id: string, type = 'Meals') => ({ id, passengerId: 'P1', flightId: 'F1', boundIndex: 0, type } as any);
const dispatch = jest.fn();
const setInEditMode = jest.fn();
const baseProps: any = {
  renderImmediately: true,
  isManageOrderFlow: true,
  orderId: 'ORD-1',
  paymentStatus: 'Paid',
  initialPassengerOptions: [{ id: 'P1' }],
  initialFlightOptions: [{ flightId: 'F1', boundIndex: 0 }],
  inEditMode: false,
  setInEditMode,
  ancillaryInitialState: { filters: {} },
  state: { filters: { serviceType: 'Meals', serviceCategory: '', passengers: [{ id: 'P1' }], flightDetails: [{ flightId: 'F1', boundIndex: 0 }] }, selectedServices: [] },
  dispatch,
  serviceCatalogue: { system: 'NEVIO', serviceTypeCategoryMap: {} },
  storedServices: [],
};

describe('useManageOrderAncillary', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGlobalState.pendingAdditionServices = [];
    mockPreviousPendingServiceKeysRef.current = new Set();
  });

  it('creates a Seats default only when no service type was supplied', () => {
    expect(getManageOrderSeedFilters(true, {})).toEqual({ serviceType: 'Seats' });
    expect(getManageOrderSeedFilters(true, { serviceType: 'Meals' })).toEqual({});
    expect(getManageOrderSeedFilters(false, {})).toEqual({});
  });

  it('exposes manage-order options and suppresses checkout auto-initialization', () => {
    const { result, unmount } = renderHook(() => useManageOrderAncillary(baseProps));
    expect(result.current.canStorePending).toBe(true);
    expect(result.current.passengerOptions).toEqual([{ id: 'P1' }]);
    expect(result.current.flightOptions).toEqual([{ flightId: 'F1', boundIndex: 0 }]);
    expect(mockSetSuppressAutoInitialization).toHaveBeenCalledWith(true);
    unmount();
    expect(mockSetSuppressAutoInitialization).toHaveBeenLastCalledWith(false);
  });

  it('stages new scoped services and preserves pending services outside the scope', () => {
    const pendingBag = meal('bag-1', 'Baggage');
    mockGlobalState.pendingAdditionServices = [meal('old-meal'), pendingBag];
    const { result } = renderHook(() => useManageOrderAncillary(baseProps));

    act(() => result.current.addPending([meal('new-meal')], (item) => item.type === 'Meals'));

    expect(mockClearPendingServices).toHaveBeenCalled();
    expect(mockAddPendingService).toHaveBeenCalledWith(pendingBag);
    expect(mockAddPendingService).toHaveBeenCalledWith(meal('new-meal'));
    expect(mockRemovePendingServicesFromCartData).toHaveBeenCalledWith([meal('old-meal')]);
    expect(mockAppendServicesToCartData).toHaveBeenCalledWith([meal('new-meal')], baseProps.serviceCatalogue);
    expect(dispatch).toHaveBeenCalledWith({ type: 'SET_SELECTED_SERVICES', payload: [] });
    expect(setInEditMode).toHaveBeenCalledWith(false);
  });

  it('selects the first scoped category only for active non-seat manage-order services', () => {
    renderHook(() => useManageOrderAutoSelectCategory({
      renderImmediately: true,
      state: baseProps.state,
      dispatch,
      serviceCatalogue: baseProps.serviceCatalogue,
    }));

    expect(dispatch).toHaveBeenCalledWith({ type: 'UPDATE_FILTERS', payload: { serviceCategory: 'Hot meals' } });
  });
});
