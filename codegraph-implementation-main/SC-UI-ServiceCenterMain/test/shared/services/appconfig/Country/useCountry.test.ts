import { renderHook } from '@testing-library/react'
import { useGetCountries, useCreateCountry, useUpdateCountry, useDeleteCountry } from '@/shared/services/appconfig/Country/useCountry'

const mockRefetch = jest.fn()
const mockCountries = [
  { countrycode: 'FI', countryname: 'Finland' },
  { countrycode: 'GB', countryname: 'United Kingdom' },
]

jest.mock('@/shared/services/appconfig/client', () => ({ client: {} }))
jest.mock('@apollo/client', () => ({
  useQuery: jest.fn(() => ({ data: { getCountries: { data: mockCountries } }, loading: false, error: null, refetch: mockRefetch })),
  useMutation: jest.fn(() => [jest.fn()]),
  gql: jest.fn((s) => ({ kind: 'Document', definitions: [] })),
}))

describe('useGetCountries', () => {
  it('returns countries data', () => {
    const { result } = renderHook(() => useGetCountries('AY'))
    expect(result.current.data.getCountries.data).toEqual(mockCountries)
  })

  it('returns loading true when loading', () => {
    const { useQuery } = require('@apollo/client')
    useQuery.mockReturnValueOnce({ data: null, loading: true, error: null, refetch: mockRefetch })
    const { result } = renderHook(() => useGetCountries('AY'))
    expect(result.current.loading).toBe(true)
  })

  it('returns error when query fails', () => {
    const { useQuery } = require('@apollo/client')
    const err = new Error('Network error')
    useQuery.mockReturnValueOnce({ data: null, loading: false, error: err, refetch: mockRefetch })
    const { result } = renderHook(() => useGetCountries('AY'))
    expect(result.current.error).toBe(err)
  })

  it('passes airlinecode as variable', () => {
    const { useQuery } = require('@apollo/client')
    renderHook(() => useGetCountries('AY'))
    expect(useQuery).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ variables: { airlinecode: 'AY' } }))
  })
})

describe('useCreateCountry', () => {
  it('returns a mutation function', () => {
    const { result } = renderHook(() => useCreateCountry({ countrycode: 'FI', countryname: 'Finland', airlinecode: 'AY' }))
    expect(typeof result.current[0]).toBe('function')
  })
})

describe('useUpdateCountry', () => {
  it('returns a mutation function', () => {
    const input = { countrycode: 'FI', countryname: 'Finland', airlinecode: 'AY' }
    const { result } = renderHook(() => useUpdateCountry(input, input))
    expect(typeof result.current[0]).toBe('function')
  })
})

describe('useDeleteCountry', () => {
  it('returns a mutation function', () => {
    const { result } = renderHook(() => useDeleteCountry())
    expect(typeof result.current[0]).toBe('function')
  })
})
