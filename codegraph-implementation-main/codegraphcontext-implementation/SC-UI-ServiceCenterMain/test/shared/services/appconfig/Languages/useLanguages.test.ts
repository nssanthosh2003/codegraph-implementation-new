import { renderHook } from '@testing-library/react'
import { useLanguages, useCreateLanguages, useUpdateLanguages, useDeleteLanguages } from '@/shared/services/appconfig/Languages/useLanguages'

const mockRefetch = jest.fn()
const mockLanguages = [
  { code: 'en', name: 'English', airlinecode: 'AY' },
  { code: 'fi', name: 'Finnish', airlinecode: 'AY' },
]

jest.mock('@/shared/services/appconfig/client', () => ({ client: {} }))
jest.mock('@apollo/client', () => ({
  useQuery: jest.fn(() => ({ data: { getLanguages: { data: mockLanguages } }, loading: false, error: null, refetch: mockRefetch })),
  useMutation: jest.fn(() => [jest.fn()]),
  gql: jest.fn((s) => ({ kind: 'Document', definitions: [] })),
}))

beforeEach(() => jest.clearAllMocks())

describe('useLanguages', () => {
  it('returns languages data', () => {
    const { result } = renderHook(() => useLanguages('AY'))
    expect(result.current.data.getLanguages.data).toEqual(mockLanguages)
  })

  it('returns loading true when loading', () => {
    const { useQuery } = require('@apollo/client')
    useQuery.mockReturnValueOnce({ data: null, loading: true, error: null, refetch: mockRefetch })
    const { result } = renderHook(() => useLanguages('AY'))
    expect(result.current.loading).toBe(true)
  })

  it('returns error when query fails', () => {
    const { useQuery } = require('@apollo/client')
    const err = new Error('Network error')
    useQuery.mockReturnValueOnce({ data: null, loading: false, error: err, refetch: mockRefetch })
    const { result } = renderHook(() => useLanguages('AY'))
    expect(result.current.error).toBe(err)
  })

  it('passes airlinecode as variable', () => {
    const { useQuery } = require('@apollo/client')
    renderHook(() => useLanguages('AY'))
    expect(useQuery).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ variables: { airlinecode: 'AY' } }))
  })

  it('exposes refetch function', () => {
    const { result } = renderHook(() => useLanguages('AY'))
    expect(typeof result.current.refetch).toBe('function')
  })
})

describe('useCreateLanguages', () => {
  it('returns a mutation function', () => {
    const { result } = renderHook(() => useCreateLanguages({ code: 'en', name: 'English', airlinecode: 'AY' }))
    expect(typeof result.current[0]).toBe('function')
  })
})

describe('useUpdateLanguages', () => {
  it('returns a mutation function', () => {
    const input = { code: 'en', name: 'English', airlinecode: 'AY' }
    const { result } = renderHook(() => useUpdateLanguages(input, input))
    expect(typeof result.current[0]).toBe('function')
  })
})

describe('useDeleteLanguages', () => {
  it('returns a mutation function', () => {
    const { result } = renderHook(() => useDeleteLanguages())
    expect(typeof result.current[0]).toBe('function')
  })
})
