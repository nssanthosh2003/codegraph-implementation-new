import { renderHook } from '@testing-library/react'
import { useFareTypes, useCreateFareType, useUpdateFareType, useDeleteFareType } from '@/shared/services/appconfig/FareTypes/useFareTypes'

const mockRefetch = jest.fn()
const mockFareTypes = [
  { cffcode: 'PUB', farename: 'Published', country: { countrycode: 'FI' } },
  { cffcode: 'NET', farename: 'Net', country: { countrycode: 'GB' } },
]

jest.mock('@/shared/services/appconfig/client', () => ({ client: {} }))
jest.mock('@apollo/client', () => ({
  useQuery: jest.fn(() => ({ data: { getFareType: { data: mockFareTypes } }, loading: false, error: null, refetch: mockRefetch })),
  useMutation: jest.fn(() => [jest.fn()]),
  gql: jest.fn((s) => ({ kind: 'Document', definitions: [] })),
}))

describe('useFareTypes', () => {
  it('returns fare types data', () => {
    const { result } = renderHook(() => useFareTypes('AY'))
    expect(result.current.data.getFareType.data).toEqual(mockFareTypes)
  })

  it('returns loading true when loading', () => {
    const { useQuery } = require('@apollo/client')
    useQuery.mockReturnValueOnce({ data: null, loading: true, error: null, refetch: mockRefetch })
    const { result } = renderHook(() => useFareTypes('AY'))
    expect(result.current.loading).toBe(true)
  })

  it('returns error when query fails', () => {
    const { useQuery } = require('@apollo/client')
    const err = new Error('Network error')
    useQuery.mockReturnValueOnce({ data: null, loading: false, error: err, refetch: mockRefetch })
    const { result } = renderHook(() => useFareTypes('AY'))
    expect(result.current.error).toBe(err)
  })

  it('passes airlinecode as variable', () => {
    const { useQuery } = require('@apollo/client')
    renderHook(() => useFareTypes('AY'))
    expect(useQuery).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ variables: { airlinecode: 'AY' } }))
  })
})

describe('useCreateFareType', () => {
  it('returns a mutation function', () => {
    const { result } = renderHook(() => useCreateFareType({ cffcode: 'PUB', farename: 'Published', airlinecode: 'AY' }))
    expect(typeof result.current[0]).toBe('function')
  })
})

describe('useUpdateFareType', () => {
  it('returns a mutation function', () => {
    const input = { cffcode: 'PUB', farename: 'Published', airlinecode: 'AY' }
    const { result } = renderHook(() => useUpdateFareType(input, input))
    expect(typeof result.current[0]).toBe('function')
  })
})

describe('useDeleteFareType', () => {
  it('returns a mutation function', () => {
    const { result } = renderHook(() => useDeleteFareType())
    expect(typeof result.current[0]).toBe('function')
  })
})
