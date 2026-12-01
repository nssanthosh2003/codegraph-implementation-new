import { renderHook } from '@testing-library/react'
import { useFareFamilies, useCreateFareFamily, useUpdateFareFamily, useDeleteFareFamily } from '@/shared/services/appconfig/FareFamily/useFareFamily'

const mockRefetch = jest.fn()
const mockFareFamilies = [
  { code: 'ECO', name: 'Economy', cabintypes: { code: 'Y', name: 'Economy' } },
  { code: 'BUS', name: 'Business', cabintypes: { code: 'C', name: 'Business' } },
]

jest.mock('@/shared/services/appconfig/client', () => ({ client: {} }))
jest.mock('@apollo/client', () => ({
  useQuery: jest.fn(() => ({ data: { getFareFamilies: { data: mockFareFamilies } }, loading: false, error: null, refetch: mockRefetch })),
  useMutation: jest.fn(() => [jest.fn()]),
  gql: jest.fn((s) => ({ kind: 'Document', definitions: [] })),
}))

describe('useFareFamilies', () => {
  it('returns fare families data', () => {
    const { result } = renderHook(() => useFareFamilies('AY'))
    expect(result.current.data.getFareFamilies.data).toEqual(mockFareFamilies)
  })

  it('returns loading true when loading', () => {
    const { useQuery } = require('@apollo/client')
    useQuery.mockReturnValueOnce({ data: null, loading: true, error: null, refetch: mockRefetch })
    const { result } = renderHook(() => useFareFamilies('AY'))
    expect(result.current.loading).toBe(true)
  })

  it('returns error when query fails', () => {
    const { useQuery } = require('@apollo/client')
    const err = new Error('Network error')
    useQuery.mockReturnValueOnce({ data: null, loading: false, error: err, refetch: mockRefetch })
    const { result } = renderHook(() => useFareFamilies('AY'))
    expect(result.current.error).toBe(err)
  })

  it('passes airlinecode as variable', () => {
    const { useQuery } = require('@apollo/client')
    renderHook(() => useFareFamilies('AY'))
    expect(useQuery).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ variables: { airlinecode: 'AY' } }))
  })

  it('uses cache-and-network fetchPolicy', () => {
    const { useQuery } = require('@apollo/client')
    renderHook(() => useFareFamilies('AY'))
    expect(useQuery).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ fetchPolicy: 'cache-and-network' }))
  })
})

describe('useCreateFareFamily', () => {
  it('returns a mutation function', () => {
    const { result } = renderHook(() => useCreateFareFamily())
    expect(typeof result.current[0]).toBe('function')
  })
})

describe('useUpdateFareFamily', () => {
  it('returns a mutation function', () => {
    const { result } = renderHook(() => useUpdateFareFamily())
    expect(typeof result.current[0]).toBe('function')
  })
})

describe('useDeleteFareFamily', () => {
  it('returns a mutation function', () => {
    const { result } = renderHook(() => useDeleteFareFamily())
    expect(typeof result.current[0]).toBe('function')
  })
})
