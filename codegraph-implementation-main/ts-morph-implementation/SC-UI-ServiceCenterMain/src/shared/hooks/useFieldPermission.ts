/**
 * useFieldPermission Hook
 * 
 * Centralized hook for evaluating field-level permissions
 * Handles all permission logic in one place - used throughout the app for consistent field permission evaluation
 * 
 * @param fieldUIID - The field UI ID from UI_KEY_Translation (e.g., "manage_order.pnr_input")
 * @param scope - Optional scope key to look up permissions (defaults to main scope '')
 * @returns Object with permission states: isRequired, isEnabled, isVisible, action
 * 
 * Usage:
 * ```
 * const { isRequired } = useFieldPermission(UI_KEY_Translation.fields["pnrInput"], "NSCUI_SRVC")
 * 
 * <InputField required={isRequired} ... />
 * ```
 */

import { evaluateFieldPermission } from '@/shared/services/appconfig/Permissions/PermissionEvaluator'
import { useGlobalStore } from '@/common/store/globalStore'
import { useLazySubPermission } from '@/shared/hooks/useLazySubPermission'

export interface FieldPermissionState {
  isRequired: boolean
  isEnabled: boolean
  isVisible: boolean
  action: 'show' | 'hide' | 'enable' | 'disable' | 'required' | 'optional'
}

export function useFieldPermission(fieldUIID: string, scope?: string): FieldPermissionState {
  const {
    fieldPermissions,
    userRoles,
    requiredFields,
    isFieldPermissionsLoaded,
    currentRequestScope,
  } = useGlobalStore()
  const scopeKey = scope || currentRequestScope || ''
  const candidateMaps = [
    fieldPermissions[scopeKey]?.fieldPermissions,
    fieldPermissions['']?.fieldPermissions,
    ...Object.entries(fieldPermissions)
      .filter(([loadedScope]) => loadedScope !== scopeKey && loadedScope !== '')
      .map(([, permissions]) => permissions?.fieldPermissions),
  ].filter((permissions): permissions is Record<string, any> => Boolean(permissions))
  const exactPermissionMap = candidateMaps.find((permissions) => Boolean(permissions[fieldUIID]))
  const permissionsMap = exactPermissionMap ?? candidateMaps.reduce<Record<string, any>>(
    (mergedPermissions, permissions) => ({ ...mergedPermissions, ...permissions }),
    {},
  )
  const permissionName = exactPermissionMap?.[fieldUIID]?.permissionName
  useLazySubPermission(scope, permissionName, userRoles || [])

  // Default to 'show' if permissions not loaded yet
  if (!isFieldPermissionsLoaded) {
    return {
      isRequired: false,
      isEnabled: true,
      isVisible: true,
      action: 'show'
    }
  }

  // Determine which scope's permissions to use
  // Evaluate the permission using the centralized logic
  const permResult = evaluateFieldPermission(
    fieldUIID,
    userRoles || [],
    permissionsMap,
    requiredFields
  )

  const action = permResult.action

  return {
    isRequired: action === 'required',
    isEnabled: action !== 'disable' && action !== 'hide',
    isVisible: action !== 'hide',
    action
  }
}
