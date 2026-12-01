/**
 * Comprehensive test suite for useRolesAndAccess hook (useRolesData.ts)
 * Tests role data fetching, transformation, and search functionality with Apollo Client
 */

import { renderHook, waitFor } from '@testing-library/react'
import { useRolesAndAccess } from '@/modules/admin-console/hooks/RolesAndAccess/useRolesData'

// Mock the GraphQL hook at the module level
const mockUseGetRoleFeatureMapping = jest.fn()

jest.mock('@/modules/admin-console/../../shared/services/appconfig/FeatureMapping/useFeatureMapping', () => ({
  useGetRoleFeatureMapping: mockUseGetRoleFeatureMapping
}), { virtual: true })

describe('useRolesAndAccess', () => {
  const mockApiData = {
    getRoleFeatureMappingV2: {
      featureMapping: [
        { role: 'admin', desc: 'Administrator role', isDefaultRole: false },
        { role: 'manager', desc: 'Manager role', isDefaultRole: false },
        { role: 'agent', desc: 'Agent role', isDefaultRole: true }
      ]
    }
  }

  const mockRefetch = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
    // Default mock implementation
    mockUseGetRoleFeatureMapping.mockReturnValue({
      data: null,
      loading: false,
      error: null,
      refetch: mockRefetch
    })
  })

  describe('initialization', () => {
    it('should initialize with empty search', () => {
      const { result } = renderHook(() => useRolesAndAccess())

      expect(result.current.search).toBe('')
    })

    it('should initialize with empty roles when no data', () => {
      const { result } = renderHook(() => useRolesAndAccess())

      expect(result.current.roles).toEqual([])
    })

    it('should call useGetRoleFeatureMapping with correct parameters', () => {
      renderHook(() => useRolesAndAccess())

      expect(mockUseGetRoleFeatureMapping).toHaveBeenCalledWith({
        isAdminPanelRequest: true,
        withDefaultRulesApplied: false
      })
    })

    it('should accept airlinecode parameter', () => {
      renderHook(() => useRolesAndAccess('AA'))

      expect(mockUseGetRoleFeatureMapping).toHaveBeenCalledWith({
        isAdminPanelRequest: true,
        withDefaultRulesApplied: false
      })
    })
  })

  describe('data transformation', () => {
    it('should transform API data to Role format', () => {
      ;(mockUseGetRoleFeatureMapping as jest.Mock).mockReturnValue({
        data: mockApiData,
        loading: false,
        error: null,
        refetch: mockRefetch
      })

      const { result } = renderHook(() => useRolesAndAccess())

      expect(result.current.roles).toHaveLength(3)
      expect(result.current.roles[0]).toHaveProperty('id')
      expect(result.current.roles[0]).toHaveProperty('title')
    })

    it('should handle missing featureMapping', () => {
      ;(mockUseGetRoleFeatureMapping as jest.Mock).mockReturnValue({
        data: { getRoleFeatureMappingV2: null },
        loading: false,
        error: null,
        refetch: mockRefetch
      })

      const { result } = renderHook(() => useRolesAndAccess())

      expect(result.current.roles).toEqual([])
    })

    it('should handle missing getRoleFeatureMappingV2', () => {
      ;(mockUseGetRoleFeatureMapping as jest.Mock).mockReturnValue({
        data: {},
        loading: false,
        error: null,
        refetch: mockRefetch
      })

      const { result } = renderHook(() => useRolesAndAccess())

      expect(result.current.roles).toEqual([])
    })

    it('should handle undefined data', () => {
      ;(mockUseGetRoleFeatureMapping as jest.Mock).mockReturnValue({
        data: undefined,
        loading: false,
        error: null,
        refetch: mockRefetch
      })

      const { result } = renderHook(() => useRolesAndAccess())

      expect(result.current.roles).toEqual([])
    })
  })

  describe('search functionality', () => {
    beforeEach(() => {
      ;(mockUseGetRoleFeatureMapping as jest.Mock).mockReturnValue({
        data: mockApiData,
        loading: false,
        error: null,
        refetch: mockRefetch
      })
    })

    it('should filter roles by title', () => {
      const { result } = renderHook(() => useRolesAndAccess())

      result.current.setSearch('admin')

      expect(result.current.roles).toHaveLength(1)
      expect(result.current.roles[0].title).toBe('admin')
    })

    it('should be case-insensitive', () => {
      const { result } = renderHook(() => useRolesAndAccess())

      result.current.setSearch('ADMIN')

      expect(result.current.roles).toHaveLength(1)
    })

    it('should return all roles when search is empty', () => {
      const { result } = renderHook(() => useRolesAndAccess())

      result.current.setSearch('')

      expect(result.current.roles).toHaveLength(3)
    })

    it('should return empty array when no matches', () => {
      const { result } = renderHook(() => useRolesAndAccess())

      result.current.setSearch('NONEXISTENT')

      expect(result.current.roles).toHaveLength(0)
    })

    it('should handle partial matches', () => {
      const { result } = renderHook(() => useRolesAndAccess())

      result.current.setSearch('age')

      expect(result.current.roles.length).toBeGreaterThan(0)
    })

    it('should update search state', () => {
      const { result } = renderHook(() => useRolesAndAccess())

      result.current.setSearch('test')

      expect(result.current.search).toBe('test')
    })
  })

  describe('loading state', () => {
    it('should expose loading state', () => {
      ;(mockUseGetRoleFeatureMapping as jest.Mock).mockReturnValue({
        data: null,
        loading: true,
        error: null,
        refetch: mockRefetch
      })

      const { result } = renderHook(() => useRolesAndAccess())

      expect(result.current.loading).toBe(true)
    })

    it('should update loading state', () => {
      ;(mockUseGetRoleFeatureMapping as jest.Mock).mockReturnValue({
        data: mockApiData,
        loading: false,
        error: null,
        refetch: mockRefetch
      })

      const { result } = renderHook(() => useRolesAndAccess())

      expect(result.current.loading).toBe(false)
    })
  })

  describe('error handling', () => {
    it('should expose error state', () => {
      const mockError = new Error('Network error')
      ;(mockUseGetRoleFeatureMapping as jest.Mock).mockReturnValue({
        data: null,
        loading: false,
        error: mockError,
        refetch: mockRefetch
      })

      const { result } = renderHook(() => useRolesAndAccess())

      expect(result.current.error).toBe(mockError)
    })

    it('should handle GraphQL errors', () => {
      const mockError = { message: 'GraphQL error', graphQLErrors: [] }
      ;(mockUseGetRoleFeatureMapping as jest.Mock).mockReturnValue({
        data: null,
        loading: false,
        error: mockError,
        refetch: mockRefetch
      })

      const { result } = renderHook(() => useRolesAndAccess())

      expect(result.current.error).toEqual(mockError)
    })
  })

  describe('refetch functionality', () => {
    it('should expose refetch function', () => {
      ;(mockUseGetRoleFeatureMapping as jest.Mock).mockReturnValue({
        data: mockApiData,
        loading: false,
        error: null,
        refetch: mockRefetch
      })

      const { result } = renderHook(() => useRolesAndAccess())

      expect(result.current.refetch).toBe(mockRefetch)
    })

    it('should allow manual refetch', () => {
      ;(mockUseGetRoleFeatureMapping as jest.Mock).mockReturnValue({
        data: mockApiData,
        loading: false,
        error: null,
        refetch: mockRefetch
      })

      const { result } = renderHook(() => useRolesAndAccess())

      result.current.refetch()

      expect(mockRefetch).toHaveBeenCalledTimes(1)
    })
  })

  describe('memoization', () => {
    it('should memoize apiRoles when data unchanged', () => {
      ;(mockUseGetRoleFeatureMapping as jest.Mock).mockReturnValue({
        data: mockApiData,
        loading: false,
        error: null,
        refetch: mockRefetch
      })

      const { result, rerender } = renderHook(() => useRolesAndAccess())

      const firstRoles = result.current.roles
      rerender()

      // Same reference means memoization is working
      expect(result.current.roles).toBe(firstRoles)
    })

    it('should recalculate when search changes', () => {
      ;(mockUseGetRoleFeatureMapping as jest.Mock).mockReturnValue({
        data: mockApiData,
        loading: false,
        error: null,
        refetch: mockRefetch
      })

      const { result } = renderHook(() => useRolesAndAccess())

      const allRoles = result.current.roles
      result.current.setSearch('admin')

      expect(result.current.roles).not.toBe(allRoles)
      expect(result.current.roles).toHaveLength(1)
    })
  })

  describe('edge cases', () => {
    it('should handle empty featureMapping array', () => {
      ;(mockUseGetRoleFeatureMapping as jest.Mock).mockReturnValue({
        data: { getRoleFeatureMappingV2: { featureMapping: [] } },
        loading: false,
        error: null,
        refetch: mockRefetch
      })

      const { result } = renderHook(() => useRolesAndAccess())

      expect(result.current.roles).toEqual([])
    })

    it('should handle search with special characters', () => {
      ;(mockUseGetRoleFeatureMapping as jest.Mock).mockReturnValue({
        data: mockApiData,
        loading: false,
        error: null,
        refetch: mockRefetch
      })

      const { result } = renderHook(() => useRolesAndAccess())

      result.current.setSearch('@#$')

      expect(result.current.roles).toHaveLength(0)
    })

    it('should handle null data gracefully', () => {
      ;(mockUseGetRoleFeatureMapping as jest.Mock).mockReturnValue({
        data: null,
        loading: false,
        error: null,
        refetch: mockRefetch
      })

      const { result } = renderHook(() => useRolesAndAccess())

      expect(result.current.roles).toEqual([])
      expect(() => result.current.setSearch('test')).not.toThrow()
    })

    it('should handle roles with missing properties', () => {
      ;(mockUseGetRoleFeatureMapping as jest.Mock).mockReturnValue({
        data: {
          getRoleFeatureMappingV2: {
            featureMapping: [
              { role: 'incomplete' }
            ]
          }
        },
        loading: false,
        error: null,
        refetch: mockRefetch
      })

      const { result } = renderHook(() => useRolesAndAccess())

      expect(result.current.roles).toHaveLength(1)
      expect(result.current.roles[0].id).toBe('incomplete')
    })
  })
})

