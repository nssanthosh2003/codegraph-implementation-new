import { renderHook, act, waitFor } from '@testing-library/react';
import { useFarecardState, useSkuPriceFilter } from '@/modules/prime-booking/components/flights/hooks/useFarecardState';

describe('useFarecardState Hook', () => {
  const mockSKUs = [
    {
      SKUId: 'sku1',
      SKUName: 'Economy Basic',
      cabinClass: 'Economy',
      prices: { totalPrices: [{ totalFare: 200 }] }
    },
    {
      SKUId: 'sku2',
      SKUName: 'Economy Plus',
      cabinClass: 'Economy',
      prices: { totalPrices: [{ totalFare: 300 }] }
    },
    {
      SKUId: 'sku3',
      SKUName: 'Business',
      cabinClass: 'Business',
      prices: { totalPrices: [{ totalFare: 500 }] }
    }
  ];

  describe('Initialization', () => {
    it('initializes with default values', () => {
      const { result } = renderHook(() => useFarecardState(mockSKUs));

      expect(result.current.selectedButton).toBe('Services');
      expect(result.current.selectedCard).toBeNull();
      expect(result.current.isContinueEnabled).toBe(false);
      expect(result.current.loadingCardIndex).toBeNull();
      expect(result.current.showSkuPopup).toBe(false);
      expect(result.current.selectedSkuDetails).toBeNull();
    });

    it('provides all required state setters', () => {
      const { result } = renderHook(() => useFarecardState(mockSKUs));

      expect(typeof result.current.setSelectedButton).toBe('function');
      expect(typeof result.current.setSelectedCard).toBe('function');
      expect(typeof result.current.setIsContinueEnabled).toBe('function');
      expect(typeof result.current.setLoadingCardIndex).toBe('function');
      expect(typeof result.current.setShowSkuPopup).toBe('function');
      expect(typeof result.current.setSelectedSkuDetails).toBe('function');
    });

    it('provides button refs', () => {
      const { result } = renderHook(() => useFarecardState(mockSKUs));

      expect(result.current.servicesButtonRef).toBeDefined();
      expect(result.current.termsButtonRef).toBeDefined();
      expect(result.current.servicesButtonRef.current).toBeNull();
      expect(result.current.termsButtonRef.current).toBeNull();
    });

    it('initializes button positions', () => {
      const { result } = renderHook(() => useFarecardState(mockSKUs));

      expect(result.current.buttonPositions).toEqual({ left: 0, width: 0 });
    });
  });

  describe('State Updates', () => {
    it('updates selected button', () => {
      const { result } = renderHook(() => useFarecardState(mockSKUs));

      act(() => {
        result.current.setSelectedButton('Terms & Conditions');
      });

      expect(result.current.selectedButton).toBe('Terms & Conditions');
    });

    it('updates selected card', () => {
      const { result } = renderHook(() => useFarecardState(mockSKUs));

      act(() => {
        result.current.setSelectedCard(1);
      });

      expect(result.current.selectedCard).toBe(1);
    });

    it('updates continue enabled state', () => {
      const { result } = renderHook(() => useFarecardState(mockSKUs));

      act(() => {
        result.current.setIsContinueEnabled(true);
      });

      expect(result.current.isContinueEnabled).toBe(true);
    });

    it('updates loading card index', () => {
      const { result } = renderHook(() => useFarecardState(mockSKUs));

      act(() => {
        result.current.setLoadingCardIndex(2);
      });

      expect(result.current.loadingCardIndex).toBe(2);
    });

    it('updates SKU popup visibility', () => {
      const { result } = renderHook(() => useFarecardState(mockSKUs));

      act(() => {
        result.current.setShowSkuPopup(true);
      });

      expect(result.current.showSkuPopup).toBe(true);
    });

    it('updates selected SKU details', () => {
      const { result } = renderHook(() => useFarecardState(mockSKUs));

      act(() => {
        result.current.setSelectedSkuDetails(mockSKUs[0]);
      });

      expect(result.current.selectedSkuDetails).toEqual(mockSKUs[0]);
    });
  });

  describe('Auto-selection - Saved SKU', () => {
    it('restores saved SKU selection', () => {
      const { result } = renderHook(() => useFarecardState(mockSKUs, 'sku2'));

      expect(result.current.selectedCard).toBe(1);
      expect(result.current.isContinueEnabled).toBe(true);
    });

    it('handles invalid saved SKU ID', () => {
      const { result } = renderHook(() => useFarecardState(mockSKUs, 'invalid-sku'));

      expect(result.current.selectedCard).toBeNull();
    });

    it('prioritizes saved SKU over other auto-selection', () => {
      const { result } = renderHook(() => useFarecardState(mockSKUs, 'sku3', 0, 'Economy'));

      expect(result.current.selectedCard).toBe(2);
      expect(result.current.isContinueEnabled).toBe(true);
    });

    it('restores first SKU when saved ID matches', () => {
      const { result } = renderHook(() => useFarecardState(mockSKUs, 'sku1'));

      expect(result.current.selectedCard).toBe(0);
    });
  });

  describe('Auto-selection - Price Range', () => {
    it('matches displayed price when price range filter is active', () => {
      const { result } = renderHook(() => 
        useFarecardState(mockSKUs, undefined, null, null, '250 - 350', '300')
      );

      expect(result.current.selectedCard).toBe(1);
      expect(result.current.isContinueEnabled).toBe(true);
    });

    it('handles invalid displayed price', () => {
      const { result } = renderHook(() => 
        useFarecardState(mockSKUs, undefined, null, null, '250 - 350', 'invalid')
      );

      expect(result.current.selectedCard).toBeNull();
    });

    it('ignores displayed price when it is dash', () => {
      const { result } = renderHook(() => 
        useFarecardState(mockSKUs, undefined, null, null, '250 - 350', '-')
      );

      expect(result.current.selectedCard).toBeNull();
    });

    it('matches price with tolerance of 1', () => {
      const { result } = renderHook(() => 
        useFarecardState(mockSKUs, undefined, null, null, '199 - 350', '201')
      );

      expect(result.current.selectedCard).toBe(0);
    });

    it('does not match price outside tolerance', () => {
      const { result } = renderHook(() => 
        useFarecardState(mockSKUs, undefined, null, null, '250 - 350', '195')
      );

      expect(result.current.selectedCard).toBeNull();
    });

    it('handles price range without displayed price', () => {
      const { result } = renderHook(() => 
        useFarecardState(mockSKUs, undefined, null, null, '250 - 350', undefined)
      );

      expect(result.current.selectedCard).toBeNull();
    });
  });

  describe('Auto-selection - Cabin Class', () => {
    it('auto-selects minimum priced SKU from selected cabin', () => {
      const { result } = renderHook(() => useFarecardState(mockSKUs, undefined, 0, 'Economy'));

      expect(result.current.selectedCard).toBe(0);
      expect(result.current.isContinueEnabled).toBe(true);
    });

    it('selects cheapest Economy SKU', () => {
      const { result } = renderHook(() => useFarecardState(mockSKUs, undefined, 0, 'Economy'));

      const selectedSKU = mockSKUs[result.current.selectedCard!];
      expect(selectedSKU.cabinClass).toBe('Economy');
      expect(selectedSKU.prices.totalPrices[0].totalFare).toBe(200);
    });

    it('selects Business SKU when Business cabin selected', () => {
      const { result } = renderHook(() => useFarecardState(mockSKUs, undefined, 1, 'Business'));

      const selectedSKU = mockSKUs[result.current.selectedCard!];
      expect(selectedSKU.cabinClass).toBe('Business');
    });

    it('handles no matching cabin class', () => {
      const { result } = renderHook(() => useFarecardState(mockSKUs, undefined, 2, 'FirstClass'));

      expect(result.current.selectedCard).toBeNull();
    });

    it('handles null selected column', () => {
      const { result } = renderHook(() => useFarecardState(mockSKUs, undefined, null, null));

      expect(result.current.selectedCard).toBeNull();
    });

    it('handles undefined cabin class', () => {
      const { result } = renderHook(() => useFarecardState(mockSKUs, undefined, 0, undefined));

      expect(result.current.selectedCard).toBeNull();
    });
  });

  describe('Empty SKU Array', () => {
    it('handles empty SKU array', () => {
      const { result } = renderHook(() => useFarecardState([]));

      expect(result.current.selectedCard).toBeNull();
      expect(result.current.isContinueEnabled).toBe(false);
    });

    it('does not auto-select with empty array', () => {
      const { result } = renderHook(() => useFarecardState([], 'sku1', 0, 'Economy'));

      expect(result.current.selectedCard).toBeNull();
    });
  });

  describe('Escape Key Handler', () => {
    it('closes SKU popup on Escape key', async () => {
      const { result } = renderHook(() => useFarecardState(mockSKUs));

      act(() => {
        result.current.setShowSkuPopup(true);
        result.current.setSelectedSkuDetails(mockSKUs[0]);
      });

      expect(result.current.showSkuPopup).toBe(true);

      act(() => {
        const event = new KeyboardEvent('keydown', { key: 'Escape' });
        document.dispatchEvent(event);
      });

      await waitFor(() => {
        expect(result.current.showSkuPopup).toBe(false);
        expect(result.current.selectedSkuDetails).toBeNull();
      });
    });

    it('does not close popup on other keys', () => {
      const { result } = renderHook(() => useFarecardState(mockSKUs));

      act(() => {
        result.current.setShowSkuPopup(true);
        result.current.setSelectedSkuDetails(mockSKUs[0]);
      });

      act(() => {
        const event = new KeyboardEvent('keydown', { key: 'Enter' });
        document.dispatchEvent(event);
      });

      expect(result.current.showSkuPopup).toBe(true);
      expect(result.current.selectedSkuDetails).toEqual(mockSKUs[0]);
    });

    it('does not trigger when popup is closed', () => {
      const { result } = renderHook(() => useFarecardState(mockSKUs));

      expect(result.current.showSkuPopup).toBe(false);

      act(() => {
        const event = new KeyboardEvent('keydown', { key: 'Escape' });
        document.dispatchEvent(event);
      });

      expect(result.current.showSkuPopup).toBe(false);
    });
  });

  describe('Re-renders and Updates', () => {
    it('re-selects card when SKUs change', () => {
      const { result, rerender } = renderHook(
        ({ skus, savedId }) => useFarecardState(skus, savedId),
        { initialProps: { skus: mockSKUs, savedId: 'sku1' } }
      );

      expect(result.current.selectedCard).toBe(0);

      const newSKUs = [mockSKUs[1], mockSKUs[2]];
      rerender({ skus: newSKUs, savedId: 'sku2' });

      expect(result.current.selectedCard).toBe(0);
    });

    it('updates selection when cabin class changes', () => {
      const { result, rerender } = renderHook(
        ({ skus, column, cabin }) => useFarecardState(skus, undefined, column, cabin),
        { initialProps: { skus: mockSKUs, column: 0, cabin: 'Economy' } }
      );

      expect(result.current.selectedCard).toBe(0);

      rerender({ skus: mockSKUs, column: 1, cabin: 'Business' });

      expect(result.current.selectedCard).toBe(2);
    });

    it('maintains state across re-renders without prop changes', () => {
      const { result, rerender } = renderHook(() => useFarecardState(mockSKUs));

      act(() => {
        result.current.setSelectedCard(1);
        result.current.setIsContinueEnabled(true);
      });

      rerender();

      expect(result.current.selectedCard).toBe(1);
      expect(result.current.isContinueEnabled).toBe(true);
    });
  });

  describe('Complex Scenarios', () => {
    it('handles multiple SKUs with same price', () => {
      const samePriceSKUs = [
        { ...mockSKUs[0], prices: { totalPrices: [{ totalFare: 200 }] } },
        { ...mockSKUs[1], prices: { totalPrices: [{ totalFare: 200 }] } }
      ];

      const { result } = renderHook(() => useFarecardState(samePriceSKUs, undefined, 0, 'Economy'));

      expect(result.current.selectedCard).toBe(0);
    });

    it('handles SKUs with missing price data', () => {
      const skusWithMissingPrice = [
        { ...mockSKUs[0], prices: null },
        mockSKUs[1]
      ];

      const { result } = renderHook(() => useFarecardState(skusWithMissingPrice, undefined, 0, 'Economy'));

      expect(result.current.selectedCard).toBe(1);
    });

    it('handles SKUs with Infinity price', () => {
      const skusWithInfinityPrice = [
        { ...mockSKUs[0], prices: { totalPrices: [{ totalFare: Infinity }] } },
        mockSKUs[1]
      ];

      const { result } = renderHook(() => useFarecardState(skusWithInfinityPrice, undefined, 0, 'Economy'));

      expect(result.current.selectedCard).toBe(1);
    });
  });
});

