'use client'

import { useSession } from "next-auth/react"

export function usePermissions() {
  const { data: session } = useSession()
  const permissions = (session?.user as any)?.permissions || []

  const hasPermission = (permission: string) => {
    return permissions.includes(permission)
  }

  const hasAnyPermission = (permissionList: string[]) => {
    return permissionList.some(permission => permissions.includes(permission))
  }

  const hasAllPermissions = (permissionList: string[]) => {
    return permissionList.every(permission => permissions.includes(permission))
  }

  return {
    permissions,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions
  }
}