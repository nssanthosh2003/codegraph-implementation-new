import { renderHook } from '@testing-library/react';
import { useGetSkuTypes, useCreateSkuType, useUpdateSkuType, useDeleteSkuType } from '@/shared/services/appconfig/SKUType/useSkuType';

const mockRefetch = jest.fn();
const mockCreateSkuType = jest.fn();
const mockUpdateSkuType = jest.fn();
const mockDeleteSkuType = jest.fn();

const mockSkuTypes = [
  { name: 'Baggage', capping: 5 },
  { name: 'Meal', capping: 1 },
];

jest.mock('@apollo/client', () => ({
  useQuery: jest.fn(() => ({
    data: { getServicesDropDown: { skuTypes: mockSkuTypes, skuCategories: [] } },
    loading: false,
    error: null,
    refetch: mockRefetch,
  })),
  useMutation: jest.fn((mutation) => {
    const name = mutation?.definitions?.[0]?.name?.value || '';
    if (name === 'CreateSkuType') return [mockCreateSkuType];
    if (name === 'UpdateSkuType') return [mockUpdateSkuType];
    if (name === 'DeleteSkuType') return [mockDeleteSkuType];
    return [jest.fn()];
  }),
  gql: jest.fn((strings) => ({ definitions: [{ name: { value: strings?.[0]?.match(/mutation (\w+)/)?.[1] || '' } }] })),
}));

// ─── useGetSkuTypes ───────────────────────────────────────────────────────────

describe('useGetSkuTypes', () => {
  it('returns mapped getSkuTypes array from dropdown data', () => {
    const { result } = renderHook(() => useGetSkuTypes());
    expect(result.current.data.getSkuTypes).toEqual(mockSkuTypes);
  });

  it('returns loading state', () => {
    const { useQuery } = require('@apollo/client');
    useQuery.mockReturnValueOnce({ data: null, loading: true, error: null, refetch: mockRefetch });
    const { result } = renderHook(() => useGetSkuTypes());
    expect(result.current.loading).toBe(true);
  });

  it('returns empty array when dropdown data is null', () => {
    const { useQuery } = require('@apollo/client');
    useQuery.mockReturnValueOnce({ data: null, loading: false, error: null, refetch: mockRefetch });
    const { result } = renderHook(() => useGetSkuTypes());
    expect(result.current.data.getSkuTypes).toEqual([]);
  });

  it('returns error state', () => {
    const { useQuery } = require('@apollo/client');
    const err = new Error('Query failed');
    useQuery.mockReturnValueOnce({ data: null, loading: false, error: err, refetch: mockRefetch });
    const { result } = renderHook(() => useGetSkuTypes());
    expect(result.current.error).toBe(err);
  });

  it('exposes refetch function', () => {
    const { result } = renderHook(() => useGetSkuTypes());
    expect(typeof result.current.refetch).toBe('function');
  });
});

// ─── useCreateSkuType ─────────────────────────────────────────────────────────

describe('useCreateSkuType', () => {
  it('returns a mutation function', () => {
    const { result } = renderHook(() => useCreateSkuType());
    expect(typeof result.current[0]).toBe('function');
  });
});

// ─── useUpdateSkuType ─────────────────────────────────────────────────────────

describe('useUpdateSkuType', () => {
  it('returns a mutation function', () => {
    const { result } = renderHook(() => useUpdateSkuType());
    expect(typeof result.current[0]).toBe('function');
  });
});

// ─── useDeleteSkuType ─────────────────────────────────────────────────────────

describe('useDeleteSkuType', () => {
  it('returns a mutation function', () => {
    const { result } = renderHook(() => useDeleteSkuType());
    expect(typeof result.current[0]).toBe('function');
  });
});
