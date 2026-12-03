import { CustomRole, RolePermission } from '../../model/RolesAndAccess'

/**
 * Validate role name
 */
export const validateRoleName = (name: string): boolean => {
  return name.trim().length >= 3 && name.trim().length <= 50
}

/**
 * Validate role description
 */
export const validateRoleDescription = (description: string): boolean => {
  return description.trim().length >= 10 && description.trim().length <= 500
}

/**
 * Generate role ID from name
 */
export const generateRoleId = (name: string): string => {
  return name.toLowerCase()
    .replace(/[^\w\s]/gi, '')
    .replace(/\s+/g, '-')
    .substring(0, 30)
}

/**
 * Check if role has specific permission
 */
export const hasPermission = (role: CustomRole, permissionId: string): boolean => {
  return role.permissions.some(permission => 
    permission.id === permissionId && permission.enabled
  )
}

/**
 * Count active permissions for a role
 */
export const countActivePermissions = (role: CustomRole): number => {
  return role.permissions.filter(permission => permission.enabled).length
}

/**
 * Utility function to capitalize role names (first letter of each word uppercase, rest lowercase)
 */
export function capitalizeRoleName(name: string): string {
  if (!name) return name
  return name.toLowerCase().split(' ').map(word => 
    word.charAt(0).toUpperCase() + word.slice(1)
  ).join(' ')
}

/**
 * Check if description needs "Read more" (more than ~60 characters indicates multiple lines)
 */
export function needsReadMore(description: string): boolean {
  if (!description) return false
  // Estimate if text would wrap to multiple lines based on character count
  // Approximately 60 characters per line at 14px font size in 270px card width
  return description.length > 60
}

/**
 * Toggle description expansion state
 */
export function toggleDescriptionInSet(
  currentSet: Set<string>, 
  roleId: string
): Set<string> {
  const newSet = new Set(currentSet)
  if (newSet.has(roleId)) {
    newSet.delete(roleId)
  } else {
    newSet.add(roleId)
  }
  return newSet
}

/**
 * Check if save button should be enabled for new role creation
 */
export function isSaveButtonEnabled(
  roleName: string,
  roleDescription: string,
  isLoading: boolean
): boolean {
  // Must have role name and description
  const hasRequiredFields = roleName.trim() !== '' && roleDescription.trim() !== ''
  // Not currently saving
  const notSaving = !isLoading
  
  return hasRequiredFields && notSaving
}