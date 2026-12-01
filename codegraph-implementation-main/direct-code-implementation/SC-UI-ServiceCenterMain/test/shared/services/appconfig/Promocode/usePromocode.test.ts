import { renderHook } from '@testing-library/react'
import { usePromocodes, useCreatePromocode, useUpdatePromocode, useDeletePromocode } from '@/shared/services/appconfig/Promocode/usePromocode'

const mockRefetch = jest.fn()
const mockPromocodes = [
  { code: 'PROMO1', name: 'Promo One', isactive: true },
  { code: 'PROMO2', name: 'Promo Two', isactive: false },
]

jest.mock('@/shared/services/appconfig/client', () => ({ client: {} }))
jest.mock('@apollo/client', () => ({
  useQuery: jest.fn(() => ({ data: { getPromocodes: { data: mockPromocodes } }, loading: false, error: null, refetch: mockRefetch })),
  useMutation: jest.fn(() => [jest.fn()]),
  gql: jest.fn((s) => ({ kind: 'Document', definitions: [] })),
}))

describe('usePromocodes', () => {
  it('returns promocodes data', () => {
    const { result } = renderHook(() => usePromocodes('AY'))
    expect(result.current.data.getPromocodes.data).toEqual(mockPromocodes)
  })

  it('returns loading true when loading', () => {
    const { useQuery } = require('@apollo/client')
    useQuery.mockReturnValueOnce({ data: null, loading: true, error: null, refetch: mockRefetch })
    const { result } = renderHook(() => usePromocodes('AY'))
    expect(result.current.loading).toBe(true)
  })

  it('returns error when query fails', () => {
    const { useQuery } = require('@apollo/client')
    const err = new Error('Network error')
    useQuery.mockReturnValueOnce({ data: null, loading: false, error: err, refetch: mockRefetch })
    const { result } = renderHook(() => usePromocodes('AY'))
    expect(result.current.error).toBe(err)
  })

  it('passes airlinecode as variable', () => {
    const { useQuery } = require('@apollo/client')
    renderHook(() => usePromocodes('AY'))
    expect(useQuery).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ variables: { airlinecode: 'AY' } }))
  })

  it('skips query when airlinecode is empty', () => {
    const { useQuery } = require('@apollo/client')
    renderHook(() => usePromocodes(''))
    expect(useQuery).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ skip: true }))
  })

  it('does not skip query when airlinecode is provided', () => {
    const { useQuery } = require('@apollo/client')
    renderHook(() => usePromocodes('AY'))
    expect(useQuery).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ skip: false }))
  })
})

describe('useCreatePromocode', () => {
  it('returns a mutation function', () => {
    const { result } = renderHook(() => useCreatePromocode())
    expect(typeof result.current[0]).toBe('function')
  })
})

describe('useUpdatePromocode', () => {
  it('returns a mutation function', () => {
    const { result } = renderHook(() => useUpdatePromocode())
    expect(typeof result.current[0]).toBe('function')
  })
})

describe('useDeletePromocode', () => {
  it('returns a mutation function', () => {
    const { result } = renderHook(() => useDeletePromocode())
    expect(typeof result.current[0]).toBe('function')
  })
})
