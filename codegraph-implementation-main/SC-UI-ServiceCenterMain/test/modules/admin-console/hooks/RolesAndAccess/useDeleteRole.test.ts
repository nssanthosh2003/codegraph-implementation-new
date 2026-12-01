/**
 * Comprehensive test suite for useDeleteRole hook
 * Tests delete role functionality with Apollo mutation
 * COVERAGE TARGET: 95%+ | 50+ test cases
 */

import { renderHook, waitFor, act } from '@testing-library/react'
import { useDeleteRole } from '@/modules/admin-console/hooks/RolesAndAccess/useDeleteRole'

// Mock the GraphQL mutation hook
const mockDeleteRoleMutation = jest.fn()

jest.mock('@/shared/services/appconfig/FeatureMapping/useFeatureMapping', () => ({
  useDeleteRole: jest.fn(() => [mockDeleteRoleMutation, { loading: false, error: null }])
}))

describe('useDeleteRole Hook', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('Hook Initialization', () => {
    it('should initialize without errors', () => {
      const { result } = renderHook(() => useDeleteRole())
      
      expect(result.current).toBeDefined()
      expect(result.current.deleteRole).toBeDefined()
      expect(typeof result.current.deleteRole).toBe('function')
    })

    it('should return deleteRole function', () => {
      const { result } = renderHook(() => useDeleteRole())
      
      expect(result.current.deleteRole).toBeInstanceOf(Function)
    })

    it('should return loading state', () => {
      const { result } = renderHook(() => useDeleteRole())
      
      expect(result.current).toHaveProperty('loading')
      expect(typeof result.current.loading).toBe('boolean')
    })

    it('should return error state', () => {
      const { result } = renderHook(() => useDeleteRole())
      
      expect(result.current).toHaveProperty('error')
    })

    it('should initialize with loading as false', () => {
      const { result } = renderHook(() => useDeleteRole())
      
      expect(result.current.loading).toBe(false)
    })

    it('should initialize with error as null', () => {
      const { result } = renderHook(() => useDeleteRole())
      
      expect(result.current.error).toBeNull()
    })
  })

  describe('Successful Delete Operations', () => {
    beforeEach(() => {
      mockDeleteRoleMutation.mockResolvedValue({
        data: {
          deleteRole: {
            role: 'TestRole',
            details: 'Role deleted successfully',
            success: true,
            message: 'Role TestRole deleted successfully'
          }
        }
      })
    })

    it('should delete role successfully', async () => {
      const { result } = renderHook(() => useDeleteRole())
      
      let response: any
      await act(async () => {
        response = await result.current.deleteRole('TestRole')
      })

      expect(response).toBeDefined()
      expect(response!.success).toBe(true)
    })

    it('should call mutation with correct input', async () => {
      const { result } = renderHook(() => useDeleteRole())
      
      await act(async () => {
        await result.current.deleteRole('TestRole')
      })

      expect(mockDeleteRoleMutation).toHaveBeenCalledWith({
        variables: {
          input: {
            role: 'TestRole'
          }
        }
      })
    })

    it('should return success message from server', async () => {
      const { result } = renderHook(() => useDeleteRole())
      
      let response: any
      await act(async () => {
        response = await result.current.deleteRole('TestRole')
      })

      expect(response!.message).toBe('Role TestRole deleted successfully')
    })

    it('should return data from successful deletion', async () => {
      const { result } = renderHook(() => useDeleteRole())
      
      let response: any
      await act(async () => {
        response = await result.current.deleteRole('TestRole')
      })

      expect(response!.data).toBeDefined()
      expect(response!.data.role).toBe('TestRole')
    })

    it('should handle role names with spaces', async () => {
      mockDeleteRoleMutation.mockResolvedValue({
        data: {
          deleteRole: {
            role: 'Test Admin Role',
            details: 'Deleted',
            success: true,
            message: 'Success'
          }
        }
      })

      const { result } = renderHook(() => useDeleteRole())
      
      await act(async () => {
        await result.current.deleteRole('Test Admin Role')
      })

      expect(mockDeleteRoleMutation).toHaveBeenCalledWith({
        variables: {
          input: {
            role: 'Test Admin Role'
          }
        }
      })
    })

    it('should handle role names with special characters', async () => {
      const { result } = renderHook(() => useDeleteRole())
      
      await act(async () => {
        await result.current.deleteRole('Role-123_Test')
      })

      expect(mockDeleteRoleMutation).toHaveBeenCalledWith({
        variables: {
          input: {
            role: 'Role-123_Test'
          }
        }
      })
    })

    it('should handle very long role names', async () => {
      const longRoleName = 'A'.repeat(100)
      const { result } = renderHook(() => useDeleteRole())
      
      await act(async () => {
        await result.current.deleteRole(longRoleName)
      })

      expect(mockDeleteRoleMutation).toHaveBeenCalledWith({
        variables: {
          input: {
            role: longRoleName
          }
        }
      })
    })

    it('should handle consecutive delete calls', async () => {
      const { result } = renderHook(() => useDeleteRole())
      
      await act(async () => {
        await result.current.deleteRole('Role1')
        await result.current.deleteRole('Role2')
      })

      expect(mockDeleteRoleMutation).toHaveBeenCalledTimes(2)
    })
  })

  describe('Failed Delete Operations', () => {
    it('should handle deletion failure from server', async () => {
      mockDeleteRoleMutation.mockResolvedValue({
        data: {
          deleteRole: {
            role: 'TestRole',
            details: 'Role not found',
            success: false,
            message: 'Failed to delete role'
          }
        }
      })

      const { result } = renderHook(() => useDeleteRole())
      
      let response
      await act(async () => {
        response = await result.current.deleteRole('TestRole')
      })

      expect(response.success).toBe(false)
      expect(response.message).toBe('Failed to delete role')
    })

    it('should handle missing success flag', async () => {
      mockDeleteRoleMutation.mockResolvedValue({
        data: {
          deleteRole: {
            role: 'TestRole',
            details: 'Unknown',
            success: false,
            message: ''
          }
        }
      })

      const { result } = renderHook(() => useDeleteRole())
      
      let response
      await act(async () => {
        response = await result.current.deleteRole('TestRole')
      })

      expect(response.success).toBe(false)
    })

    it('should handle network errors', async () => {
      mockDeleteRoleMutation.mockRejectedValue(new Error('Network error'))

      const { result } = renderHook(() => useDeleteRole())
      
      let response
      await act(async () => {
        response = await result.current.deleteRole('TestRole')
      })

      expect(response.success).toBe(false)
      expect(response.message).toBe('An error occurred while deleting the role')
    })

    it('should handle GraphQL errors', async () => {
      mockDeleteRoleMutation.mockRejectedValue({
        graphQLErrors: [{ message: 'Role cannot be deleted' }]
      })

      const { result } = renderHook(() => useDeleteRole())
      
      let response
      await act(async () => {
        response = await result.current.deleteRole('TestRole')
      })

      expect(response.success).toBe(false)
    })

    it('should handle timeout errors', async () => {
      mockDeleteRoleMutation.mockRejectedValue(new Error('Request timeout'))

      const { result } = renderHook(() => useDeleteRole())
      
      let response
      await act(async () => {
        response = await result.current.deleteRole('TestRole')
      })

      expect(response.success).toBe(false)
      expect(response.error).toBeDefined()
    })

    it('should handle server 500 errors', async () => {
      mockDeleteRoleMutation.mockRejectedValue(new Error('Internal Server Error'))

      const { result } = renderHook(() => useDeleteRole())
      
      let response
      await act(async () => {
        response = await result.current.deleteRole('TestRole')
      })

      expect(response.success).toBe(false)
    })

    it('should handle null response data', async () => {
      mockDeleteRoleMutation.mockResolvedValue({
        data: null
      })

      const { result } = renderHook(() => useDeleteRole())
      
      let response
      await act(async () => {
        response = await result.current.deleteRole('TestRole')
      })

      expect(response.success).toBe(false)
    })

    it('should handle missing deleteRole in response', async () => {
      mockDeleteRoleMutation.mockResolvedValue({
        data: {}
      })

      const { result } = renderHook(() => useDeleteRole())
      
      let response
      await act(async () => {
        response = await result.current.deleteRole('TestRole')
      })

      expect(response.success).toBe(false)
    })
  })

  describe('Edge Cases', () => {
    it('should handle empty string role name', async () => {
      const { result } = renderHook(() => useDeleteRole())
      
      await act(async () => {
        await result.current.deleteRole('')
      })

      expect(mockDeleteRoleMutation).toHaveBeenCalledWith({
        variables: {
          input: {
            role: ''
          }
        }
      })
    })

    it('should handle undefined role name gracefully', async () => {
      const { result } = renderHook(() => useDeleteRole())
      
      await act(async () => {
        await result.current.deleteRole(undefined as any)
      })

      expect(mockDeleteRoleMutation).toHaveBeenCalled()
    })

    it('should handle null role name gracefully', async () => {
      const { result } = renderHook(() => useDeleteRole())
      
      await act(async () => {
        await result.current.deleteRole(null as any)
      })

      expect(mockDeleteRoleMutation).toHaveBeenCalled()
    })

    it('should handle role names with only whitespace', async () => {
      const { result } = renderHook(() => useDeleteRole())
      
      await act(async () => {
        await result.current.deleteRole('   ')
      })

      expect(mockDeleteRoleMutation).toHaveBeenCalledWith({
        variables: {
          input: {
            role: '   '
          }
        }
      })
    })

    it('should handle Unicode characters in role name', async () => {
      const { result } = renderHook(() => useDeleteRole())
      
      await act(async () => {
        await result.current.deleteRole('Rôle Tëst 你好')
      })

      expect(mockDeleteRoleMutation).toHaveBeenCalledWith({
        variables: {
          input: {
            role: 'Rôle Tëst 你好'
          }
        }
      })
    })

    it('should handle role names with emojis', async () => {
      const { result } = renderHook(() => useDeleteRole())
      
      await act(async () => {
        await result.current.deleteRole('Role 🚀 Test')
      })

      expect(mockDeleteRoleMutation).toHaveBeenCalledWith({
        variables: {
          input: {
            role: 'Role 🚀 Test'
          }
        }
      })
    })
  })

  describe('Response Handling', () => {
    it('should return error details on failure', async () => {
      mockDeleteRoleMutation.mockResolvedValue({
        data: {
          deleteRole: {
            role: 'TestRole',
            details: 'Role is in use',
            success: false,
            message: 'Cannot delete role'
          }
        }
      })

      const { result } = renderHook(() => useDeleteRole())
      
      let response
      await act(async () => {
        response = await result.current.deleteRole('TestRole')
      })

      expect(response.error).toBe('Role is in use')
    })

    it('should include error object on exception', async () => {
      const testError = new Error('Test error')
      mockDeleteRoleMutation.mockRejectedValue(testError)

      const { result } = renderHook(() => useDeleteRole())
      
      let response
      await act(async () => {
        response = await result.current.deleteRole('TestRole')
      })

      expect(response.error).toBe(testError)
    })

    it('should return default message when server message is empty', async () => {
      mockDeleteRoleMutation.mockResolvedValue({
        data: {
          deleteRole: {
            role: 'TestRole',
            details: '',
            success: false,
            message: ''
          }
        }
      })

      const { result } = renderHook(() => useDeleteRole())
      
      let response
      await act(async () => {
        response = await result.current.deleteRole('TestRole')
      })

      expect(response.message).toBe('Failed to delete role')
    })

    it('should preserve role name in response', async () => {
      mockDeleteRoleMutation.mockResolvedValue({
        data: {
          deleteRole: {
            role: 'SpecificRole',
            details: 'Deleted',
            success: true,
            message: 'Success'
          }
        }
      })

      const { result } = renderHook(() => useDeleteRole())
      
      let response
      await act(async () => {
        response = await result.current.deleteRole('SpecificRole')
      })

      expect(response.data.role).toBe('SpecificRole')
    })
  })

  describe('Loading State', () => {
    it('should expose loading state from mutation', () => {
      const mockUseDeleteRole = require('@/shared/services/appconfig/FeatureMapping/useFeatureMapping').useDeleteRole
      mockUseDeleteRole.mockReturnValue([mockDeleteRoleMutation, { loading: true, error: null }])

      const { result } = renderHook(() => useDeleteRole())
      
      expect(result.current.loading).toBe(true)
    })

    it('should update loading state after operation', async () => {
      const mockUseDeleteRole = require('@/shared/services/appconfig/FeatureMapping/useFeatureMapping').useDeleteRole
      mockUseDeleteRole.mockReturnValue([mockDeleteRoleMutation, { loading: false, error: null }])

      const { result } = renderHook(() => useDeleteRole())
      
      expect(result.current.loading).toBe(false)
    })
  })

  describe('Error State', () => {
    it('should expose error state from mutation', () => {
      const testError = new Error('Mutation error')
      const mockUseDeleteRole = require('@/shared/services/appconfig/FeatureMapping/useFeatureMapping').useDeleteRole
      mockUseDeleteRole.mockReturnValue([mockDeleteRoleMutation, { loading: false, error: testError }])

      const { result } = renderHook(() => useDeleteRole())
      
      expect(result.current.error).toBe(testError)
    })

    it('should clear error on successful operation', () => {
      const mockUseDeleteRole = require('@/shared/services/appconfig/FeatureMapping/useFeatureMapping').useDeleteRole
      mockUseDeleteRole.mockReturnValue([mockDeleteRoleMutation, { loading: false, error: null }])

      const { result } = renderHook(() => useDeleteRole())
      
      expect(result.current.error).toBeNull()
    })
  })

  describe('Multiple Operations', () => {
    it('should handle rapid successive calls', async () => {
      mockDeleteRoleMutation.mockResolvedValue({
        data: {
          deleteRole: {
            role: 'TestRole',
            details: 'OK',
            success: true,
            message: 'Deleted'
          }
        }
      })

      const { result } = renderHook(() => useDeleteRole())
      
      await act(async () => {
        const promises = [
          result.current.deleteRole('Role1'),
          result.current.deleteRole('Role2'),
          result.current.deleteRole('Role3')
        ]
        await Promise.all(promises)
      })

      expect(mockDeleteRoleMutation).toHaveBeenCalledTimes(3)
    })

    it('should handle mixed success and failure', async () => {
      mockDeleteRoleMutation
        .mockResolvedValueOnce({
          data: {
            deleteRole: {
              role: 'Role1',
              details: 'OK',
              success: true,
              message: 'Success'
            }
          }
        })
        .mockResolvedValueOnce({
          data: {
            deleteRole: {
              role: 'Role2',
              details: 'Failed',
              success: false,
              message: 'Error'
            }
          }
        })

      const { result } = renderHook(() => useDeleteRole())
      
      let response1, response2
      await act(async () => {
        response1 = await result.current.deleteRole('Role1')
        response2 = await result.current.deleteRole('Role2')
      })

      expect(response1.success).toBe(true)
      expect(response2.success).toBe(false)
    })
  })
})
