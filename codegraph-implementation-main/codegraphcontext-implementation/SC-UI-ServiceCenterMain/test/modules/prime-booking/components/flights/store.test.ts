import { act, renderHook } from '@testing-library/react';
import { useFlightResultsStore } from '@/modules/prime-booking/components/flights/store';

// Reset store between tests
beforeEach(() => {
  useFlightResultsStore.setState({ expandedRow: null, expandedColumn: null });
});

describe('useFlightResultsStore', () => {
  describe('initial state', () => {
    it('should have expandedRow as null initially', () => {
      const { result } = renderHook(() => useFlightResultsStore());
      expect(result.current.expandedRow).toBeNull();
    });

    it('should have expandedColumn as null initially', () => {
      const { result } = renderHook(() => useFlightResultsStore());
      expect(result.current.expandedColumn).toBeNull();
    });
  });

  describe('setExpandedRow', () => {
    it('should set expandedRow to a number', () => {
      const { result } = renderHook(() => useFlightResultsStore());

      act(() => {
        result.current.setExpandedRow(3);
      });

      expect(result.current.expandedRow).toBe(3);
    });

    it('should set expandedRow to null', () => {
      const { result } = renderHook(() => useFlightResultsStore());

      act(() => {
        result.current.setExpandedRow(5);
      });
      act(() => {
        result.current.setExpandedRow(null);
      });

      expect(result.current.expandedRow).toBeNull();
    });

    it('should set expandedRow to 0', () => {
      const { result } = renderHook(() => useFlightResultsStore());

      act(() => {
        result.current.setExpandedRow(0);
      });

      expect(result.current.expandedRow).toBe(0);
    });
  });

  describe('setExpandedColumn', () => {
    it('should set expandedColumn to a number', () => {
      const { result } = renderHook(() => useFlightResultsStore());

      act(() => {
        result.current.setExpandedColumn(2);
      });

      expect(result.current.expandedColumn).toBe(2);
    });

    it('should set expandedColumn to null', () => {
      const { result } = renderHook(() => useFlightResultsStore());

      act(() => {
        result.current.setExpandedColumn(1);
      });
      act(() => {
        result.current.setExpandedColumn(null);
      });

      expect(result.current.expandedColumn).toBeNull();
    });

    it('should set expandedColumn to 0', () => {
      const { result } = renderHook(() => useFlightResultsStore());

      act(() => {
        result.current.setExpandedColumn(0);
      });

      expect(result.current.expandedColumn).toBe(0);
    });
  });

  describe('handlePriceClick', () => {
    it('should set expandedRow and expandedColumn on first click', () => {
      const { result } = renderHook(() => useFlightResultsStore());

      act(() => {
        result.current.handlePriceClick(1, 2);
      });

      expect(result.current.expandedRow).toBe(1);
      expect(result.current.expandedColumn).toBe(2);
    });

    it('should collapse (set to null) when clicking same row and column', () => {
      const { result } = renderHook(() => useFlightResultsStore());

      act(() => {
        result.current.handlePriceClick(1, 2);
      });
      act(() => {
        result.current.handlePriceClick(1, 2);
      });

      expect(result.current.expandedRow).toBeNull();
      expect(result.current.expandedColumn).toBeNull();
    });

    it('should expand new row/col when different row clicked', () => {
      const { result } = renderHook(() => useFlightResultsStore());

      act(() => {
        result.current.handlePriceClick(1, 2);
      });
      act(() => {
        result.current.handlePriceClick(3, 2);
      });

      expect(result.current.expandedRow).toBe(3);
      expect(result.current.expandedColumn).toBe(2);
    });

    it('should expand new row/col when different column clicked', () => {
      const { result } = renderHook(() => useFlightResultsStore());

      act(() => {
        result.current.handlePriceClick(1, 2);
      });
      act(() => {
        result.current.handlePriceClick(1, 3);
      });

      expect(result.current.expandedRow).toBe(1);
      expect(result.current.expandedColumn).toBe(3);
    });

    it('should handle click at row 0 column 0', () => {
      const { result } = renderHook(() => useFlightResultsStore());

      act(() => {
        result.current.handlePriceClick(0, 0);
      });

      expect(result.current.expandedRow).toBe(0);
      expect(result.current.expandedColumn).toBe(0);
    });

    it('should collapse when clicking row 0, col 0 twice', () => {
      const { result } = renderHook(() => useFlightResultsStore());

      act(() => {
        result.current.handlePriceClick(0, 0);
      });
      act(() => {
        result.current.handlePriceClick(0, 0);
      });

      expect(result.current.expandedRow).toBeNull();
      expect(result.current.expandedColumn).toBeNull();
    });
  });

  describe('store state isolation', () => {
    it('setExpandedRow does not affect expandedColumn', () => {
      const { result } = renderHook(() => useFlightResultsStore());

      act(() => {
        result.current.setExpandedColumn(5);
        result.current.setExpandedRow(2);
      });

      expect(result.current.expandedColumn).toBe(5);
      expect(result.current.expandedRow).toBe(2);
    });

    it('setExpandedColumn does not affect expandedRow', () => {
      const { result } = renderHook(() => useFlightResultsStore());

      act(() => {
        result.current.setExpandedRow(7);
        result.current.setExpandedColumn(3);
      });

      expect(result.current.expandedRow).toBe(7);
      expect(result.current.expandedColumn).toBe(3);
    });
  });
});
