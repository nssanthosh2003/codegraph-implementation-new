import { renderHook } from '@testing-library/react'
import { useTripTypes, useCreateTripTypes, useUpdateTripTypes, useDeleteTripTypes } from '@/shared/services/appconfig/TripTypes/useTripTypes'

const mockRefetch = jest.fn()
const mockTripTypes = [
  { code: 'OW', name: 'One Way', is_active: true },
  { code: 'RT', name: 'Round Trip', is_active: true },
]

jest.mock('@/shared/services/appconfig/client', () => ({ client: {} }))
jest.mock('@apollo/client', () => ({
  useQuery: jest.fn(() => ({ data: { getTripTypes: { data: mockTripTypes } }, loading: false, error: null, refetch: mockRefetch })),
  useMutation: jest.fn(() => [jest.fn()]),
  gql: jest.fn((s) => ({ kind: 'Document', definitions: [] })),
}))

describe('useTripTypes', () => {
  it('returns trip types data', () => {
    const { result } = renderHook(() => useTripTypes('AY'))
    expect(result.current.data.getTripTypes.data).toEqual(mockTripTypes)
  })

  it('returns loading true when loading', () => {
    const { useQuery } = require('@apollo/client')
    useQuery.mockReturnValueOnce({ data: null, loading: true, error: null, refetch: mockRefetch })
    const { result } = renderHook(() => useTripTypes('AY'))
    expect(result.current.loading).toBe(true)
  })

  it('returns error when query fails', () => {
    const { useQuery } = require('@apollo/client')
    const err = new Error('Network error')
    useQuery.mockReturnValueOnce({ data: null, loading: false, error: err, refetch: mockRefetch })
    const { result } = renderHook(() => useTripTypes('AY'))
    expect(result.current.error).toBe(err)
  })

  it('passes airlinecode as variable', () => {
    const { useQuery } = require('@apollo/client')
    renderHook(() => useTripTypes('AY'))
    expect(useQuery).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ variables: { airlinecode: 'AY' } }))
  })

  it('uses cache-and-network fetchPolicy', () => {
    const { useQuery } = require('@apollo/client')
    renderHook(() => useTripTypes('AY'))
    expect(useQuery).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ fetchPolicy: 'cache-and-network' }))
  })
})

describe('useCreateTripTypes', () => {
  it('returns a mutation function', () => {
    const { result } = renderHook(() => useCreateTripTypes())
    expect(typeof result.current[0]).toBe('function')
  })
})

describe('useUpdateTripTypes', () => {
  it('returns a mutation function', () => {
    const { result } = renderHook(() => useUpdateTripTypes())
    expect(typeof result.current[0]).toBe('function')
  })
})

describe('useDeleteTripTypes', () => {
  it('returns a mutation function', () => {
    const { result } = renderHook(() => useDeleteTripTypes())
    expect(typeof result.current[0]).toBe('function')
  })
})
