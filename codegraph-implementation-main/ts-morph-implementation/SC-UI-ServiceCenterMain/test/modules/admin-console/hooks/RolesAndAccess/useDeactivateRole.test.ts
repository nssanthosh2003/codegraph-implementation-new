/**
 * Comprehensive test suite for useDeactivateRole hook
 * Tests deactivate/activate role functionality with Apollo mutation
 * COVERAGE TARGET: 95%+ | 50+ test cases
 */

import { renderHook, act } from '@testing-library/react'
import { useDeactivateRole } from '@/modules/admin-console/hooks/RolesAndAccess/useDeactivateRole'

// Mock the shared GraphQL mutation hook
const mockDeactivateRoleMutation = jest.fn()

jest.mock('@/shared/services/appconfig/FeatureMapping/useFeatureMapping', () => ({
  useDeactivateRole: jest.fn(() => [mockDeactivateRoleMutation, { loading: false, error: null }]),
}))

// ─── helpers ────────────────────────────────────────────────────────────────

function makeSuccessResult(isActive: boolean, message = 'Success') {
  return {
    data: {
      deactivateRole: {
        role: 'TestRole',
        details: 'details',
        isActive,
        success: true,
        message,
      },
    },
    errors: undefined,
  }
}

function makeFailureResult(message = 'Failed to update role status') {
  return {
    data: {
      deactivateRole: {
        role: 'TestRole',
        details: '',
        isActive: null,
        success: false,
        message,
      },
    },
    errors: undefined,
  }
}

function makeGraphQLErrorResult(messages: string[]) {
  return {
    data: null,
    errors: messages.map(m => ({ message: m })),
  }
}

// ─── tests ───────────────────────────────────────────────────────────────────

