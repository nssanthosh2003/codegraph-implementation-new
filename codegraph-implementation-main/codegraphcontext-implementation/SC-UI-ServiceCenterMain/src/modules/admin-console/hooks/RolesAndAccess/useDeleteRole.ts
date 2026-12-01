import { useCallback } from 'react'
import { useDeleteRole as useDeleteRoleMutation } from '@/shared/services/appconfig/FeatureMapping/useFeatureMapping'

export function useDeleteRole() {
  const [deleteRoleMutation, { loading, error }] = useDeleteRoleMutation()

  const deleteRole = useCallback(async (roleName: string) => {
    try {
      const result = await deleteRoleMutation({
        variables: {
          input: {
            role: roleName
          }
        }
      })

      if (result.data?.deleteRole?.success) {
        return {
          success: true,
          message: result.data.deleteRole.message,
          data: result.data.deleteRole
        }
      } else {
        return {
          success: false,
          message: result.data?.deleteRole?.message || 'Failed to delete role',
          error: result.data?.deleteRole?.details
        }
      }
    } catch (err) {
      return {
        success: false,
        message: 'An error occurred while deleting the role',
        error: err
      }
    }
  }, [deleteRoleMutation])

  return {
    deleteRole,
    loading,
    error
  }
}
