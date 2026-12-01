import { renderHook } from '@testing-library/react'
import { useCurrencies, useCreateCurrency, useUpdateCurrency, useDeleteCurrency } from '@/shared/services/appconfig/Currency/useCurrency'

const mockRefetch = jest.fn()
const mockCurrencies = [
  { code: 'EUR', name: 'Euro', airlinecode: 'AY' },
  { code: 'USD', name: 'US Dollar', airlinecode: 'AY' },
]

jest.mock('@/shared/services/appconfig/client', () => ({ client: {} }))
jest.mock('@apollo/client', () => ({
  useQuery: jest.fn(() => ({ data: { getCurrencies: { data: mockCurrencies } }, loading: false, error: null, refetch: mockRefetch })),
  useMutation: jest.fn(() => [jest.fn()]),
  gql: jest.fn((s) => ({ kind: 'Document', definitions: [] })),
}))

beforeEach(() => jest.clearAllMocks())

describe('useCurrencies', () => {
  it('returns currencies data', () => {
    const { result } = renderHook(() => useCurrencies('AY'))
    expect(result.current.data.getCurrencies.data).toEqual(mockCurrencies)
  })

  it('returns loading true when loading', () => {
    const { useQuery } = require('@apollo/client')
    useQuery.mockReturnValueOnce({ data: null, loading: true, error: null, refetch: mockRefetch })
    const { result } = renderHook(() => useCurrencies('AY'))
    expect(result.current.loading).toBe(true)
  })

  it('returns error when query fails', () => {
    const { useQuery } = require('@apollo/client')
    const err = new Error('Network error')
    useQuery.mockReturnValueOnce({ data: null, loading: false, error: err, refetch: mockRefetch })
    const { result } = renderHook(() => useCurrencies('AY'))
    expect(result.current.error).toBe(err)
  })

  it('passes airlinecode as variable', () => {
    const { useQuery } = require('@apollo/client')
    renderHook(() => useCurrencies('AY'))
    expect(useQuery).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ variables: { airlinecode: 'AY' } }))
  })

  it('uses cache-and-network fetchPolicy', () => {
    const { useQuery } = require('@apollo/client')
    renderHook(() => useCurrencies('AY'))
    expect(useQuery).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ fetchPolicy: 'cache-and-network' }))
  })

  it('exposes refetch function', () => {
    const { result } = renderHook(() => useCurrencies('AY'))
    expect(typeof result.current.refetch).toBe('function')
  })
})

describe('useCreateCurrency', () => {
  it('returns a mutation function', () => {
    const { result } = renderHook(() => useCreateCurrency())
    expect(typeof result.current[0]).toBe('function')
  })
})

describe('useUpdateCurrency', () => {
  it('returns a mutation function', () => {
    const { result } = renderHook(() => useUpdateCurrency())
    expect(typeof result.current[0]).toBe('function')
  })
})

describe('useDeleteCurrency', () => {
  it('returns a mutation function', () => {
    const { result } = renderHook(() => useDeleteCurrency())
    expect(typeof result.current[0]).toBe('function')
  })
})
