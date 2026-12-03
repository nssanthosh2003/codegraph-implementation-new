'use client'

import { useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { getSessionSubPermissions } from '@/common/lib/sessionUtils'

const requestedScopes = new Set<string>()

function isScopeLoaded(
  subPermissions: Record<string, { roles: string[]; expiresAt: number }> | undefined,
  scope: string,
): boolean {
  const entry = subPermissions?.[scope]
  return Boolean(entry && (!entry.expiresAt || entry.expiresAt > Date.now()))
}

/** Requests one sub-permission scope when a permission-aware component needs it. */
export function useLazySubPermission(
  scope?: string,
  permissionName?: string,
  userRoles: string[] = [],
): void {
  const { data: session, update: updateSession } = useSession()
  const subPermissions = getSessionSubPermissions(session)
  const normalizedScope = scope?.trim() || ''
  const userKey = session?.user?.id || session?.user?.email || 'anonymous'
  const requestKey = `${userKey}:${normalizedScope}`
  const normalizedPermission = permissionName?.toUpperCase()
  const isMainPermission = Boolean(normalizedPermission && userRoles.some((role) => {
    const normalizedRole = role.toUpperCase()
    return normalizedRole === normalizedPermission || normalizedRole.startsWith(`${normalizedPermission}@`)
  }))

  useEffect(() => {
    if (
      !normalizedScope ||
      !permissionName ||
      permissionName?.toUpperCase() === 'DEFAULT' ||
      isMainPermission ||
      !session?.user ||
      isScopeLoaded(subPermissions, normalizedScope)
    ) {
      return
    }

    if (requestedScopes.has(requestKey)) {
      return
    }

    requestedScopes.add(requestKey)
    void updateSession({ requestScope: normalizedScope }).catch(() => {
      requestedScopes.delete(requestKey)
    })
  }, [
    normalizedScope,
    permissionName,
    requestKey,
    isMainPermission,
    session?.user,
    subPermissions,
    updateSession,
  ])
}
