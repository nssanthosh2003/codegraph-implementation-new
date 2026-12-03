/**
 * Session Utilities - NEW STRUCTURE ONLY
 * 
 * NEW SESSION STRUCTURE:
 * {
 *   user: {
 *     permissions: ["NSCUI_PRIME_BOOKING@NSCUI", "NSCUI_SERVICING@NSCUI", ...],
 *     subPermission: {
 *       "NSCUI_SRVC": { roles: [...], expiresAt: 1234567 },
 *       "NSCUI_PRME": { roles: [...], expiresAt: 1234567 }
 *     },
 *     name, id, email, ...
 *   },
 *   roles: [...],  // Top-level for backward compat in NextAuth session
 *   expires, microsoftJWT, ...
 * }
 */

/**
 * Extract user's main permissions from NEW session structure
 * Reads from: session.user.permissions
 */
export function getSessionRoles(session: any): string[] {
  const permissions = session?.user?.permissions
  if (permissions && Array.isArray(permissions)) {
    return permissions
  }
  return []
}

/**
 * Extract user's sub-permissions from NEW session structure
 * Reads from: session.user.subPermission (singular!)
 * 
 * Returns object like:
 * {
 *   "NSCUI_SRVC": { "roles": ["NSCUI_PERFORM_REFUND@NSCUI_SRVC", ...], "expiresAt": 1234567 },
 *   "NSCUI_PRME": { "roles": ["NSCUI_FORCE_BOOKING@NSCUI_PRME", ...], "expiresAt": 1234567 }
 * }
 */
export function getSessionSubPermissions(session: any): Record<string, { roles: string[]; expiresAt: number }> | undefined {
  const subPerm = session?.user?.subPermission
  if (subPerm && typeof subPerm === 'object') {
    return subPerm
  }
  return undefined
}

export default { getSessionRoles, getSessionSubPermissions }
