import { renderHook } from '@testing-library/react'
import { useCabinTypes, useCreateCabinTypes, useUpdateCabinTypes, useDeleteCabinTypes } from '@/shared/services/appconfig/CabinTypes/useCabinTypes'

const mockRefetch = jest.fn()
const mockCabinTypes = [
  { code: 'Y', name: 'Economy' },
  { code: 'C', name: 'Business' },
]

jest.mock('@/shared/services/appconfig/client', () => ({ client: {} }))
jest.mock('@apollo/client', () => ({
  useQuery: jest.fn(() => ({ data: { getCabinTypes: { data: mockCabinTypes } }, loading: false, error: null, refetch: mockRefetch })),
  useMutation: jest.fn(() => [jest.fn()]),
  gql: jest.fn((s) => ({ kind: 'Document', definitions: [] })),
}))

describe('useCabinTypes', () => {
  it('returns cabin types data', () => {
    const { result } = renderHook(() => useCabinTypes('AY'))
    expect(result.current.data.getCabinTypes.data).toEqual(mockCabinTypes)
  })

  it('returns loading true when loading', () => {
    const { useQuery } = require('@apollo/client')
    useQuery.mockReturnValueOnce({ data: null, loading: true, error: null, refetch: mockRefetch })
    const { result } = renderHook(() => useCabinTypes('AY'))
    expect(result.current.loading).toBe(true)
  })

  it('returns error when query fails', () => {
    const { useQuery } = require('@apollo/client')
    const err = new Error('Network error')
    useQuery.mockReturnValueOnce({ data: null, loading: false, error: err, refetch: mockRefetch })
    const { result } = renderHook(() => useCabinTypes('AY'))
    expect(result.current.error).toBe(err)
  })

  it('passes airlinecode as variable', () => {
    const { useQuery } = require('@apollo/client')
    renderHook(() => useCabinTypes('AY'))
    expect(useQuery).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ variables: { airlinecode: 'AY' } }))
  })

  it('uses cache-and-network fetchPolicy', () => {
    const { useQuery } = require('@apollo/client')
    renderHook(() => useCabinTypes('AY'))
    expect(useQuery).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ fetchPolicy: 'cache-and-network' }))
  })
})

describe('useCreateCabinTypes', () => {
  it('returns a mutation function', () => {
    const { result } = renderHook(() => useCreateCabinTypes())
    expect(typeof result.current[0]).toBe('function')
  })
})

describe('useUpdateCabinTypes', () => {
  it('returns a mutation function', () => {
    const { result } = renderHook(() => useUpdateCabinTypes({ code: 'Y', name: 'Economy', airlinecode: 'AY' }, { code: 'Y', name: 'Economy', airlinecode: 'AY' }))
    expect(typeof result.current[0]).toBe('function')
  })
})

describe('useDeleteCabinTypes', () => {
  it('returns a mutation function', () => {
    const { result } = renderHook(() => useDeleteCabinTypes())
    expect(typeof result.current[0]).toBe('function')
  })
})
