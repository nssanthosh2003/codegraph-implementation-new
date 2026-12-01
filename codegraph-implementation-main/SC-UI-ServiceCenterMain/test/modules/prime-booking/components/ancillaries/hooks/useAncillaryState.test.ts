import { renderHook, act } from '@testing-library/react';
import { useAncillaryState } from '@/modules/prime-booking/components/ancillaries/hooks/useAncillaryState';

const buildService = (overrides = {}) => ({
  id: 'S1', passengerId: 'P1', flightId: 'F1', boundIndex: 0,
  serviceCategory: 'Hot Meals', name: 'Hot Meal', type: 'Meals',
  unitCapping: 2, serviceCapping: 5, oncePerPassengerPerFlight: false,
  quantity: 1, price: 25, quota: 10,
  ...overrides,
});

const buildInitialState = (overrides = {}) => ({
  filters: {
    serviceType: 'Meals',
    passengerId: 'P1',
    flightDetails: { flightId: 'F1', boundIndex: 0, label: 'NYC-LAX' },
    serviceCategory: 'Hot Meals',
  },
  selectedServices: [],
  ...overrides,
});

describe('useAncillaryState reducer', () => {

  // ── INIT_REDUCER ────────────────────────────────────────────────────────────

  it('INIT_REDUCER replaces entire state with payload', () => {
    const { result } = renderHook(() => useAncillaryState(buildInitialState()));
    const newState = buildInitialState({ selectedServices: [buildService()] });

    act(() => result.current[1]({ type: 'INIT_REDUCER', payload: newState }));

    expect(result.current[0]).toEqual(newState);
  });

  // ── UPDATE_FILTERS ──────────────────────────────────────────────────────────

  it('UPDATE_FILTERS merges partial filter into existing filters', () => {
    const { result } = renderHook(() => useAncillaryState(buildInitialState()));

    act(() => result.current[1]({ type: 'UPDATE_FILTERS', payload: { serviceType: 'Baggage' } }));

    expect(result.current[0].filters.serviceType).toBe('Baggage');
    expect(result.current[0].filters.passengerId).toBe('P1'); // unchanged
  });

  it('UPDATE_FILTERS updates flightDetails', () => {
    const { result } = renderHook(() => useAncillaryState(buildInitialState()));
    const newFlight = { flightId: 'F2', boundIndex: 1, label: 'LAX-SFO' };

    act(() => result.current[1]({ type: 'UPDATE_FILTERS', payload: { flightDetails: newFlight } }));

    expect(result.current[0].filters.flightDetails).toEqual(newFlight);
  });

  it('UPDATE_FILTERS updates passengerId', () => {
    const { result } = renderHook(() => useAncillaryState(buildInitialState()));

    act(() => result.current[1]({ type: 'UPDATE_FILTERS', payload: { passengerId: 'P2' } }));

    expect(result.current[0].filters.passengerId).toBe('P2');
  });

  it('UPDATE_FILTERS updates serviceCategory', () => {
    const { result } = renderHook(() => useAncillaryState(buildInitialState()));

    act(() => result.current[1]({ type: 'UPDATE_FILTERS', payload: { serviceCategory: 'Cold Meals' } }));

    expect(result.current[0].filters.serviceCategory).toBe('Cold Meals');
  });

  // ── SET_SELECTED_SERVICES ───────────────────────────────────────────────────

  it('SET_SELECTED_SERVICES replaces selectedServices', () => {
    const services = [buildService(), buildService({ id: 'S2' })];
    const { result } = renderHook(() => useAncillaryState(buildInitialState()));

    act(() => result.current[1]({ type: 'SET_SELECTED_SERVICES', payload: services }));

    expect(result.current[0].selectedServices).toEqual(services);
  });

  it('SET_SELECTED_SERVICES clears selectedServices with empty array', () => {
    const { result } = renderHook(() =>
      useAncillaryState(buildInitialState({ selectedServices: [buildService()] }))
    );

    act(() => result.current[1]({ type: 'SET_SELECTED_SERVICES', payload: [] }));

    expect(result.current[0].selectedServices).toEqual([]);
  });

  // ── ADD_SERVICE ─────────────────────────────────────────────────────────────

  it('ADD_SERVICE adds new service with quantity 1', () => {
    const { result } = renderHook(() => useAncillaryState(buildInitialState()));

    act(() => result.current[1]({ type: 'ADD_SERVICE', payload: buildService({ quantity: 5 }) }));

    expect(result.current[0].selectedServices).toHaveLength(1);
    expect(result.current[0].selectedServices[0].quantity).toBe(1); // reset to 1
  });

  it('ADD_SERVICE updates existing service when id already exists', () => {
    const existing = buildService({ quantity: 1 });
    const { result } = renderHook(() =>
      useAncillaryState(buildInitialState({ selectedServices: [existing] }))
    );
    const updated = buildService({ quantity: 3 });

    act(() => result.current[1]({ type: 'ADD_SERVICE', payload: updated }));

    expect(result.current[0].selectedServices).toHaveLength(1);
    expect(result.current[0].selectedServices[0].quantity).toBe(3);
  });

  it('ADD_SERVICE adds multiple different services', () => {
    const { result } = renderHook(() => useAncillaryState(buildInitialState()));

    act(() => result.current[1]({ type: 'ADD_SERVICE', payload: buildService({ id: 'S1' }) }));
    act(() => result.current[1]({ type: 'ADD_SERVICE', payload: buildService({ id: 'S2' }) }));

    expect(result.current[0].selectedServices).toHaveLength(2);
  });

  it('ADD_SERVICES replaces matching items and appends newly added ones', () => {
    const initial = buildInitialState({
      selectedServices: [
        buildService({ id: 'S1', quantity: 1 }),
        buildService({ id: 'S2', quantity: 2 }),
      ],
    });
    const { result } = renderHook(() => useAncillaryState(initial));

    act(() => result.current[1]({
      type: 'ADD_SERVICES',
      payload: [
        buildService({ id: 'S1', quantity: 4 }),
        buildService({ id: 'S3', quantity: 1 }),
      ],
    }));

    expect(result.current[0].selectedServices).toHaveLength(3);
    expect(result.current[0].selectedServices.find((s) => s.id === 'S1')?.quantity).toBe(4);
    expect(result.current[0].selectedServices.find((s) => s.id === 'S3')?.quantity).toBe(1);
  });

  it('UPDATE_SERVICE_LEVEL merges filter updates and sets serviceLevel', () => {
    const { result } = renderHook(() => useAncillaryState(buildInitialState()));

    act(() => result.current[1]({
      type: 'UPDATE_SERVICE_LEVEL',
      payload: {
        filters: { serviceType: 'Baggage', serviceCategory: 'Extra Baggage' },
        serviceLevel: 'Bound',
      },
    }));

    expect(result.current[0].filters.serviceType).toBe('Baggage');
    expect(result.current[0].filters.serviceCategory).toBe('Extra Baggage');
    expect(result.current[0].serviceLevel).toBe('Bound');
  });

  // ── REMOVE_SERVICES ─────────────────────────────────────────────────────────

  it('REMOVE_SERVICES decrements quantity when quantity > 1', () => {
    const service = buildService({ quantity: 3 });
    const { result } = renderHook(() =>
      useAncillaryState(buildInitialState({ selectedServices: [service] }))
    );

    act(() => result.current[1]({ type: 'REMOVE_SERVICES', payload: [service] }));

    expect(result.current[0].selectedServices[0].quantity).toBe(2);
  });

  it('REMOVE_SERVICES removes service entirely when quantity reaches 0', () => {
    const service = buildService({ quantity: 1 });
    const { result } = renderHook(() =>
      useAncillaryState(buildInitialState({ selectedServices: [service] }))
    );

    act(() => result.current[1]({ type: 'REMOVE_SERVICES', payload: [service] }));

    expect(result.current[0].selectedServices).toHaveLength(0);
  });

  it('REMOVE_SERVICES returns unchanged state when service not found', () => {
    const service = buildService({ id: 'S1' });
    const { result } = renderHook(() =>
      useAncillaryState(buildInitialState({ selectedServices: [service] }))
    );

    act(() => result.current[1]({ type: 'REMOVE_SERVICES', payload: [buildService({ id: 'S999' })] }));

    expect(result.current[0].selectedServices).toHaveLength(1);
  });

  it('REMOVE_SERVICES only removes the matching service, keeps others', () => {
    const s1 = buildService({ id: 'S1', quantity: 1 });
    const s2 = buildService({ id: 'S2', quantity: 2 });
    const { result } = renderHook(() =>
      useAncillaryState(buildInitialState({ selectedServices: [s1, s2] }))
    );

    act(() => result.current[1]({ type: 'REMOVE_SERVICES', payload: [s1] }));

    expect(result.current[0].selectedServices).toHaveLength(1);
    expect(result.current[0].selectedServices[0].id).toBe('S2');
  });

  // ── default ─────────────────────────────────────────────────────────────────

  it('returns unchanged state for unknown action type', () => {
    const initial = buildInitialState();
    const { result } = renderHook(() => useAncillaryState(initial));

    act(() => result.current[1]({ type: 'UNKNOWN_ACTION' as any, payload: null }));

    expect(result.current[0]).toEqual(initial);
  });
});
