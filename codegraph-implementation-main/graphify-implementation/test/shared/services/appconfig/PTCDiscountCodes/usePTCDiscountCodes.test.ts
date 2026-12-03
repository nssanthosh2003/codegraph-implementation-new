import { renderHook } from '@testing-library/react'
import { useGetPTCDiscountCodes, useCreatePTCDiscountCode, useUpdatePTCDiscountCode, useDeletePTCDiscountCode } from '@/shared/services/appconfig/PTCDiscountCodes/usePTCDiscountCodes'

const mockRefetch = jest.fn()
const mockDiscountCodes = [
  { discountcode: 'DISC1', name: 'Discount One', isactive: true },
  { discountcode: 'DISC2', name: 'Discount Two', isactive: false },
]

jest.mock('@/shared/services/appconfig/client', () => ({ client: {} }))
jest.mock('@apollo/client', () => ({
  useQuery: jest.fn(() => ({ data: { getPTCDiscountCodes: { data: mockDiscountCodes } }, loading: false, error: null, refetch: mockRefetch })),
  useMutation: jest.fn(() => [jest.fn()]),
  gql: jest.fn((s) => ({ kind: 'Document', definitions: [] })),
}))

describe('useGetPTCDiscountCodes', () => {
  it('returns discount codes data', () => {
    const { result } = renderHook(() => useGetPTCDiscountCodes('AY'))
    expect(result.current.data.getPTCDiscountCodes.data).toEqual(mockDiscountCodes)
  })

  it('returns loading true when loading', () => {
    const { useQuery } = require('@apollo/client')
    useQuery.mockReturnValueOnce({ data: null, loading: true, error: null, refetch: mockRefetch })
    const { result } = renderHook(() => useGetPTCDiscountCodes('AY'))
    expect(result.current.loading).toBe(true)
  })

  it('returns error when query fails', () => {
    const { useQuery } = require('@apollo/client')
    const err = new Error('Network error')
    useQuery.mockReturnValueOnce({ data: null, loading: false, error: err, refetch: mockRefetch })
    const { result } = renderHook(() => useGetPTCDiscountCodes('AY'))
    expect(result.current.error).toBe(err)
  })

  it('passes airlinecode as variable', () => {
    const { useQuery } = require('@apollo/client')
    renderHook(() => useGetPTCDiscountCodes('AY'))
    expect(useQuery).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ variables: { airlinecode: 'AY' } }))
  })
})

describe('useCreatePTCDiscountCode', () => {
  it('returns a mutation function', () => {
    const { result } = renderHook(() => useCreatePTCDiscountCode())
    expect(typeof result.current[0]).toBe('function')
  })
})

describe('useUpdatePTCDiscountCode', () => {
  it('returns a mutation function', () => {
    const { result } = renderHook(() => useUpdatePTCDiscountCode())
    expect(typeof result.current[0]).toBe('function')
  })
})

describe('useDeletePTCDiscountCode', () => {
  it('returns a mutation function', () => {
    const { result } = renderHook(() => useDeletePTCDiscountCode())
    expect(typeof result.current[0]).toBe('function')
  })
})
