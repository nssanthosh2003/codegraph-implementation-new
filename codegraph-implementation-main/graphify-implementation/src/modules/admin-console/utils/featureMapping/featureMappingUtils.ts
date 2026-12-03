import { 
  FeatureTreeItem
} from '../../model/featureMapping/featureMapping'
import {
  ColumnConfig,
  TableMode,
  TableConfiguration
} from 'src/shared/services/appconfig/types'

// ============= PREDEFINED COLUMN CONFIGURATIONS =============

export const FEATURE_MAPPING_COLUMNS: ColumnConfig[] = [
  { key: 'enable', header: '', type: 'single-toggle', width: '80px' }
]

export const ROLE_CREATION_COLUMNS: ColumnConfig[] = [
  { key: 'visibility', header: 'Show/Hide', type: 'hide-toggle', width: '120px' }
]

export const ROLE_VIEW_COLUMNS: ColumnConfig[] = [
  { key: 'visibility', header: 'Show/Hide', type: 'show-toggle', width: '120px' },
  { key: 'status', header: 'Activate/Deactivate', type: 'activate-toggle', width: '150px' }
]

// Configuration for roles access detail view - single toggle like feature mapping
export const rolesAccessTableConfig: TableConfiguration = {
  mode: 'roles',
  columns: FEATURE_MAPPING_COLUMNS, // Use single toggle columns
  title: 'Role Configuration',
  showSearch: true,
  showExpandToggle: true
}

export const TABLE_CONFIGURATIONS: Record<TableMode, TableConfiguration> = {
  'feature-mapping': {
    mode: 'feature-mapping',
    columns: FEATURE_MAPPING_COLUMNS,
    title: 'Feature Mapping',
    showSearch: true,
    showExpandToggle: true
  },
  'role-permissions': {
    mode: 'role-permissions',
    columns: ROLE_CREATION_COLUMNS,
    title: 'Role Permissions',
    showSearch: true,
    showExpandToggle: true
  },
  'role-creation': {
    mode: 'role-creation',
    columns: [{ key: 'visibility', header: 'Hide', type: 'hide-toggle', width: '100px' }],
    title: 'Feature Name',
    showSearch: false,
    showExpandToggle: true,
    showHeader: false,
    showSaveButton: false
  },
  'role-view': {
    mode: 'role-view',
    columns: ROLE_VIEW_COLUMNS,
    title: 'Role Configuration',
    showSearch: true,
    showExpandToggle: true
  },
  'roles': {
    mode: 'roles',
    columns: FEATURE_MAPPING_COLUMNS, // Single toggle like main feature mapping
    title: 'Role Configuration',
    showSearch: true,
    showExpandToggle: true
  }
}

// Transform utilities are in ./featureMappingTransformUtils.ts

/**
 * Filters tree items based on search query
 */
export function filterFeatureTree(
  items: FeatureTreeItem[],
  searchQuery: string
): FeatureTreeItem[] {
  if (!searchQuery.trim()) {
    return items
  }

  const query = searchQuery.toLowerCase()

  return items.reduce((filtered: FeatureTreeItem[], item) => {
    const matchesSearch = item.name.toLowerCase().includes(query)
    const filteredChildren = filterFeatureTree(item.children, searchQuery)
    
    // Include item if it matches search or has matching children
    if (matchesSearch || filteredChildren.length > 0) {
      filtered.push({
        ...item,
        children: matchesSearch ? item.children : filteredChildren
      })
    }
    
    return filtered
  }, [])
}

/**
 * Updates the enabled state of an item and its children
 */
export function updateTreeItemState(
  items: FeatureTreeItem[],
  itemId: string,
  enabled: boolean
): FeatureTreeItem[] {
  return items.map(item => {
    if (item.id === itemId) {
      return {
        ...item,
        status: enabled ? 'ENABLE' : 'DISABLE',
        children: updateChildrenState(item.children, enabled)
      }
    }
    
    return {
      ...item,
      children: updateTreeItemState(item.children, itemId, enabled)
    }
  })
}

/**
 * Updates all children to match parent state
 */
function updateChildrenState(
  children: FeatureTreeItem[],
  enabled: boolean
): FeatureTreeItem[] {
  return children.map(child => ({
    ...child,
    status: enabled ? 'ENABLE' : 'DISABLE',
    children: updateChildrenState(child.children, enabled)
  }))
}

/**
 * Toggles expanded state in a set of expanded items
 */
export function toggleExpandedState(
  expandedItems: Set<string>,
  itemId: string
): Set<string> {
  const newExpanded = new Set(expandedItems)
  
  if (newExpanded.has(itemId)) {
    newExpanded.delete(itemId)
  } else {
    newExpanded.add(itemId)
  }
  
  return newExpanded
}

/**
 * Gets all expanded items recursively for initial state
 */
export function getAllExpandableIds(items: FeatureTreeItem[]): string[] {
  const expandableIds: string[] = []
  
  function traverse(items: FeatureTreeItem[]) {
    items.forEach(item => {
      if (item.children.length > 0) {
        expandableIds.push(item.id)
        traverse(item.children)
      }
    })
  }
  
  traverse(items)
  return expandableIds
}

// State mapping utilities are in ./featureMappingStateUtils.ts
// All exports are re-exported via index.ts