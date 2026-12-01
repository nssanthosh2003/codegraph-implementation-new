import { renderHook } from '@testing-library/react'
import { usePassengerTypes, useCreatePassengerType, useUpdatePassengerType, useDeletePassengerTypes } from '@/shared/services/appconfig/PassengerTypes/usePassengerTypes'

const mockRefetch = jest.fn()
const mockPassengerTypes = [
  { code: 'ADT', name: 'Adult' },
  { code: 'CHD', name: 'Child' },
]

jest.mock('@/shared/services/appconfig/client', () => ({ client: {} }))
jest.mock('@apollo/client', () => ({
  useQuery: jest.fn(() => ({ data: { getPassengerTypes: { data: mockPassengerTypes } }, loading: false, error: null, refetch: mockRefetch })),
  useMutation: jest.fn(() => [jest.fn()]),
  gql: jest.fn((s) => ({ kind: 'Document', definitions: [] })),
}))

describe('usePassengerTypes', () => {
  it('returns passenger types data', () => {
    const { result } = renderHook(() => usePassengerTypes('AY'))
    expect(result.current.data.getPassengerTypes.data).toEqual(mockPassengerTypes)
  })

  it('returns loading true when loading', () => {
    const { useQuery } = require('@apollo/client')
    useQuery.mockReturnValueOnce({ data: null, loading: true, error: null, refetch: mockRefetch })
    const { result } = renderHook(() => usePassengerTypes('AY'))
    expect(result.current.loading).toBe(true)
  })

  it('returns error when query fails', () => {
    const { useQuery } = require('@apollo/client')
    const err = new Error('Network error')
    useQuery.mockReturnValueOnce({ data: null, loading: false, error: err, refetch: mockRefetch })
    const { result } = renderHook(() => usePassengerTypes('AY'))
    expect(result.current.error).toBe(err)
  })

  it('passes airlinecode as variable', () => {
    const { useQuery } = require('@apollo/client')
    renderHook(() => usePassengerTypes('AY'))
    expect(useQuery).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ variables: { airlinecode: 'AY' } }))
  })
})

describe('useCreatePassengerType', () => {
  it('returns a mutation function', () => {
    const { result } = renderHook(() => useCreatePassengerType({ code: 'ADT', name: 'Adult', airlinecode: 'AY' }))
    expect(typeof result.current[0]).toBe('function')
  })
})

describe('useUpdatePassengerType', () => {
  it('returns a mutation function', () => {
    const input = { code: 'ADT', name: 'Adult', airlinecode: 'AY' }
    const { result } = renderHook(() => useUpdatePassengerType(input, input))
    expect(typeof result.current[0]).toBe('function')
  })
})

describe('useDeletePassengerTypes', () => {
  it('returns a mutation function', () => {
    const { result } = renderHook(() => useDeletePassengerTypes())
    expect(typeof result.current[0]).toBe('function')
  })
})
