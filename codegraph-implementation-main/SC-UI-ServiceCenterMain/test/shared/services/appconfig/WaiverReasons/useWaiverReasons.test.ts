import { renderHook } from '@testing-library/react'
import { useWaiverReasons, useCreateWaiverReasons, useUpdateWaiverReasons, useDeleteWaiverReasons } from '@/shared/services/appconfig/WaiverReasons/useWaiverReasons'

const mockRefetch = jest.fn()
const mockWaiverReasons = [
  { code: 'WR1', name: 'Medical', airlinecode: 'AY' },
  { code: 'WR2', name: 'Weather', airlinecode: 'AY' },
]

jest.mock('@/shared/services/appconfig/client', () => ({ client: {} }))
jest.mock('@apollo/client', () => ({
  useQuery: jest.fn(() => ({ data: { getWaiverReasons: { data: mockWaiverReasons } }, loading: false, error: null, refetch: mockRefetch })),
  useMutation: jest.fn(() => [jest.fn()]),
  gql: jest.fn((s) => ({ kind: 'Document', definitions: [] })),
}))

beforeEach(() => jest.clearAllMocks())

describe('useWaiverReasons', () => {
  it('returns waiver reasons data', () => {
    const { result } = renderHook(() => useWaiverReasons('AY'))
    expect(result.current.data.getWaiverReasons.data).toEqual(mockWaiverReasons)
  })

  it('returns loading true when loading', () => {
    const { useQuery } = require('@apollo/client')
    useQuery.mockReturnValueOnce({ data: null, loading: true, error: null, refetch: mockRefetch })
    const { result } = renderHook(() => useWaiverReasons('AY'))
    expect(result.current.loading).toBe(true)
  })

  it('returns error when query fails', () => {
    const { useQuery } = require('@apollo/client')
    const err = new Error('Network error')
    useQuery.mockReturnValueOnce({ data: null, loading: false, error: err, refetch: mockRefetch })
    const { result } = renderHook(() => useWaiverReasons('AY'))
    expect(result.current.error).toBe(err)
  })

  it('passes airlinecode as variable', () => {
    const { useQuery } = require('@apollo/client')
    renderHook(() => useWaiverReasons('AY'))
    expect(useQuery).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ variables: { airlinecode: 'AY' } }))
  })

  it('uses cache-and-network fetchPolicy', () => {
    const { useQuery } = require('@apollo/client')
    renderHook(() => useWaiverReasons('AY'))
    expect(useQuery).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ fetchPolicy: 'cache-and-network' }))
  })

  it('exposes refetch function', () => {
    const { result } = renderHook(() => useWaiverReasons('AY'))
    expect(typeof result.current.refetch).toBe('function')
  })
})

describe('useCreateWaiverReasons', () => {
  it('returns a mutation function', () => {
    const { result } = renderHook(() => useCreateWaiverReasons())
    expect(typeof result.current[0]).toBe('function')
  })
})

describe('useUpdateWaiverReasons', () => {
  it('returns a mutation function', () => {
    const { result } = renderHook(() => useUpdateWaiverReasons())
    expect(typeof result.current[0]).toBe('function')
  })
})

describe('useDeleteWaiverReasons', () => {
  it('returns a mutation function', () => {
    const { result } = renderHook(() => useDeleteWaiverReasons())
    expect(typeof result.current[0]).toBe('function')
  })
})
