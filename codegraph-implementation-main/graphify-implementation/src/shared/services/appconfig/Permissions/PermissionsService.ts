/**
 * PermissionsService.ts
 * 
 * Service layer for fetching and caching field-level permissions
 * Makes GraphQL call to backend getPermissions endpoint
 * Handles error cases and provides cached access
 * 
 * Supports multi-scope permissions:
 * - Main app permissions (no requestScope)
 * - Sub-app permissions (with requestScope parameter)
 */

import { PermissionsResponse } from './Permissions.types'
import { GET_PERMISSIONS } from './Permissions.queries'
import { addTraceIdToHeaders } from '@/common/utils/traceUtils'

/** Cache permissions by scope to avoid duplicate API calls */
const permissionsCache = new Map<string, PermissionsResponse>()

/**
 * Fetch field permissions from backend API via GraphQL
 * 
 * NOTE: The backend returns ALL permissions in a single call
 * No requestScope parameter is supported
 * 
 * Called once on app initialization
 * Returns all permissions which are organized by scope in globalStore
 */
export async function fetchPermissionsFromAPI(): Promise<PermissionsResponse | null> {
  try {
    // Always use main scope cache key
    const cacheKey = ''
    
    // Check if already cached
    if (permissionsCache.has(cacheKey)) {
      
      return permissionsCache.get(cacheKey) || null
    }

    // Determine if running on client or server
    const baseUrl = typeof window !== 'undefined' ? '' : (process.env.NEXTAUTH_URL || process.env.API_BASE_URL || '')
    const apiUrl = `${baseUrl}/api/appconfig`

    

    // Call getFieldConfiguration with NO requestScope parameter
    // Backend returns all permissions in single response
    const query = `query GetPermissions { getFieldConfiguration { fieldPermissions requiredFields dataList { subApplicationName } } }`

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: addTraceIdToHeaders({
        'Content-Type': 'application/json',
      }),
      body: JSON.stringify({
        query,
        variables: {}
      })
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('❌ Permissions API error:', response.status, errorText)
      return null
    }

    const result = await response.json()

    // Check for GraphQL errors
    if (result.errors && result.errors.length > 0) {
        return null
    }

    // Extract permissions from response (new endpoint is getFieldConfiguration)
    const permissions = result.data?.getFieldConfiguration as PermissionsResponse

    if (!permissions) {
      return null
    }

    // Cache the result
    permissionsCache.set(cacheKey, permissions)

    

    return permissions
  } catch (error) {
    return null
  }
}

/**
 * Service class for permissions operations
 */
export class PermissionsService {
  /**
   * Fetch permissions for all scopes
   * 
   * NOTE: API returns all permissions in single call (no requestScope parameter)
   */
  static async getPermissions(): Promise<PermissionsResponse | null> {
    return fetchPermissionsFromAPI()
  }

  /**
   * Check if permissions response is valid and complete
   */
  static isValidResponse(response: any): response is PermissionsResponse {
    return (
      response &&
      typeof response === 'object' &&
      'fieldPermissions' in response &&
      'dataList' in response &&
      typeof response.fieldPermissions === 'object'
    )
  }

  /**
   * Get permission for specific field
   */
  static getFieldPermission(fieldPath: string, permissions: PermissionsResponse) {
    return permissions?.fieldPermissions?.[fieldPath] || null
  }

  /**
   * Clear permission cache (useful for logout or testing)
   */
  static clearCache() {
    permissionsCache.clear()
    }
}

export const permissionsService = new PermissionsService()
