import { renderHook, act } from '@testing-library/react';
import { useFlightResultsState, useSynchronizedScroll } from '@/modules/prime-booking/components/flights/hooks/useFlightResultsState';
import { setCartErrorCallback } from '@/modules/prime-booking/components/flights/utils/one-shot-cart-utils';

const updateConnection = jest.fn();
const clearConnections = jest.fn();

// Mock Apollo Client dependencies
jest.mock('@apollo/client', () => ({
  useQuery: jest.fn(() => ({
    data: null,
    loading: false,
    error: null,
    refetch: jest.fn(),
  })),
  useMutation: jest.fn(() => [
    jest.fn(),
    { data: null, loading: false, error: null }
  ]),
  ApolloClient: jest.fn().mockImplementation(() => ({
    query: jest.fn().mockResolvedValue({ data: {} }),
    mutate: jest.fn().mockResolvedValue({ data: {} }),
    cache: { writeQuery: jest.fn(), readQuery: jest.fn() },
  })),
  InMemoryCache: jest.fn(),
  createHttpLink: jest.fn(),
  gql: jest.fn(),
}));

// Mock feature mapping service
jest.mock('@/shared/services/appconfig/FeatureMapping/useFeatureMapping', () => ({
  useGetFeatureMapping: jest.fn(() => ({
    data: { getFeatureMapping: {} },
    loading: false,
    error: null,
  })),
  getFeatureMappingService: jest.fn().mockResolvedValue({}),
}));

// Mock global store
jest.mock('@/common/store/globalStore', () => {
  const useGlobalStore = jest.fn(() => ({
    searchDetails: {},
    checkoutResponse: null,
    initiateResIds: null,
    boundServices: [],
    passengersInfo: {},
    setSearchDetails: jest.fn(),
    setCheckoutResponse: jest.fn(),
    setInitiateResIds: jest.fn(),
    setBoundServices: jest.fn(),
    setPassengersInfo: jest.fn(),
  }));
  useGlobalStore.getState = jest.fn(() => ({ updateConnection, clearConnections }));
  return { useGlobalStore };
});

// Mock one-shot-cart-utils
jest.mock('@/modules/prime-booking/components/flights/utils/one-shot-cart-utils', () => ({
  setCartErrorCallback: jest.fn(),
}));

