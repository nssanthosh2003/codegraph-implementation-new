import { renderHook } from '@testing-library/react';
import { useSyncGlobalState } from '@/modules/prime-booking/components/ancillaries/hooks/useSyncGlobalState';

const buildProps = (overrides = {}) => ({
  dispatch: jest.fn(),
  ancillaryInitialState: {
    filters: {
      serviceType: 'Meals',
      passengerId: 'P1',
      flightDetails: { flightId: 'F1', boundIndex: 0, label: 'NYC-LAX' },
      serviceCategory: 'Hot Meals',
    },
    selectedServices: [],
  },
  hasInitialized: true,
  serviceCatalogue: {
    serviceTypeCategoryMap: {
      Meals: ['Hot Meals', 'Cold Meals'],
      Baggage: ['Extra Baggage'],
    },
  },
  storedServices: [],
  filters: {
    serviceType: 'Meals',
    passengerId: 'P1',
    flightDetails: { flightId: 'F1', boundIndex: 0, label: 'NYC-LAX' },
    serviceCategory: 'Hot Meals',
  },
  ...overrides,
});

describe('useSyncGlobalState', () => {
  afterEach(() => jest.clearAllMocks());

  // ── Effect 1: sync ancillaryInitialState.filters → UPDATE_FILTERS ──────────

  it('dispatches UPDATE_FILTERS with ancillaryInitialState.filters on mount', () => {
    const dispatch = jest.fn();
    renderHook(() => useSyncGlobalState(buildProps({ dispatch })));
    expect(dispatch).toHaveBeenCalledWith({
      type: 'UPDATE_FILTERS',
      payload: buildProps().ancillaryInitialState.filters,
    });
  });

  it('dispatches UPDATE_FILTERS again when ancillaryInitialState.filters reference changes', () => {
    const dispatch = jest.fn();
    const props = buildProps({ dispatch });
    const { rerender } = renderHook((p: any) => useSyncGlobalState(p), { initialProps: props });

    const newFilters = { ...props.ancillaryInitialState.filters, serviceType: 'Baggage' };
    rerender({ ...props, ancillaryInitialState: { ...props.ancillaryInitialState, filters: newFilters } });

    expect(dispatch).toHaveBeenCalledWith({ type: 'UPDATE_FILTERS', payload: newFilters });
  });

  // ── Effect 3: sync storedServices → SET_SELECTED_SERVICES ─────────────────

  it('dispatches SET_SELECTED_SERVICES with storedServices on mount', () => {
    const dispatch = jest.fn();
    renderHook(() => useSyncGlobalState(buildProps({ dispatch })));
    expect(dispatch).toHaveBeenCalledWith({ type: 'SET_SELECTED_SERVICES', payload: [] });
  });

  it('dispatches SET_SELECTED_SERVICES when storedServices changes', () => {
    const dispatch = jest.fn();
    const props = buildProps({ dispatch });
    const { rerender } = renderHook((p: any) => useSyncGlobalState(p), { initialProps: props });

    const newServices = [{ id: 'S1', name: 'Hot Meal' }];
    rerender({ ...props, storedServices: newServices });

    expect(dispatch).toHaveBeenCalledWith({ type: 'SET_SELECTED_SERVICES', payload: newServices });
  });

  it('dispatches SET_SELECTED_SERVICES with empty array when storedServices is cleared', () => {
    const dispatch = jest.fn();
    const props = buildProps({ dispatch, storedServices: [{ id: 'S1' }] });
    const { rerender } = renderHook((p: any) => useSyncGlobalState(p), { initialProps: props });

    rerender({ ...props, storedServices: [] });

    expect(dispatch).toHaveBeenCalledWith({ type: 'SET_SELECTED_SERVICES', payload: [] });
  });

  it('does not dispatch when enabled is false on mount', () => {
    const dispatch = jest.fn();

    renderHook(() => useSyncGlobalState(buildProps({ dispatch, enabled: false })));

    expect(dispatch).not.toHaveBeenCalled();
  });

  it('does not dispatch after rerender when enabled stays false and inputs change', () => {
    const dispatch = jest.fn();
    const props = buildProps({ dispatch, enabled: false, storedServices: [{ id: 'S1' }] });
    const { rerender } = renderHook((p: any) => useSyncGlobalState(p), { initialProps: props });

    rerender({
      ...props,
      ancillaryInitialState: {
        ...props.ancillaryInitialState,
        filters: { ...props.ancillaryInitialState.filters, serviceType: 'Baggage' },
      },
      storedServices: [{ id: 'S2' }],
    });

    expect(dispatch).not.toHaveBeenCalled();
  });
});
