import { renderHook } from '@testing-library/react';
import {
  useGetServiceMapping,
  useCreateSku,
  useUpdateSku,
  useDeleteSku,
  useServicesDropdown,
  useCheckSkuTypExists,
  useCheckSkuCategoryExists,
} from '@/shared/services/appconfig/SKUMapping/useServiceMapping';

const mockRefetch = jest.fn();
const mockCreateSku = jest.fn().mockResolvedValue({ data: { createSku: [{ id: 1, code: 'SKU001' }] } });
const mockUpdateSku = jest.fn().mockResolvedValue({ data: { updateSku: [{ id: 1, code: 'SKU001' }] } });
const mockDeleteSku = jest.fn().mockResolvedValue({ data: { deleteSku: 'SKU001' } });

const mockSkus = [
  { id: 1, code: 'SKU001', description: 'Extra Baggage', ranking: 1, capping: 5, level: 'Bound', is_enabled: 'Y', is_quick_action: 'N', sku_category: { name: 'Extra', sku_type: { name: 'Baggage' } } },
  { id: 2, code: 'SKU002', description: 'Meal', ranking: 2, capping: 1, level: 'Flight', is_enabled: 'N', is_quick_action: 'Y', sku_category: { name: 'Standard', sku_type: { name: 'Meal' } } },
];

const mockDropdown = {
  skuTypes: [{ name: 'Baggage', capping: 5 }, { name: 'Meal', capping: 1 }],
  skuCategories: [{ name: 'Extra', skuTypeName: 'Baggage', ranking: 1 }, { name: 'Standard', skuTypeName: 'Meal', ranking: 1 }],
};

jest.mock('@apollo/client', () => ({
  useQuery: jest.fn((query) => {
    const queryStr = JSON.stringify(query);
    if (queryStr.includes('getServicesMapping')) {
      return { data: { getServicesMapping: mockSkus }, loading: false, error: null, refetch: mockRefetch };
    }
    return { data: { getServicesDropDown: mockDropdown }, loading: false, error: null, refetch: mockRefetch };
  }),
  useMutation: jest.fn((mutation) => {
    const str = JSON.stringify(mutation);
    if (str.includes('createSku')) return [mockCreateSku];
    if (str.includes('updateSku')) return [mockUpdateSku];
    if (str.includes('deleteSku')) return [mockDeleteSku];
    return [jest.fn()];
  }),
  gql: jest.fn((strings) => ({ kind: 'Document', loc: { source: { body: strings.join('') } }, definitions: [] })),
}));

// ─── useGetServiceMapping ─────────────────────────────────────────────────────

describe('useGetServiceMapping', () => {
  it('returns SKU mapping data', () => {
    const { result } = renderHook(() => useGetServiceMapping());
    expect(result.current.data?.getServicesMapping).toEqual(mockSkus);
  });

  it('returns loading false when data is ready', () => {
    const { result } = renderHook(() => useGetServiceMapping());
    expect(result.current.loading).toBe(false);
  });

  it('returns null error when no error', () => {
    const { result } = renderHook(() => useGetServiceMapping());
    expect(result.current.error).toBeNull();
  });

  it('exposes refetch function', () => {
    const { result } = renderHook(() => useGetServiceMapping());
    expect(typeof result.current.refetch).toBe('function');
  });

  it('returns loading true when query is in flight', () => {
    const { useQuery } = require('@apollo/client');
    useQuery.mockReturnValueOnce({ data: null, loading: true, error: null, refetch: mockRefetch });
    const { result } = renderHook(() => useGetServiceMapping());
    expect(result.current.loading).toBe(true);
  });

  it('returns error when query fails', () => {
    const { useQuery } = require('@apollo/client');
    const err = new Error('API error');
    useQuery.mockReturnValueOnce({ data: null, loading: false, error: err, refetch: mockRefetch });
    const { result } = renderHook(() => useGetServiceMapping());
    expect(result.current.error).toBe(err);
  });
});

// ─── useServicesDropdown ──────────────────────────────────────────────────────

describe('useServicesDropdown', () => {
  it('returns dropdown data with skuTypes and skuCategories', () => {
    const { result } = renderHook(() => useServicesDropdown());
    expect(result.current.data?.getServicesDropDown.skuTypes).toHaveLength(2);
    expect(result.current.data?.getServicesDropDown.skuCategories).toHaveLength(2);
  });
});

// ─── useCreateSku ─────────────────────────────────────────────────────────────

describe('useCreateSku', () => {
  it('returns a mutation function', () => {
    const { result } = renderHook(() => useCreateSku());
    expect(typeof result.current[0]).toBe('function');
  });
});

// ─── useUpdateSku ─────────────────────────────────────────────────────────────

describe('useUpdateSku', () => {
  it('returns a mutation function', () => {
    const { result } = renderHook(() => useUpdateSku());
    expect(typeof result.current[0]).toBe('function');
  });
});

// ─── useDeleteSku ─────────────────────────────────────────────────────────────

describe('useDeleteSku', () => {
  it('returns a mutation function', () => {
    const { result } = renderHook(() => useDeleteSku());
    expect(typeof result.current[0]).toBe('function');
  });
});

// ─── useCheckSkuTypExists ─────────────────────────────────────────────────────

describe('useCheckSkuTypExists', () => {
  it('returns true for existing type name', () => {
    const { result } = renderHook(() => useCheckSkuTypExists());
    expect(result.current.checkTypeExists('Baggage')).toBe(true);
  });

  it('returns false for non-existing type name', () => {
    const { result } = renderHook(() => useCheckSkuTypExists());
    expect(result.current.checkTypeExists('NonExistent')).toBe(false);
  });

  it('getAllTypes returns all sku types', () => {
    const { result } = renderHook(() => useCheckSkuTypExists());
    expect(result.current.getAllTypes()).toHaveLength(2);
  });

  it('returns false when dropdown data is null', () => {
    const { useQuery } = require('@apollo/client');
    useQuery.mockReturnValueOnce({ data: null, loading: false, error: null, refetch: mockRefetch });
    const { result } = renderHook(() => useCheckSkuTypExists());
    expect(result.current.checkTypeExists('Baggage')).toBe(false);
  });
});

// ─── useCheckSkuCategoryExists ────────────────────────────────────────────────

describe('useCheckSkuCategoryExists', () => {
  it('returns true for existing category name', () => {
    const { result } = renderHook(() => useCheckSkuCategoryExists());
    expect(result.current.checkCategoryExists('Extra')).toBe(true);
  });

  it('returns false for non-existing category name', () => {
    const { result } = renderHook(() => useCheckSkuCategoryExists());
    expect(result.current.checkCategoryExists('Ghost')).toBe(false);
  });

  it('getCategoriesByType filters by type name', () => {
    const { result } = renderHook(() => useCheckSkuCategoryExists());
    const cats = result.current.getCategoriesByType('Baggage');
    expect(cats).toHaveLength(1);
    expect(cats[0].name).toBe('Extra');
  });

  it('getAllCategories returns all categories', () => {
    const { result } = renderHook(() => useCheckSkuCategoryExists());
    expect(result.current.getAllCategories()).toHaveLength(2);
  });

  it('returns false when dropdown data is null', () => {
    const { useQuery } = require('@apollo/client');
    useQuery.mockReturnValueOnce({ data: null, loading: false, error: null, refetch: mockRefetch });
    const { result } = renderHook(() => useCheckSkuCategoryExists());
    expect(result.current.checkCategoryExists('Extra')).toBe(false);
  });
});
