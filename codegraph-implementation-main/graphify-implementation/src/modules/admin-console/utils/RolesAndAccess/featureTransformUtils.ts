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