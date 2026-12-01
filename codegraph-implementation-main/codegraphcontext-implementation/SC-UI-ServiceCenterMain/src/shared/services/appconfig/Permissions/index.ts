/**
 * index.ts
 * 
 * Public API for Permissions service
 */

export * from './Permissions.types'
export * from './Permissions.queries'
export { PermissionsService, permissionsService, fetchPermissionsFromAPI } from './PermissionsService'
export {
  evaluateFieldPermission,
  evaluateFieldPermissions,
  isFieldVisible,
  isFieldEnabled,
  isFieldRequired
} from './PermissionEvaluator'