describe('useSkuPriceFilter Hook', () => {
  const mockSKU = {
    prices: { totalPrices: [{ totalFare: 250 }] }
  };

  describe('No Filter', () => {
    it('returns true when no price range is selected', () => {
      const { result } = renderHook(() => useSkuPriceFilter(undefined));
      expect(result.current(mockSKU)).toBe(true);
    });

    it('returns true when price range is "All Prices"', () => {
      const { result } = renderHook(() => useSkuPriceFilter('All Prices'));
      expect(result.current(mockSKU)).toBe(true);
    });
  });

  describe('Price Range Filtering', () => {
    it('filters SKU within price range', () => {
      const { result } = renderHook(() => useSkuPriceFilter('200 - 300'));
      expect(result.current(mockSKU)).toBe(true);
    });

    it('filters out SKU outside price range', () => {
      const { result } = renderHook(() => useSkuPriceFilter('100 - 200'));
      expect(result.current(mockSKU)).toBe(false);
    });

    it('handles price at lower boundary', () => {
      const { result } = renderHook(() => useSkuPriceFilter('250 - 300'));
      expect(result.current(mockSKU)).toBe(true);
    });

    it('handles price at upper boundary', () => {
      const { result } = renderHook(() => useSkuPriceFilter('200 - 250'));
      expect(result.current(mockSKU)).toBe(true);
    });

    it('filters out price below range', () => {
      const { result } = renderHook(() => useSkuPriceFilter('300 - 400'));
      expect(result.current(mockSKU)).toBe(false);
    });

    it('filters out price above range', () => {
      const { result } = renderHook(() => useSkuPriceFilter('100 - 200'));
      expect(result.current(mockSKU)).toBe(false);
    });
  });

  describe('Edge Cases', () => {
    it('filters out SKU with zero price', () => {
      const { result } = renderHook(() => useSkuPriceFilter('100 - 300'));
      const zeroSKU = { prices: { totalPrices: [{ totalFare: 0 }] } };
      expect(result.current(zeroSKU)).toBe(false);
    });

    it('handles missing price data', () => {
      const { result } = renderHook(() => useSkuPriceFilter('100 - 300'));
      const noPrice = {};
      expect(result.current(noPrice)).toBe(false);
    });

    it('handles null prices object', () => {
      const { result } = renderHook(() => useSkuPriceFilter('100 - 300'));
      const nullPrice = { prices: null };
      expect(result.current(nullPrice)).toBe(false);
    });

    it('handles undefined totalPrices', () => {
      const { result } = renderHook(() => useSkuPriceFilter('100 - 300'));
      const undefinedTotal = { prices: { totalPrices: undefined } };
      expect(result.current(undefinedTotal)).toBe(false);
    });

    it('handles empty totalPrices array', () => {
      const { result } = renderHook(() => useSkuPriceFilter('100 - 300'));
      const emptyTotal = { prices: { totalPrices: [] } };
      expect(result.current(emptyTotal)).toBe(false);
    });
  });

  describe('Price Format Handling', () => {
    it('handles invalid price range format', () => {
      const { result } = renderHook(() => useSkuPriceFilter('invalid'));
      expect(result.current(mockSKU)).toBe(true);
    });

    it('handles price range with commas', () => {
      const { result } = renderHook(() => useSkuPriceFilter('1,000 - 2,000'));
      const expensiveSKU = { prices: { totalPrices: [{ totalFare: 1500 }] } };
      expect(result.current(expensiveSKU)).toBe(true);
    });

    it('handles price range with multiple commas', () => {
      const { result } = renderHook(() => useSkuPriceFilter('10,000 - 20,000'));
      const veryExpensiveSKU = { prices: { totalPrices: [{ totalFare: 15000 }] } };
      expect(result.current(veryExpensiveSKU)).toBe(true);
    });

    it('handles price range with spaces', () => {
      const { result } = renderHook(() => useSkuPriceFilter('  200  -  300  '));
      expect(result.current(mockSKU)).toBe(true);
    });

    it('handles single number in range', () => {
      const { result } = renderHook(() => useSkuPriceFilter('250'));
      expect(result.current(mockSKU)).toBe(true);
    });
  });

  describe('Memoization', () => {
    it('memoizes filter function', () => {
      const { result, rerender } = renderHook(
        ({ range }) => useSkuPriceFilter(range),
        { initialProps: { range: '200 - 300' } }
      );

      const firstFilter = result.current;
      rerender({ range: '200 - 300' });
      const secondFilter = result.current;

      expect(firstFilter).toBe(secondFilter);
    });

    it('updates filter when price range changes', () => {
      const { result, rerender } = renderHook(
        ({ range }) => useSkuPriceFilter(range),
        { initialProps: { range: '200 - 300' } }
      );

      expect(result.current(mockSKU)).toBe(true);

      rerender({ range: '300 - 400' });
      expect(result.current(mockSKU)).toBe(false);
    });

    it('creates new filter function on range change', () => {
      const { result, rerender } = renderHook(
        ({ range }) => useSkuPriceFilter(range),
        { initialProps: { range: '200 - 300' } }
      );

      const firstFilter = result.current;
      rerender({ range: '300 - 400' });
      const secondFilter = result.current;

      expect(firstFilter).not.toBe(secondFilter);
    });
  });

  describe('Multiple SKUs', () => {
    it('filters multiple SKUs correctly', () => {
      const { result } = renderHook(() => useSkuPriceFilter('200 - 300'));
      
      const sku1 = { prices: { totalPrices: [{ totalFare: 150 }] } };
      const sku2 = { prices: { totalPrices: [{ totalFare: 250 }] } };
      const sku3 = { prices: { totalPrices: [{ totalFare: 350 }] } };

      expect(result.current(sku1)).toBe(false);
      expect(result.current(sku2)).toBe(true);
      expect(result.current(sku3)).toBe(false);
    });

    it('handles mixed valid and invalid SKUs', () => {
      const { result } = renderHook(() => useSkuPriceFilter('200 - 300'));
      
      const validSKU = { prices: { totalPrices: [{ totalFare: 250 }] } };
      const invalidSKU = { prices: null };
      const zeroSKU = { prices: { totalPrices: [{ totalFare: 0 }] } };

      expect(result.current(validSKU)).toBe(true);
      expect(result.current(invalidSKU)).toBe(false);
      expect(result.current(zeroSKU)).toBe(false);
    });
  });

  describe('Boundary Testing', () => {
    it('includes exact lower boundary', () => {
      const { result } = renderHook(() => useSkuPriceFilter('250 - 300'));
      const lowerBoundSKU = { prices: { totalPrices: [{ totalFare: 250 }] } };
      expect(result.current(lowerBoundSKU)).toBe(true);
    });

    it('includes exact upper boundary', () => {
      const { result } = renderHook(() => useSkuPriceFilter('200 - 250'));
      const upperBoundSKU = { prices: { totalPrices: [{ totalFare: 250 }] } };
      expect(result.current(upperBoundSKU)).toBe(true);
    });

    it('excludes just below lower boundary', () => {
      const { result } = renderHook(() => useSkuPriceFilter('250 - 300'));
      const belowSKU = { prices: { totalPrices: [{ totalFare: 249.99 }] } };
      expect(result.current(belowSKU)).toBe(false);
    });

    it('excludes just above upper boundary', () => {
      const { result } = renderHook(() => useSkuPriceFilter('200 - 250'));
      const aboveSKU = { prices: { totalPrices: [{ totalFare: 250.01 }] } };
      expect(result.current(aboveSKU)).toBe(false);
    });
  });
});
