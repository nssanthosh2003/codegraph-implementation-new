import { Role, CustomRole, RolePermission } from '../../model/RolesAndAccess'
import { FeatureMappingV2 } from 'src/shared/services/appconfig/api.models'

// ADD NEW ROLE TYPES
export interface RoleFeature {
  id: string
  name: string
  path: string
  children: RoleFeature[]
  state: { show: boolean; disable: boolean }
  depth: number
}

// ADD NEW ROLE TYPES
export interface RoleFeature {
  id: string
  name: string
  path: string
  children: RoleFeature[]
  state: { show: boolean; disable: boolean }
  depth: number
}

/**
 * Transform API role data to UI Role format
 */
export const transformApiRoleToRole = (roleMapping: FeatureMappingV2): Role => {
  const roleName = roleMapping.role || 'Unknown Role'
  // Only use description if it exists in the API response (roleMapping.description)
  const apiDescription = (roleMapping as any).description || ''
  
  return {
    id: roleName.toLowerCase().replace(/\s+/g, '-'),
    name: roleName,
    title: roleName,
    desc: apiDescription,
    more: apiDescription ? 'Read More' : '',
    isDefaultRole: (roleMapping as any).isDefaultRole || false,
    isActive: (roleMapping as any).isActive ?? true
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
 * Validate role name
 */
export const validateRoleName = (name: string): boolean => {
  return name.trim().length >= 3 && name.trim().length <= 50
}

/**
 * Validate role description
 */
export const validateRoleDescription = (description: string): boolean => {
  return description.trim().length >= 10 && description.trim().length <= 500
}

/**
 * Generate role ID from name
 */
export const generateRoleId = (name: string): string => {
  return name.toLowerCase()
    .replace(/[^\w\s]/gi, '')
    .replace(/\s+/g, '-')
    .substring(0, 30)
}

/**
 * Check if role has specific permission
 */
export const hasPermission = (role: CustomRole, permissionId: string): boolean => {
  return role.permissions.some(permission => 
    permission.id === permissionId && permission.enabled
  )
}

/**
 * Count active permissions for a role
 */
export const countActivePermissions = (role: CustomRole): number => {
  return role.permissions.filter(permission => permission.enabled).length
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

// ADD NEW ROLE UTILITIES

/**
 * Transform API features to RoleFeature format with all checkboxes unchecked initially
 */
export const transformFeaturesToRoleFeatures = (
  featureData: any[], 
  localChanges: Record<string, { show: boolean; disable: boolean }> = {},
  depth = 0
): RoleFeature[] => {
  if (!featureData || !Array.isArray(featureData)) return []
  
  return featureData.map(feature => {
    const featureId = feature.path || feature.featureName
    const localState = localChanges[featureId] || { show: false, disable: false }
    
    // Handle nested children structure from API
    let transformedChildren: RoleFeature[] = []
    if (feature.children && typeof feature.children === 'object') {
      // Convert children object to array and transform recursively
      const childrenArray = Object.values(feature.children).filter(child => child && typeof child === 'object')
      transformedChildren = childrenArray.map((child: any) => {
        const childId = child.path || child.name || child.id
        const childLocalState = localChanges[childId] || { show: false, disable: false }
        
        return {
          id: childId,
          name: child.alias || child.name || child.featureName,
          path: child.path || '',
          depth: depth + 1,
          state: childLocalState,
          children: [] // Children of children would need further processing if needed
        }
      })
    }
    
    return {
      id: featureId,
       name: feature.alias || feature.featureName,
      path: feature.path || '',
      depth,
      state: localState,
      children: transformedChildren
    }
  })
}

/**
 * Filter features by search query
 */
export const filterFeaturesBySearch = (features: RoleFeature[], searchQuery: string): RoleFeature[] => {
  if (!searchQuery.trim()) return features
  
  const query = searchQuery.toLowerCase()
  
  const filterRecursive = (items: RoleFeature[]): RoleFeature[] => {
    return items.filter(item => {
      const matchesName = item.name.toLowerCase().includes(query)
      const filteredChildren = filterRecursive(item.children)
      
      if (matchesName || filteredChildren.length > 0) {
        return {
          ...item,
          children: filteredChildren
        }
      }
      return false
    }).map(item => typeof item === 'boolean' ? null : item).filter(Boolean) as RoleFeature[]
  }
  
  return filterRecursive(features)
}

/**
 * Utility function to capitalize role names (first letter of each word uppercase, rest lowercase)
 */
export function capitalizeRoleName(name: string): string {
  if (!name) return name
  return name.toLowerCase().split(' ').map(word => 
    word.charAt(0).toUpperCase() + word.slice(1)
  ).join(' ')
}

/**
 * Check if description needs "Read more" (more than ~60 characters indicates multiple lines)
 */
export function needsReadMore(description: string): boolean {
  if (!description) return false
  // Estimate if text would wrap to multiple lines based on character count
  // Approximately 60 characters per line at 14px font size in 270px card width
  return description.length > 60
}

/**
 * Toggle description expansion state
 */
export function toggleDescriptionInSet(
  currentSet: Set<string>, 
  roleId: string
): Set<string> {
  const newSet = new Set(currentSet)
  if (newSet.has(roleId)) {
    newSet.delete(roleId)
  } else {
    newSet.add(roleId)
  }
  return newSet
}

/**
 * Check if save button should be enabled for new role creation
 */
export function isSaveButtonEnabled(
  roleName: string,
  roleDescription: string,
  isLoading: boolean
): boolean {
  // Must have role name and description
  const hasRequiredFields = roleName.trim() !== '' && roleDescription.trim() !== ''
  // Not currently saving
  const notSaving = !isLoading
  
  return hasRequiredFields && notSaving
}