describe('useFlightResultsState Hook', () => {
  const mockConnections = [
    { id: '1', boundIndex: 0, response: [{ sku: 'test-sku-1' }] },
    { id: '2', boundIndex: 1, response: [{ sku: 'test-sku-2' }] }
  ];

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Initial State', () => {
    it('should initialize with empty liveConnections when no params provided', () => {
      const { result } = renderHook(() => useFlightResultsState());
      
      expect(result.current.liveConnections).toEqual([]);
      expect(result.current.activeIndex).toBe(0);
      expect(result.current.errorMessage).toBe(null);
      expect(result.current.cartErrorMessage).toBe(null);
      expect(result.current.activeTooltip).toBe(null);
      expect(result.current.selectedFilters).toEqual({});
      expect(result.current.cabinHighlightInfo).toEqual([]);
      expect(result.current.stopFilterInfo).toEqual([]);
      expect(result.current.selectedTimeWindow).toBe('');
      expect(result.current.selectedDuration).toBe('');
      expect(result.current.selectedFareType).toEqual([]);
      expect(result.current.selectedPriceRange).toBe('');
      expect(result.current.selectionPerConnection).toEqual({});
    });

    it('should initialize with provided connections array', () => {
      const { result } = renderHook(() => useFlightResultsState(mockConnections));
      
      expect(result.current.liveConnections).toEqual(mockConnections);
      expect(result.current.activeIndex).toBe(0);
    });

    it('should initialize with single connection', () => {
      const singleConnection = mockConnections[0];
      
      const { result } = renderHook(() => useFlightResultsState(undefined, singleConnection));
      
      expect(result.current.liveConnections).toEqual([singleConnection]);
      expect(result.current.activeIndex).toBe(0);
    });

    it('should initialize with custom global active index', () => {
      const { result } = renderHook(() => useFlightResultsState(mockConnections, undefined, 1));
      
      expect(result.current.activeIndex).toBe(1);
    });
  });

  describe('State Management Functions', () => {
    it('should provide setters for all state properties', () => {
      const { result } = renderHook(() => useFlightResultsState());
      
      expect(typeof result.current.setLiveConnections).toBe('function');
      expect(typeof result.current.setActiveIndex).toBe('function');
      expect(typeof result.current.setErrorMessage).toBe('function');
      expect(typeof result.current.setCartErrorMessage).toBe('function');
      expect(typeof result.current.setActiveTooltip).toBe('function');
      expect(typeof result.current.setSelectedFilters).toBe('function');
      expect(typeof result.current.setCabinHighlightInfo).toBe('function');
      expect(typeof result.current.setStopFilterInfo).toBe('function');
      expect(typeof result.current.setSelectedTimeWindow).toBe('function');
      expect(typeof result.current.setSelectedDuration).toBe('function');
      expect(typeof result.current.setSelectedFareType).toBe('function');
      expect(typeof result.current.setSelectedPriceRange).toBe('function');
      expect(typeof result.current.setSelectionPerConnection).toBe('function');
    });
  });

  describe('Live Connections Management', () => {
    it('should update liveConnections correctly', () => {
      const { result } = renderHook(() => useFlightResultsState());
      
      act(() => {
        result.current.setLiveConnections(mockConnections);
      });
      
      expect(result.current.liveConnections).toEqual(mockConnections);
    });
  });

  describe('Active Index Management', () => {
    it('should update activeIndex correctly', () => {
      const { result } = renderHook(() => useFlightResultsState(mockConnections));
      
      act(() => {
        result.current.setActiveIndex(1);
      });
      
      expect(result.current.activeIndex).toBe(1);
    });
  });

  describe('Error Handling', () => {
    it('should manage error message state', () => {
      const { result } = renderHook(() => useFlightResultsState());
      
      act(() => {
        result.current.setErrorMessage('Test error');
      });
      
      expect(result.current.errorMessage).toBe('Test error');
    });

    it('should manage cart error message state', () => {
      const { result } = renderHook(() => useFlightResultsState());
      
      act(() => {
        result.current.setCartErrorMessage('Cart error');
      });
      
      expect(result.current.cartErrorMessage).toBe('Cart error');
    });
  });

  describe('Filter Management', () => {
    it('should update selected filters', () => {
      const { result } = renderHook(() => useFlightResultsState());
      const filters = { stop: 'nonstop' };
      
      act(() => {
        result.current.setSelectedFilters(filters);
      });
      
      expect(result.current.selectedFilters).toEqual(filters);
    });

    it('should update time window selection', () => {
      const { result } = renderHook(() => useFlightResultsState());
      
      act(() => {
        result.current.setSelectedTimeWindow('morning');
      });
      
      expect(result.current.selectedTimeWindow).toBe('morning');
    });

    it('should update duration selection', () => {
      const { result } = renderHook(() => useFlightResultsState());
      
      act(() => {
        result.current.setSelectedDuration('short');
      });
      
      expect(result.current.selectedDuration).toBe('short');
    });

    it('should update fare type selection', () => {
      const { result } = renderHook(() => useFlightResultsState());
      const fareTypes = ['Economy', 'Business'];
      
      act(() => {
        result.current.setSelectedFareType(fareTypes);
      });
      
      expect(result.current.selectedFareType).toEqual(fareTypes);
    });

    it('should update price range selection', () => {
      const { result } = renderHook(() => useFlightResultsState());
      
      act(() => {
        result.current.setSelectedPriceRange('100-500');
      });
      
      expect(result.current.selectedPriceRange).toBe('100-500');
    });
  });

  describe('Selection Per Connection Management', () => {
    it('should manage selection per connection state', () => {
      const { result } = renderHook(() => useFlightResultsState());
      const selectionData = { 0: { skuId: 'sku-123', row: 0, column: 1 } };
      
      act(() => {
        result.current.setSelectionPerConnection(selectionData);
      });
      
      expect(result.current.selectionPerConnection).toEqual(selectionData);
    });
  });

  describe('Edge Cases', () => {
    it('should handle null connections gracefully', () => {
      const { result } = renderHook(() => useFlightResultsState(null));
      
      expect(result.current.liveConnections).toEqual([]);
    });

    it('should handle undefined connection with null connections array', () => {
      const { result } = renderHook(() => useFlightResultsState(null, undefined));
      
      expect(result.current.liveConnections).toEqual([]);
    });

    it('should handle connections with missing response property', () => {
      const connectionsWithMissingResponse = [
        { id: '1', boundIndex: 0 }
      ];
      
      const { result } = renderHook(() => useFlightResultsState(connectionsWithMissingResponse));
      
      expect(result.current.liveConnections).toEqual(connectionsWithMissingResponse);
    });

    it('should clear global connections when the prop becomes empty', () => {
      const { result, rerender } = renderHook(
        ({ connections }) => useFlightResultsState(connections),
        { initialProps: { connections: mockConnections as any[] } },
      );

      rerender({ connections: [] });

      expect(result.current.liveConnections).toEqual([]);
      expect(clearConnections).toHaveBeenCalledTimes(1);
    });

    it('should update every global connection when props change', () => {
      renderHook(() => useFlightResultsState(mockConnections));

      expect(updateConnection).toHaveBeenNthCalledWith(1, 0, mockConnections[0]);
      expect(updateConnection).toHaveBeenNthCalledWith(2, 1, mockConnections[1]);
    });

    it('should synchronize a changed global active index', () => {
      const { result, rerender } = renderHook(
        ({ index }) => useFlightResultsState(undefined, mockConnections[0], index),
        { initialProps: { index: undefined as number | undefined } },
      );

      rerender({ index: 1 });

      expect(result.current.activeIndex).toBe(1);
    });

    it('should expose current connection errors and fallback messages', () => {
      const withMessage = [{ ...mockConnections[0], error: { message: 'Sold out' } }] as any;
      const { result, rerender } = renderHook(
        ({ connections }) => useFlightResultsState(connections),
        { initialProps: { connections: withMessage } },
      );

      expect(result.current.errorMessage).toBe('Sold out');

      rerender({ connections: [{ ...mockConnections[0], error: {} }] as any });
      expect(result.current.errorMessage).toBe('An error occurred');
    });

    it('should update cart errors through the registered callback', () => {
      const { result } = renderHook(() => useFlightResultsState());
      const callback = (setCartErrorCallback as jest.Mock).mock.calls[0][0];

      act(() => callback('Cart failed'));

      expect(result.current.cartErrorMessage).toBe('Cart failed');
    });
  });

  describe('useSynchronizedScroll', () => {
    it('should synchronize every other registered scroll container', () => {
      const { result } = renderHook(() => useSynchronizedScroll());
      const source = document.createElement('div');
      const target = document.createElement('div');
      source.scrollLeft = 125;

      act(() => {
        result.current.setScrollRef(source, 0);
        result.current.setScrollRef(target, 1);
        result.current.handleScroll(0);
      });

      expect(target.scrollLeft).toBe(125);
    });

    it('should ignore an unregistered source and null targets', () => {
      const { result } = renderHook(() => useSynchronizedScroll());

      act(() => {
        result.current.setScrollRef(null, 1);
        result.current.handleScroll(0);
      });

      expect(result.current.handleScroll).toEqual(expect.any(Function));
    });
  });
});