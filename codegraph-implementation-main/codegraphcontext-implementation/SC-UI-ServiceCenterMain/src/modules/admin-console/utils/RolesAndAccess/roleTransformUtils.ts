import { Role } from '../../model/RolesAndAccess'
import { FeatureMappingV2 } from 'src/shared/services/appconfig/api.models'

/**
 * Transform API role data to UI Role format
 */
export const transformApiRoleToRole = (roleMapping: FeatureMappingV2): Role => {
  const roleName = roleMapping.role || 'Unknown Role'
  // Only use description if it exists in the API response (roleMapping.description)
  const apiDescription = roleMapping.description || ''
  
  return {
    id: roleName.toLowerCase().replace(/\s+/g, '-'),
    name: roleName,
    title: roleName,
    desc: apiDescription,
    more: apiDescription ? 'Read More' : '',
    isDefaultRole: roleMapping.isDefaultRole ?? false,
    isActive: roleMapping.isActive ?? true
  }
}

/**
 * Get role description only from API data - no hardcoded fallbacks
 */
export const getRoleDescription = (apiDescription?: string): string => {
  // Return only API-provided descriptions, no hardcoded fallbacks
  return apiDescription || ''
}

/**
 * Filter roles by search query
 */
export const filterRoles = (roles: Role[], searchQuery: string): Role[] => {
  if (!searchQuery.trim()) return roles
  
  const query = searchQuery.toLowerCase()
  return roles.filter(role =>
    role.title.toLowerCase().includes(query) ||
    role.desc.toLowerCase().includes(query)
  )
}

/**
 * Format role creation date
 */
export const formatRoleDate = (date: Date): string => {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date)
}