'use client'

import { useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useGlobalStore } from '@/common/store/globalStore'
import { getSessionRoles, getSessionSubPermissions } from '@/common/lib/sessionUtils'

/**
 * PermissionsInitializer Component
 * 
 * Handles multi-stage permission loading using NEW SESSION STRUCTURE:
 * - session.user.permissions (main roles)
 * - session.user.subPermission (sub-permission roles, singular!)
 * 
 * Stage 1: Load ALL permissions from API in single call
 *          API response contains all scopes, organized by path prefix
 * Stage 1.5: Determine eligible sub-apps based on user roles
 *            Set current scope to the first eligible one AND automatically
 *            trigger the NextAuth session update so sub-permission roles
 *            (session.user.subPermission) are fetched WITHOUT requiring the
 *            user to click into the sub-app first.
 * Stage 2: Whenever session.user.subPermission becomes available, merge those
 *          granular roles into the global store's userRoles so
 *          evaluateFieldPermission() can match role-specific field
 *          permissions (e.g. NSCUI_PERFORM_REFUND@NSCUI_SRVC).
 * 
 * This component runs early in the app lifecycle to ensure permissions
 * are available before rendering main content.
 */
export function PermissionsInitializer() {
  const { data: session } = useSession()
  const {
    loadMainPermissions,
    setCurrentRequestScope,
    setUserRoles,
    subAppMappings,
  } = useGlobalStore()

  useEffect(() => {
    async function initializePermissions() {
      // Get roles from NEW session structure: session.user.permissions
      const sessionRoles = getSessionRoles(session)
      
      if (!sessionRoles || sessionRoles.length === 0) {
       
        return
      }

      // Stage 1: Load main app permissions
     
      await loadMainPermissions(sessionRoles)

      // Wait for subAppMappings to be populated
      // Note: Store updates are async, so we need to get fresh state
      const currentState = useGlobalStore.getState()
      const currentMappings = currentState.subAppMappings

      if (!currentMappings || Object.keys(currentMappings).length === 0) {

        return
      }

     

      // Find which sub-apps user has permission for - FULLY DYNAMIC
      // IMPORTANT: fieldPermissions entries can be gated by EITHER a main app role
      // (e.g. "external_link" → permissionName "NSCUI_EXTERNAL_LINK") OR directly by a
      // SUB-permission role (e.g. "admin_console" → permissionName "NSCUI_NEVIO_COCKPIT",
      // which only exists inside the NSCUI_EXTR sub-permission set, not as a main role).
      // Relying on fieldPermissions' permissionName to detect eligibility misses the second
      // case entirely. Instead, determine eligibility directly from the user's SESSION roles
      // against dataList.subApplicationName's app-name keys - this is the authoritative
      // "user has access to this main app" signal, independent of how any individual field
      // happens to be gated (main-role or sub-role).
      const eligibleSubApps: { scope: string; mainKey: string }[] = []

      for (const [appName, scope] of Object.entries(currentMappings)) {
        const userHasAppRole = sessionRoles.some(role => {
          const normalizedRole = role.toUpperCase()
          const normalizedApp = appName.toUpperCase()
          return normalizedRole === normalizedApp ||
                 normalizedRole.startsWith(`${normalizedApp}@`) ||
                 normalizedRole.startsWith(normalizedApp)
        })

        if (userHasAppRole) {
          eligibleSubApps.push({ scope, mainKey: appName })
          
        }
      }

     

      // All permissions already loaded and organized by scope
      // Just set the current scope to the first eligible one
      if (eligibleSubApps.length > 0) {
        const primarySubApp = eligibleSubApps[0]
        setCurrentRequestScope(primarySubApp.scope)
       

      }
    }

    initializePermissions()
  }, [session?.user?.permissions]) // Re-run when user's main permissions change

  // Stage 2: Merge session.user.subPermission roles into the global store's userRoles
  // so evaluateFieldPermission() can match granular, scope-specific permission names.
  useEffect(() => {
    const mainRoles = getSessionRoles(session)
    const subPermissions = getSessionSubPermissions(session)

    if (!subPermissions || Object.keys(subPermissions).length === 0) {
      return
    }

    const subRoles = Object.values(subPermissions).flatMap((entry) => entry?.roles || [])
    const combinedRoles = Array.from(new Set([...mainRoles, ...subRoles]))

    setUserRoles(combinedRoles)
   
  }, [session?.user?.subPermission]) // Re-run when user's sub-permissions change

  // This component doesn't render anything
  return null
}
