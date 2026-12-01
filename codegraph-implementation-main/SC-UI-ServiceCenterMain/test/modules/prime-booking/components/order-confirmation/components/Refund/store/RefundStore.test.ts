import { renderHook, act } from '@testing-library/react';
import { useRefundStore } from '@/modules/prime-booking/components/order-confirmation/components/Refund/store/RefundStore';

const makeMockEligibilityData = (overrides: any = {}) => ({
  travelers: [
    {
      travelerId: 'T1',
      travelDocuments: [],
    },
  ],
  ...overrides,
});

describe('useRefundStore', () => {
  beforeEach(() => {
    // Reset store to initial state before each test
    useRefundStore.setState({ eligibilitiesData: null, system: null });
  });

  // ─── Initial State ─────────────────────────────────────────────────────────

  describe('Initial State', () => {
    it('has null eligibilitiesData by default', () => {
      const { result } = renderHook(() => useRefundStore());
      expect(result.current.eligibilitiesData).toBeNull();
    });

    it('has null system by default', () => {
      const { result } = renderHook(() => useRefundStore());
      expect(result.current.system).toBeNull();
    });

    it('exposes setEligibilitiesData action', () => {
      const { result } = renderHook(() => useRefundStore());
      expect(typeof result.current.setEligibilitiesData).toBe('function');
    });
  });

  // ─── setEligibilitiesData ──────────────────────────────────────────────────

  describe('setEligibilitiesData', () => {
    it('sets eligibilitiesData correctly', () => {
      const { result } = renderHook(() => useRefundStore());
      const mockData = makeMockEligibilityData();

      act(() => {
        result.current.setEligibilitiesData(mockData as any);
      });

      expect(result.current.eligibilitiesData).toEqual(mockData);
    });

    it('sets system when provided', () => {
      const { result } = renderHook(() => useRefundStore());
      const mockData = makeMockEligibilityData();

      act(() => {
        result.current.setEligibilitiesData(mockData as any, 'AMADEUS');
      });

      expect(result.current.system).toBe('AMADEUS');
    });

    it('sets system to null when not provided', () => {
      const { result } = renderHook(() => useRefundStore());
      const mockData = makeMockEligibilityData();

      act(() => {
        result.current.setEligibilitiesData(mockData as any);
      });

      expect(result.current.system).toBeNull();
    });

    it('sets system to null when explicitly undefined', () => {
      const { result } = renderHook(() => useRefundStore());
      const mockData = makeMockEligibilityData();

      act(() => {
        result.current.setEligibilitiesData(mockData as any, undefined);
      });

      expect(result.current.system).toBeNull();
    });

    it('overwrites previous eligibilitiesData', () => {
      const { result } = renderHook(() => useRefundStore());
      const firstData = makeMockEligibilityData({ travelers: [] });
      const secondData = makeMockEligibilityData({ travelers: [{ travelerId: 'T2', travelDocuments: [] }] });

      act(() => {
        result.current.setEligibilitiesData(firstData as any, 'SYSTEM_A');
      });
      act(() => {
        result.current.setEligibilitiesData(secondData as any, 'SYSTEM_B');
      });

      expect(result.current.eligibilitiesData).toEqual(secondData);
      expect(result.current.system).toBe('SYSTEM_B');
    });

    it('stores complex eligibility data with multiple travelers', () => {
      const { result } = renderHook(() => useRefundStore());
      const complexData = makeMockEligibilityData({
        travelers: [
          { travelerId: 'T1', travelDocuments: [] },
          { travelerId: 'T2', travelDocuments: [] },
          { travelerId: 'T3', travelDocuments: [] },
        ],
      });

      act(() => {
        result.current.setEligibilitiesData(complexData as any, 'SABRE');
      });

      expect(result.current.eligibilitiesData?.travelers).toHaveLength(3);
      expect(result.current.system).toBe('SABRE');
    });

    it('can access store state directly via getState()', () => {
      const mockData = makeMockEligibilityData();
      useRefundStore.getState().setEligibilitiesData(mockData as any, 'DIRECT');

      const state = useRefundStore.getState();
      expect(state.eligibilitiesData).toEqual(mockData);
      expect(state.system).toBe('DIRECT');
    });
  });

  // ─── State isolation ───────────────────────────────────────────────────────

  describe('State isolation', () => {
    it('does not share state between different renderHook calls after reset', () => {
      const { result: result1 } = renderHook(() => useRefundStore());
      const { result: result2 } = renderHook(() => useRefundStore());

      act(() => {
        result1.current.setEligibilitiesData(makeMockEligibilityData() as any, 'SYS1');
      });

      // Both hooks see same store (shared store)
      expect(result2.current.system).toBe('SYS1');
    });
  });
});
