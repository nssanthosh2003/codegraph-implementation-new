/**
 * Unit tests for useSaveRole hook
 * Focus: GraphQL error handling — ensures success: false is returned
 * when the mutation resolves with errors or missing data (not just thrown errors).
 */

import { renderHook, act } from '@testing-library/react'
import { useSaveRole } from '@/modules/admin-console/hooks/RolesAndAccess/useSaveRole'

// Mock the GraphQL mutation hook
const mockAddNewRoleMutation = jest.fn()
jest.mock('src/shared/services/appconfig/FeatureMapping/useFeatureMapping', () => ({
  useAddNewRole: () => [mockAddNewRoleMutation, { loading: false, error: null }],
}))

// Mock collectAllFeatureStates utility
jest.mock('@/modules/admin-console/utils/RolesAndAccess', () => ({
  collectAllFeatureStates: jest.fn(() => []),
}))

const defaultHookProps = {
  selectedRole: null,
  featureChanges: new Map(),
  finalFeatures: [],
  searchQuery: '',
}

describe('useSaveRole', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  // ── Successful save ───────────────────────────────────────────────────────────
  describe('saveNewRole — success', () => {
    it('returns success: true when mutation resolves with data', async () => {
      mockAddNewRoleMutation.mockResolvedValue({
        data: { addNewRole: { role: 'Admin' } },
        errors: undefined,
      })

      const { result } = renderHook(() => useSaveRole(defaultHookProps))

      let response: any
      await act(async () => {
        response = await result.current.saveNewRole({
          roleName: 'Admin',
          roleDescription: 'Admin description',
        })
      })

      expect(response.success).toBe(true)
      expect(response.data).toEqual({ addNewRole: { role: 'Admin' } })
    })

    it('calls mutation with correct input', async () => {
      mockAddNewRoleMutation.mockResolvedValue({
        data: { addNewRole: { role: 'Manager' } },
      })

      const { result } = renderHook(() => useSaveRole(defaultHookProps))

      await act(async () => {
        await result.current.saveNewRole({
          roleName: 'Manager',
          roleDescription: 'Manager description',
          copyFromRole: 'admin',
        })
      })

      expect(mockAddNewRoleMutation).toHaveBeenCalledWith({
        variables: {
          input: expect.objectContaining({
            newRole: 'Manager',
            newRoleDetails: 'Manager description',
            role: '',
          }),
        },
      })
    })
  })

  // ── GraphQL error handling ────────────────────────────────────────────────────
  describe('saveNewRole — GraphQL errors (result.errors)', () => {
    it('returns success: false when mutation resolves with errors array', async () => {
      mockAddNewRoleMutation.mockResolvedValue({
        data: null,
        errors: [{ message: 'Internal Server Error' }],
      })

      const { result } = renderHook(() => useSaveRole(defaultHookProps))

      let response: any
      await act(async () => {
        response = await result.current.saveNewRole({
          roleName: 'Admin',
          roleDescription: 'Admin description',
        })
      })

      expect(response.success).toBe(false)
      expect(response.error).toBeDefined()
    })

    it('returns the first GraphQL error object', async () => {
      const graphqlError = { message: 'Internal Server Error', extensions: { code: '500' } }
      mockAddNewRoleMutation.mockResolvedValue({
        data: null,
        errors: [graphqlError, { message: 'Second error' }],
      })

      const { result } = renderHook(() => useSaveRole(defaultHookProps))

      let response: any
      await act(async () => {
        response = await result.current.saveNewRole({
          roleName: 'Admin',
          roleDescription: 'desc',
        })
      })

      expect(response.success).toBe(false)
      expect(response.error).toEqual(graphqlError)
    })

    it('returns success: false when errors array is empty but data is null', async () => {
      mockAddNewRoleMutation.mockResolvedValue({
        data: null,
        errors: undefined,
      })

      const { result } = renderHook(() => useSaveRole(defaultHookProps))

      let response: any
      await act(async () => {
        response = await result.current.saveNewRole({
          roleName: 'Admin',
          roleDescription: 'desc',
        })
      })

      expect(response.success).toBe(false)
    })

    it('returns success: false when data is undefined', async () => {
      mockAddNewRoleMutation.mockResolvedValue({
        data: undefined,
        errors: undefined,
      })

      const { result } = renderHook(() => useSaveRole(defaultHookProps))

      let response: any
      await act(async () => {
        response = await result.current.saveNewRole({
          roleName: 'Admin',
          roleDescription: 'desc',
        })
      })

      expect(response.success).toBe(false)
    })

    it('does NOT return success: true when errors are present even if data exists', async () => {
      mockAddNewRoleMutation.mockResolvedValue({
        data: { addNewRole: { role: 'Admin' } },
        errors: [{ message: 'Partial error' }],
      })

      const { result } = renderHook(() => useSaveRole(defaultHookProps))

      let response: any
      await act(async () => {
        response = await result.current.saveNewRole({
          roleName: 'Admin',
          roleDescription: 'desc',
        })
      })

      expect(response.success).toBe(false)
    })
  })

  // ── Network / thrown errors ───────────────────────────────────────────────────
  describe('saveNewRole — thrown errors (catch block)', () => {
    it('returns success: false when mutation throws', async () => {
      mockAddNewRoleMutation.mockRejectedValue(new Error('Network error'))

      const { result } = renderHook(() => useSaveRole(defaultHookProps))

      let response: any
      await act(async () => {
        response = await result.current.saveNewRole({
          roleName: 'Admin',
          roleDescription: 'desc',
        })
      })

      expect(response.success).toBe(false)
      expect(response.error).toBeInstanceOf(Error)
    })

    it('returns the thrown error object', async () => {
      const networkError = new Error('Network timeout')
      mockAddNewRoleMutation.mockRejectedValue(networkError)

      const { result } = renderHook(() => useSaveRole(defaultHookProps))

      let response: any
      await act(async () => {
        response = await result.current.saveNewRole({
          roleName: 'Admin',
          roleDescription: 'desc',
        })
      })

      expect(response.error).toBe(networkError)
    })
  })

  // ── Loading / error state ─────────────────────────────────────────────────────
  describe('hook state', () => {
    it('exposes saveLoading state', () => {
      const { result } = renderHook(() => useSaveRole(defaultHookProps))
      expect(typeof result.current.saveLoading).toBe('boolean')
    })

    it('exposes saveError state', () => {
      const { result } = renderHook(() => useSaveRole(defaultHookProps))
      expect(result.current.saveError === null || result.current.saveError === undefined || result.current.saveError instanceof Error).toBe(true)
    })

    it('exposes getChangedFeatures function', () => {
      const { result } = renderHook(() => useSaveRole(defaultHookProps))
      expect(typeof result.current.getChangedFeatures).toBe('function')
    })

    it('getChangedFeatures returns array of changed features', () => {
      const featureChanges = new Map([['feature-1', 'show' as any], ['feature-2', 'hide' as any]])
      const { result } = renderHook(() =>
        useSaveRole({ ...defaultHookProps, featureChanges })
      )
      const changes = result.current.getChangedFeatures()
      expect(changes).toHaveLength(2)
      expect(changes[0]).toHaveProperty('featureId')
      expect(changes[0]).toHaveProperty('action')
    })
  })
})