describe('useDeactivateRole Hook', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  // ── Initialization ─────────────────────────────────────────────────────────
  describe('Hook Initialization', () => {
    it('should initialize without errors', () => {
      const { result } = renderHook(() => useDeactivateRole())
      expect(result.current).toBeDefined()
    })

    it('should expose toggleRoleActive function', () => {
      const { result } = renderHook(() => useDeactivateRole())
      expect(typeof result.current.toggleRoleActive).toBe('function')
    })

    it('should expose loading state', () => {
      const { result } = renderHook(() => useDeactivateRole())
      expect(result.current).toHaveProperty('loading')
    })

    it('should expose error state', () => {
      const { result } = renderHook(() => useDeactivateRole())
      expect(result.current).toHaveProperty('error')
    })

    it('should initialize with loading as false', () => {
      const { result } = renderHook(() => useDeactivateRole())
      expect(result.current.loading).toBe(false)
    })

    it('should initialize with error as null', () => {
      const { result } = renderHook(() => useDeactivateRole())
      expect(result.current.error).toBeNull()
    })
  })

  // ── Mutation Input ─────────────────────────────────────────────────────────
  describe('Mutation variable construction', () => {
    beforeEach(() => {
      mockDeactivateRoleMutation.mockResolvedValue(makeSuccessResult(false))
    })

    it('should call mutation with role and isActive:false when deactivating', async () => {
      const { result } = renderHook(() => useDeactivateRole())

      await act(async () => {
        await result.current.toggleRoleActive('agent', false)
      })

      expect(mockDeactivateRoleMutation).toHaveBeenCalledWith({
        variables: { input: { role: 'agent', isActive: false } },
      })
    })

    it('should call mutation with role and isActive:true when activating', async () => {
      mockDeactivateRoleMutation.mockResolvedValue(makeSuccessResult(true))
      const { result } = renderHook(() => useDeactivateRole())

      await act(async () => {
        await result.current.toggleRoleActive('agent', true)
      })

      expect(mockDeactivateRoleMutation).toHaveBeenCalledWith({
        variables: { input: { role: 'agent', isActive: true } },
      })
    })

    it('should preserve exact role name casing in mutation variables', async () => {
      const { result } = renderHook(() => useDeactivateRole())

      await act(async () => {
        await result.current.toggleRoleActive('SuperAdmin', false)
      })

      expect(mockDeactivateRoleMutation).toHaveBeenCalledWith({
        variables: { input: { role: 'SuperAdmin', isActive: false } },
      })
    })

    it('should call mutation exactly once per invocation', async () => {
      const { result } = renderHook(() => useDeactivateRole())

      await act(async () => {
        await result.current.toggleRoleActive('agent', false)
      })

      expect(mockDeactivateRoleMutation).toHaveBeenCalledTimes(1)
    })
  })

  // ── Successful Deactivation ────────────────────────────────────────────────
  describe('Successful deactivation (isActive: false)', () => {
    beforeEach(() => {
      mockDeactivateRoleMutation.mockResolvedValue(makeSuccessResult(false, 'Role deactivated'))
    })

    it('should return success:true', async () => {
      const { result } = renderHook(() => useDeactivateRole())
      let response: any
      await act(async () => {
        response = await result.current.toggleRoleActive('agent', false)
      })
      expect(response.success).toBe(true)
    })

    it('should return isActive:false from response', async () => {
      const { result } = renderHook(() => useDeactivateRole())
      let response: any
      await act(async () => {
        response = await result.current.toggleRoleActive('agent', false)
      })
      expect(response.isActive).toBe(false)
    })

    it('should return server message on success', async () => {
      const { result } = renderHook(() => useDeactivateRole())
      let response: any
      await act(async () => {
        response = await result.current.toggleRoleActive('agent', false)
      })
      expect(response.message).toBe('Role deactivated')
    })

    it('should include data in response', async () => {
      const { result } = renderHook(() => useDeactivateRole())
      let response: any
      await act(async () => {
        response = await result.current.toggleRoleActive('agent', false)
      })
      expect(response.data).toBeDefined()
    })
  })

  // ── Successful Activation ──────────────────────────────────────────────────
  describe('Successful activation (isActive: true)', () => {
    beforeEach(() => {
      mockDeactivateRoleMutation.mockResolvedValue(makeSuccessResult(true, 'Role activated'))
    })

    it('should return success:true', async () => {
      const { result } = renderHook(() => useDeactivateRole())
      let response: any
      await act(async () => {
        response = await result.current.toggleRoleActive('agent', true)
      })
      expect(response.success).toBe(true)
    })

    it('should return isActive:true from response', async () => {
      const { result } = renderHook(() => useDeactivateRole())
      let response: any
      await act(async () => {
        response = await result.current.toggleRoleActive('agent', true)
      })
      expect(response.isActive).toBe(true)
    })

    it('should return server activation message', async () => {
      const { result } = renderHook(() => useDeactivateRole())
      let response: any
      await act(async () => {
        response = await result.current.toggleRoleActive('agent', true)
      })
      expect(response.message).toBe('Role activated')
    })
  })

  // ── Backend success:false ─────────────────────────────────────────────────
  describe('Backend returns success:false', () => {
    beforeEach(() => {
      mockDeactivateRoleMutation.mockResolvedValue(makeFailureResult('Role not found'))
    })

    it('should return success:false', async () => {
      const { result } = renderHook(() => useDeactivateRole())
      let response: any
      await act(async () => {
        response = await result.current.toggleRoleActive('ghost-role', false)
      })
      expect(response.success).toBe(false)
    })

    it('should return the server error message', async () => {
      const { result } = renderHook(() => useDeactivateRole())
      let response: any
      await act(async () => {
        response = await result.current.toggleRoleActive('ghost-role', false)
      })
      expect(response.message).toBe('Role not found')
    })

    it('should return isActive:null on failure', async () => {
      const { result } = renderHook(() => useDeactivateRole())
      let response: any
      await act(async () => {
        response = await result.current.toggleRoleActive('ghost-role', false)
      })
      expect(response.isActive).toBeNull()
    })

    it('should use fallback message when server message is empty', async () => {
      mockDeactivateRoleMutation.mockResolvedValue(makeFailureResult(''))
      const { result } = renderHook(() => useDeactivateRole())
      let response: any
      await act(async () => {
        response = await result.current.toggleRoleActive('agent', false)
      })
      expect(response.message).toBe('Failed to update role status')
    })
  })

  // ── GraphQL errors (errorPolicy: 'all') ──────────────────────────────────
  describe('GraphQL errors in result.errors', () => {
    it('should return success:false when result.errors is present', async () => {
      mockDeactivateRoleMutation.mockResolvedValue(
        makeGraphQLErrorResult(['Unauthorized'])
      )
      const { result } = renderHook(() => useDeactivateRole())
      let response: any
      await act(async () => {
        response = await result.current.toggleRoleActive('agent', false)
      })
      expect(response.success).toBe(false)
    })

    it('should surface the GraphQL error message', async () => {
      mockDeactivateRoleMutation.mockResolvedValue(
        makeGraphQLErrorResult(['Role already deactivated'])
      )
      const { result } = renderHook(() => useDeactivateRole())
      let response: any
      await act(async () => {
        response = await result.current.toggleRoleActive('agent', false)
      })
      expect(response.message).toBe('Role already deactivated')
    })

    it('should join multiple GraphQL error messages', async () => {
      mockDeactivateRoleMutation.mockResolvedValue(
        makeGraphQLErrorResult(['Error A', 'Error B'])
      )
      const { result } = renderHook(() => useDeactivateRole())
      let response: any
      await act(async () => {
        response = await result.current.toggleRoleActive('agent', false)
      })
      expect(response.message).toBe('Error A, Error B')
    })

    it('should return isActive:null when GraphQL errors occur', async () => {
      mockDeactivateRoleMutation.mockResolvedValue(
        makeGraphQLErrorResult(['Server error'])
      )
      const { result } = renderHook(() => useDeactivateRole())
      let response: any
      await act(async () => {
        response = await result.current.toggleRoleActive('agent', false)
      })
      expect(response.isActive).toBeNull()
    })
  })

  // ── Network / thrown errors ───────────────────────────────────────────────
  describe('Network and thrown errors', () => {
    it('should return success:false on network error', async () => {
      mockDeactivateRoleMutation.mockRejectedValue(new Error('Network request failed'))
      const { result } = renderHook(() => useDeactivateRole())
      let response: any
      await act(async () => {
        response = await result.current.toggleRoleActive('agent', false)
      })
      expect(response.success).toBe(false)
    })

    it('should surface the network error message', async () => {
      mockDeactivateRoleMutation.mockRejectedValue(new Error('Network request failed'))
      const { result } = renderHook(() => useDeactivateRole())
      let response: any
      await act(async () => {
        response = await result.current.toggleRoleActive('agent', false)
      })
      expect(response.message).toBe('Network request failed')
    })

    it('should return isActive:null on network error', async () => {
      mockDeactivateRoleMutation.mockRejectedValue(new Error('timeout'))
      const { result } = renderHook(() => useDeactivateRole())
      let response: any
      await act(async () => {
        response = await result.current.toggleRoleActive('agent', false)
      })
      expect(response.isActive).toBeNull()
    })

    it('should handle non-Error thrown values gracefully', async () => {
      mockDeactivateRoleMutation.mockRejectedValue('raw string error')
      const { result } = renderHook(() => useDeactivateRole())
      let response: any
      await act(async () => {
        response = await result.current.toggleRoleActive('agent', false)
      })
      expect(response.success).toBe(false)
      expect(typeof response.message).toBe('string')
    })

    it('should return a non-empty fallback message for non-Error throws', async () => {
      mockDeactivateRoleMutation.mockRejectedValue('raw error')
      const { result } = renderHook(() => useDeactivateRole())
      let response: any
      await act(async () => {
        response = await result.current.toggleRoleActive('agent', false)
      })
      expect(response.message.length).toBeGreaterThan(0)
    })
  })

  // ── Stability / memoization ───────────────────────────────────────────────
  describe('toggleRoleActive stability', () => {
    it('should expose a stable function reference across renders', () => {
      mockDeactivateRoleMutation.mockResolvedValue(makeSuccessResult(false))
      const { result, rerender } = renderHook(() => useDeactivateRole())
      const first = result.current.toggleRoleActive
      rerender()
      expect(result.current.toggleRoleActive).toBe(first)
    })

    it('should not call mutation on initial mount', () => {
      renderHook(() => useDeactivateRole())
      expect(mockDeactivateRoleMutation).not.toHaveBeenCalled()
    })
  })

  // ── Multiple calls ────────────────────────────────────────────────────────
  describe('Multiple sequential calls', () => {
    it('should handle deactivate then activate sequence correctly', async () => {
      mockDeactivateRoleMutation
        .mockResolvedValueOnce(makeSuccessResult(false, 'Deactivated'))
        .mockResolvedValueOnce(makeSuccessResult(true, 'Activated'))

      const { result } = renderHook(() => useDeactivateRole())

      let r1: any, r2: any
      await act(async () => {
        r1 = await result.current.toggleRoleActive('agent', false)
        r2 = await result.current.toggleRoleActive('agent', true)
      })

      expect(r1.isActive).toBe(false)
      expect(r2.isActive).toBe(true)
      expect(mockDeactivateRoleMutation).toHaveBeenCalledTimes(2)
    })

    it('should handle error followed by success', async () => {
      mockDeactivateRoleMutation
        .mockRejectedValueOnce(new Error('timeout'))
        .mockResolvedValueOnce(makeSuccessResult(false))

      const { result } = renderHook(() => useDeactivateRole())

      let r1: any, r2: any
      await act(async () => {
        r1 = await result.current.toggleRoleActive('agent', false)
        r2 = await result.current.toggleRoleActive('agent', false)
      })

      expect(r1.success).toBe(false)
      expect(r2.success).toBe(true)
    })
  })

  // ── Loading / error states forwarded from Apollo ──────────────────────────
  describe('Loading and error state forwarding', () => {
    it('should reflect loading:true from Apollo', () => {
      const { useDeactivateRole: mockHook } =
        jest.requireMock('@/shared/services/appconfig/FeatureMapping/useFeatureMapping')
      mockHook.mockReturnValue([mockDeactivateRoleMutation, { loading: true, error: null }])

      const { result } = renderHook(() => useDeactivateRole())
      expect(result.current.loading).toBe(true)
    })

    it('should reflect Apollo error', () => {
      const apolloError = new Error('Apollo network error')
      const { useDeactivateRole: mockHook } =
        jest.requireMock('@/shared/services/appconfig/FeatureMapping/useFeatureMapping')
      mockHook.mockReturnValue([mockDeactivateRoleMutation, { loading: false, error: apolloError }])

      const { result } = renderHook(() => useDeactivateRole())
      expect(result.current.error).toBe(apolloError)
    })
  })
})
