/**
 * Permissions.types.ts
 * 
 * Type definitions for field-level permissions API response
 * Based on backend GraphQL schema: PermissionsResponse
 */

/**
 * Individual field permission configuration
 * Defines both granted (allowed) and restricted (denied) actions for a field
 */
export interface FieldPermission {
  permissionName: string  // "DEFAULT" or role name like "NSCUI_PRIME_BOOKING"
  granted: PermissionAction  // Action when user has permission
  restricted: PermissionAction  // Action when user doesn't have permission
}

/**
 * Possible actions for field visibility/state
 */
export type PermissionAction = 
  | 'show' 
  | 'hide' 
  | 'enable' 
  | 'disable' 
  | 'required' 
  | 'optional'

/**
 * Data list containing sub-application names mapping
 */
export interface DataList {
  subApplicationName: Record<string, string>
}

/**
 * Complete permissions response from backend API
 * fieldPermissions is keyed by full dot-notation paths like:
 * "create_order.passenger_details.first_name"
 * requiredFields contains paths that MUST be shown (marked as required)
 */
export interface PermissionsResponse {
  fieldPermissions: Record<string, FieldPermission>
  requiredFields?: string[]  // Array of field paths that are marked as required
  dataList: DataList
}

/**
 * Evaluated permission result for a single field
 * Contains the final action to apply based on user roles
 */
export interface EvaluatedFieldPermission {
  fieldPath: string
  action: PermissionAction
  source: 'fieldPermissions' | 'featureMapping' | 'default'
  permissionName?: string
}

/**
 * Cached permissions in store
 */
export interface CachedPermissions {
  fieldPermissions: Record<string, FieldPermission>
  dataList: DataList
  userRoles: string[]
  loadedAt: number
}
