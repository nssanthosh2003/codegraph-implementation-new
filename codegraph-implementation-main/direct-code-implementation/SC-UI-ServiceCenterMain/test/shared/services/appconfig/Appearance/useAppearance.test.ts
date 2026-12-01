import { renderHook } from '@testing-library/react'
import {
  useAppearance,
  useAllAppearances,
  useCreateAppearance,
  useUpdateAppearance,
  useDeleteAppearance,
  useSetActiveAppearance,
  getActiveAppearance,
} from '@/shared/services/appconfig/Appearance/useAppearance'

const mockRefetch = jest.fn()
const mockAppearance = { id: '1', name: 'Default', airlinecode: 'AY', isactive: true }
const mockClientQuery = jest.fn()

jest.mock('@/shared/services/appconfig/client', () => ({
  client: { query: mockClientQuery },
}))
jest.mock('@apollo/client', () => ({
  useQuery: jest.fn(() => ({ data: { getAppearance: mockAppearance }, loading: false, error: null, refetch: mockRefetch })),
  useMutation: jest.fn(() => [jest.fn()]),
  gql: jest.fn((s) => ({ kind: 'Document', definitions: [] })),
}))

beforeEach(() => jest.clearAllMocks())

// ─── useAppearance ────────────────────────────────────────────────────────────
describe('useAppearance', () => {
  it('returns appearance data', () => {
    const { result } = renderHook(() => useAppearance('AY'))
    expect(result.current.data.getAppearance).toEqual(mockAppearance)
  })

  it('returns loading true when loading', () => {
    const { useQuery } = require('@apollo/client')
    useQuery.mockReturnValueOnce({ data: null, loading: true, error: null, refetch: mockRefetch })
    const { result } = renderHook(() => useAppearance('AY'))
    expect(result.current.loading).toBe(true)
  })

  it('returns error when query fails', () => {
    const { useQuery } = require('@apollo/client')
    const err = new Error('Network error')
    useQuery.mockReturnValueOnce({ data: null, loading: false, error: err, refetch: mockRefetch })
    const { result } = renderHook(() => useAppearance('AY'))
    expect(result.current.error).toBe(err)
  })

  it('passes airlinecode as variable', () => {
    const { useQuery } = require('@apollo/client')
    renderHook(() => useAppearance('AY'))
    expect(useQuery).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ variables: { airlinecode: 'AY' } }))
  })
})

// ─── useAllAppearances ────────────────────────────────────────────────────────
describe('useAllAppearances', () => {
  it('returns all appearances data', () => {
    const { useQuery } = require('@apollo/client')
    useQuery.mockReturnValueOnce({ data: { getAllAppearances: [mockAppearance] }, loading: false, error: null, refetch: mockRefetch })
    const { result } = renderHook(() => useAllAppearances('AY'))
    expect(result.current.data.getAllAppearances).toEqual([mockAppearance])
  })

  it('passes airlinecode as variable', () => {
    const { useQuery } = require('@apollo/client')
    renderHook(() => useAllAppearances('AY'))
    expect(useQuery).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ variables: { airlinecode: 'AY' } }))
  })
})

// ─── getActiveAppearance ──────────────────────────────────────────────────────
describe('getActiveAppearance', () => {
  it('calls client.query with correct variables', async () => {
    mockClientQuery.mockResolvedValueOnce({ data: { getAppearance: mockAppearance } })
    await getActiveAppearance('AY')
    expect(mockClientQuery).toHaveBeenCalledWith(expect.objectContaining({
      variables: { airlinecode: 'AY' },
      fetchPolicy: 'network-only',
    }))
  })

  it('returns query result', async () => {
    mockClientQuery.mockResolvedValueOnce({ data: { getAppearance: mockAppearance } })
    const result = await getActiveAppearance('AY')
    expect(result.data.getAppearance).toEqual(mockAppearance)
  })
})

// ─── Mutation hooks ───────────────────────────────────────────────────────────
describe('useCreateAppearance', () => {
  it('returns a mutation function', () => {
    const { result } = renderHook(() => useCreateAppearance())
    expect(typeof result.current[0]).toBe('function')
  })
})

describe('useUpdateAppearance', () => {
  it('returns a mutation function', () => {
    const { result } = renderHook(() => useUpdateAppearance())
    expect(typeof result.current[0]).toBe('function')
  })
})

describe('useDeleteAppearance', () => {
  it('returns a mutation function', () => {
    const { result } = renderHook(() => useDeleteAppearance())
    expect(typeof result.current[0]).toBe('function')
  })
})

describe('useSetActiveAppearance', () => {
  it('returns a mutation function', () => {
    const { result } = renderHook(() => useSetActiveAppearance())
    expect(typeof result.current[0]).toBe('function')
  })
})
