/**
 * PermissionEvaluator.ts
 * 
 * Core logic for evaluating field-level permissions
 * Determines what action to apply (show/hide/enable/disable) based on:
 * 1. Whether field path exists in permissions map
 * 2. Permission type (DEFAULT vs role-specific)
 * 3. Whether user has the required role
 */

import { 
  FieldPermission, 
  PermissionAction,
  EvaluatedFieldPermission 
} from './Permissions.types'

/**
 * Normalizes permission action strings to standard PermissionAction type
 */
function normalizeAction(action: string | undefined): PermissionAction {
  if (!action) return 'show'
  
  const normalized = action.toLowerCase()
  
  if (['show', 'hide', 'enable', 'disable', 'required', 'optional'].includes(normalized)) {
    return normalized as PermissionAction
  }
  
  return 'show'
}

/**
 * Evaluates field permission based on user roles and requiredFields
 * 
 * Logic (3-tier priority):
 * 1. TIER 1 (Highest): Is field path in fieldPermissions?
 *    → YES: Use 4-tier role/DEFAULT logic to determine action (granted or restricted)
 *    → NO: Continue to TIER 2
 * 2. TIER 2: Is field path in requiredFields array?
 *    → YES: action = 'required'
 *    → NO: Continue to TIER 3
 * 3. TIER 3 (Default): action = 'show' (allow by default)
 * 
 * Note: requiredFields is only checked as fallback when field NOT in fieldPermissions
 * If a field is in fieldPermissions, its granted/restricted values take priority
 * 
 * @param fieldPath Full dot-notation path like "create_order.passenger_details.first_name"
 * @param userRoles Array of user roles from session
 * @param permissionsMap Field permissions from API response
 * @param requiredFields Array of field paths marked as required
 * @returns Evaluated permission with action to apply
 */
export function evaluateFieldPermission(
  fieldPath: string,
  userRoles: string[],
  permissionsMap: Record<string, FieldPermission>,
  requiredFields?: string[]
): EvaluatedFieldPermission {
  // TIER 1 (Highest Priority): Check if field path exists in permissions map
  if (permissionsMap && permissionsMap[fieldPath]) {
    const permission = permissionsMap[fieldPath]
    
    // If it's a DEFAULT permission, use the granted action directly
    if (permission.permissionName === 'DEFAULT') {
      return {
        fieldPath,
        action: normalizeAction(permission.granted),
        source: 'fieldPermissions',
        permissionName: 'DEFAULT'
      }
    }

    // Check if user has the required role for this permission
    const userHasRole = userRoles.some(role => 
      role.toUpperCase() === permission.permissionName.toUpperCase() ||
      role.toUpperCase().startsWith(permission.permissionName.toUpperCase().split('@')[0])
    )

    const action = userHasRole 
      ? permission.granted 
      : permission.restricted
    
    
    return {
      fieldPath,
      action: normalizeAction(action),
      source: 'fieldPermissions',
      permissionName: permission.permissionName,
      isGranted: userHasRole
    }
  }

  // TIER 2: If NOT in fieldPermissions, check if in requiredFields
  if (requiredFields && requiredFields.includes(fieldPath)) {
     return {
      fieldPath,
      action: 'required',
      source: 'requiredFields',
      permissionName: 'REQUIRED'
    }
  }

  // TIER 3 (Default): No restrictions found → default to show
  
  return {
    fieldPath,
    action: 'show',
    source: 'default'
  }
}

/**
 * Batch evaluate multiple field permissions
 * More efficient than calling evaluateFieldPermission multiple times
 * 
 * @param fieldPaths Array of field paths to evaluate
 * @param userRoles User's roles from session
 * @param permissionsMap Field permissions from API
 * @returns Map of fieldPath -> evaluated permission
 */
export function evaluateFieldPermissions(
  fieldPaths: string[],
  userRoles: string[],
  permissionsMap: Record<string, FieldPermission>
): Map<string, EvaluatedFieldPermission> {
  const results = new Map<string, EvaluatedFieldPermission>()
  
  fieldPaths.forEach(fieldPath => {
    results.set(fieldPath, evaluateFieldPermission(fieldPath, userRoles, permissionsMap))
  })
  
  return results
}

/**
 * Check if user is allowed to view a field
 * Handles both 'show'/'hide' and 'enable'/'disable' actions
 */
export function isFieldVisible(
  fieldPath: string,
  userRoles: string[],
  permissionsMap: Record<string, FieldPermission>
): boolean {
  const evaluated = evaluateFieldPermission(fieldPath, userRoles, permissionsMap)
  return evaluated.action !== 'hide'
}

/**
 * Check if user is allowed to interact with a field
 * Returns false for 'disable' and 'hide' actions
 */
export function isFieldEnabled(
  fieldPath: string,
  userRoles: string[],
  permissionsMap: Record<string, FieldPermission>
): boolean {
  const evaluated = evaluateFieldPermission(fieldPath, userRoles, permissionsMap)
  return evaluated.action !== 'disable' && evaluated.action !== 'hide'
}

/**
 * Check if field is required
 */
export function isFieldRequired(
  fieldPath: string,
  userRoles: string[],
  permissionsMap: Record<string, FieldPermission>,
  requiredFields?: string[]
): boolean {
  const evaluated = evaluateFieldPermission(fieldPath, userRoles, permissionsMap, requiredFields)
  return evaluated.action === 'required'
}
