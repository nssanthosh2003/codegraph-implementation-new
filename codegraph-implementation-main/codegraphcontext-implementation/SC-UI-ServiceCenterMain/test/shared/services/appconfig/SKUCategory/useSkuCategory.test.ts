import { renderHook } from '@testing-library/react';
import { useGetSkuCategories, useCreateSkuCategory, useUpdateSkuCategory, useDeleteSkuCategory } from '@/shared/services/appconfig/SKUCategory/useSkuCategory';

const mockRefetch = jest.fn();

const mockSkuCategories = [
  { name: 'Extra', skuTypeName: 'Baggage', ranking: 1 },
  { name: 'Standard', skuTypeName: 'Meal', ranking: 2 },
];

jest.mock('@apollo/client', () => ({
  useQuery: jest.fn(() => ({
    data: { getServicesDropDown: { skuTypes: [], skuCategories: mockSkuCategories } },
    loading: false,
    error: null,
    refetch: mockRefetch,
  })),
  useMutation: jest.fn(() => [jest.fn()]),
  gql: jest.fn((strings) => ({ kind: 'Document', definitions: [] })),
}));

// ─── useGetSkuCategories ──────────────────────────────────────────────────────

describe('useGetSkuCategories', () => {
  it('returns mapped getSkuCategories array from dropdown data', () => {
    const { result } = renderHook(() => useGetSkuCategories());
    expect(result.current.data.getSkuCategories).toEqual(mockSkuCategories);
  });

  it('returns empty array when data is null', () => {
    const { useQuery } = require('@apollo/client');
    useQuery.mockReturnValueOnce({ data: null, loading: false, error: null, refetch: mockRefetch });
    const { result } = renderHook(() => useGetSkuCategories());
    expect(result.current.data.getSkuCategories).toEqual([]);
  });

  it('returns loading true when query is loading', () => {
    const { useQuery } = require('@apollo/client');
    useQuery.mockReturnValueOnce({ data: null, loading: true, error: null, refetch: mockRefetch });
    const { result } = renderHook(() => useGetSkuCategories());
    expect(result.current.loading).toBe(true);
  });

  it('returns error from query', () => {
    const { useQuery } = require('@apollo/client');
    const err = new Error('Network error');
    useQuery.mockReturnValueOnce({ data: null, loading: false, error: err, refetch: mockRefetch });
    const { result } = renderHook(() => useGetSkuCategories());
    expect(result.current.error).toBe(err);
  });

  it('exposes refetch function', () => {
    const { result } = renderHook(() => useGetSkuCategories());
    expect(typeof result.current.refetch).toBe('function');
  });

  it('returns empty array when skuCategories is missing from response', () => {
    const { useQuery } = require('@apollo/client');
    useQuery.mockReturnValueOnce({
      data: { getServicesDropDown: { skuTypes: [], skuCategories: undefined } },
      loading: false, error: null, refetch: mockRefetch,
    });
    const { result } = renderHook(() => useGetSkuCategories());
    expect(result.current.data.getSkuCategories).toEqual([]);
  });
});

// ─── useCreateSkuCategory ─────────────────────────────────────────────────────

describe('useCreateSkuCategory', () => {
  it('returns a mutation function', () => {
    const { result } = renderHook(() => useCreateSkuCategory());
    expect(typeof result.current[0]).toBe('function');
  });
});

// ─── useUpdateSkuCategory ─────────────────────────────────────────────────────

describe('useUpdateSkuCategory', () => {
  it('returns a mutation function', () => {
    const { result } = renderHook(() => useUpdateSkuCategory());
    expect(typeof result.current[0]).toBe('function');
  });
});

// ─── useDeleteSkuCategory ─────────────────────────────────────────────────────

describe('useDeleteSkuCategory', () => {
  it('returns a mutation function', () => {
    const { result } = renderHook(() => useDeleteSkuCategory());
    expect(typeof result.current[0]).toBe('function');
  });
});
