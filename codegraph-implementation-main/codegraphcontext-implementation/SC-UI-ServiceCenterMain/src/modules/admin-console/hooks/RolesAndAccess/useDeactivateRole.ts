import { useCallback } from 'react'
import { useDeactivateRole as useDeactivateRoleMutation } from 'src/shared/services/appconfig/FeatureMapping/useFeatureMapping'

export function useDeactivateRole() {
  const [deactivateRoleMutation, { loading, error }] = useDeactivateRoleMutation()

  const toggleRoleActive = useCallback(async (roleName: string, isActive: boolean) => {
    try {
      const result = await deactivateRoleMutation({
        variables: {
          input: {
            role: roleName,
            isActive
          }
        }
      })

      // Surface GraphQL errors returned alongside data (errorPolicy: 'all')
      if (result.errors && result.errors.length > 0) {
        const errorMessage = result.errors.map(e => e.message).join(', ')
        return {
          success: false,
          message: errorMessage,
          isActive: null
        }
      }

      if (result.data?.deactivateRole?.success) {
        return {
          success: true,
          message: result.data.deactivateRole.message,
          isActive: result.data.deactivateRole.isActive,
          data: result.data.deactivateRole
        }
      } else {
        return {
          success: false,
          message: result.data?.deactivateRole?.message || 'Failed to update role status',
          isActive: null
        }
      }
    } catch (err: unknown) {
      const errMessage = err instanceof Error ? err.message : 'An error occurred while updating the role status'
      return {
        success: false,
        message: errMessage,
        isActive: null
      }
    }
  }, [deactivateRoleMutation])

  return {
    toggleRoleActive,
    loading,
    error
  }
}
