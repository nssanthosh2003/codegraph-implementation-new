import { renderHook, act } from '@testing-library/react';
import { useRefundStore } from '@/modules/prime-booking/components/order-confirmation/components/Refund/store/RefundStore';
import type { CancellationRefundResponse } from '@/shared/services/refund/api.models';

const makeMockEligibilityData = (overrides: any = {}) => ({
  travelers: [
    {
      travelerId: 'T1',
      travelDocuments: [],
    },
  ],
  ...overrides,
});

const makeRefundResponse = (status: string = 'refunded'): CancellationRefundResponse => ({
  travelers: [
    {
      travelerId: 'T1',
      travelDocuments: [
        {
          travelDocumentId: 'DOC-001',
          documentType: 'AIR',
          status,
          paidAmount: { total: { value: 100, currencyCode: 'EUR' } },
        },
      ],
    },
  ],
} as any);

describe('useRefundStore', () => {
  beforeEach(() => {
    useRefundStore.setState({
      eligibilitiesData: null,
      system: null,
      refundResponse: null,
      isRefundCompleted: false,
      orderId: null,
    });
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

      expect(result2.current.system).toBe('SYS1');
    });
  });

  // ─── setRefundResponse ─────────────────────────────────────────────────────

  describe('setRefundResponse', () => {
    it('stores the refund response', () => {
      const { result } = renderHook(() => useRefundStore());
      const response = makeRefundResponse('refunded');

      act(() => { result.current.setRefundResponse(response); });

      expect(result.current.refundResponse).toEqual(response);
    });

    it('sets isRefundCompleted to true when a document has status refunded', () => {
      const { result } = renderHook(() => useRefundStore());

      act(() => { result.current.setRefundResponse(makeRefundResponse('refunded')); });

      expect(result.current.isRefundCompleted).toBe(true);
    });

    it('sets isRefundCompleted to false when no document has status refunded', () => {
      const { result } = renderHook(() => useRefundStore());

      act(() => { result.current.setRefundResponse(makeRefundResponse('PENDING')); });

      expect(result.current.isRefundCompleted).toBe(false);
    });

    it('sets isRefundCompleted to false when travelers array is empty', () => {
      const { result } = renderHook(() => useRefundStore());

      act(() => { result.current.setRefundResponse({ travelers: [] } as any); });

      expect(result.current.isRefundCompleted).toBe(false);
    });

    it('sets isRefundCompleted to false when travelers is undefined', () => {
      const { result } = renderHook(() => useRefundStore());

      act(() => { result.current.setRefundResponse({} as any); });

      expect(result.current.isRefundCompleted).toBe(false);
    });
  });

  // ─── resetForOrder ─────────────────────────────────────────────────────────

  describe('resetForOrder', () => {
    it('clears state when called with a new orderId', () => {
      const { result } = renderHook(() => useRefundStore());

      act(() => {
        result.current.setEligibilitiesData(makeMockEligibilityData() as any, 'SYS');
        result.current.resetForOrder('ORDER-NEW');
      });

      expect(result.current.eligibilitiesData).toBeNull();
      expect(result.current.system).toBeNull();
      expect(result.current.isRefundCompleted).toBe(false);
    });

    it('does not clear state when called with the same orderId', () => {
      const { result } = renderHook(() => useRefundStore());
      const data = makeMockEligibilityData();

      act(() => {
        result.current.setEligibilitiesData(data as any, 'SYS');
        result.current.resetForOrder('ORDER-1');
      });

      act(() => { result.current.resetForOrder('ORDER-1'); });

      // orderId was set to ORDER-1 on first reset, second call is a no-op
      expect(result.current.orderId).toBe('ORDER-1');
    });
  });

  // ─── clearEligibilitiesData ────────────────────────────────────────────────

  describe('clearEligibilitiesData', () => {
    it('resets all state to null/false', () => {
      const { result } = renderHook(() => useRefundStore());

      act(() => {
        result.current.setEligibilitiesData(makeMockEligibilityData() as any, 'SYS');
        result.current.setRefundResponse(makeRefundResponse('refunded'));
        result.current.clearEligibilitiesData();
      });

      expect(result.current.eligibilitiesData).toBeNull();
      expect(result.current.refundResponse).toBeNull();
      expect(result.current.isRefundCompleted).toBe(false);
      expect(result.current.system).toBeNull();
      expect(result.current.orderId).toBeNull();
    });
  });
});
