/**
 * Feature Mapping UI Models and Types
 * Used for representing the hierarchical feature mapping data structure
 * from featureMapping.json
 */

export interface Action {
  __typename: string
  id: number
  action: string
  description: string
}

export interface ChildrenType {
  __typename: string
  id: number
  description: string
  typeName: 'component' | 'field'
}

export interface Children {
  __typename: string
  id: string
  name: string
  path: string
  action: Action
  type: ChildrenType
  childrenIds: string[]
}

export interface Feature {
  featureName: string
  action: Action
  children: Record<string, Children>
}

export interface FeatureMappingData {
  role: string | null
  feature: Feature[]
}

export interface FeatureMappingResponse {
  data: {
    getDefaultFeatureMappingV2: FeatureMappingData
  }
}

/**
 * UI representation of feature mapping items for tree display
 */
export interface FeatureTreeItem {
  id: string
  name: string
  path: string
  enabled: boolean
  type: 'feature' | 'component' | 'field'
  children: FeatureTreeItem[]
  depth: number
}

/**
 * Props for feature mapping components
 */
export interface FeatureItemProps {
  item: FeatureTreeItem
  onToggle: (id: string, enabled: boolean) => void
  expandedItems: Set<string>
  onExpandToggle: (id: string) => void
}

export interface FeatureGroupProps {
  feature: FeatureTreeItem
  onToggle: (id: string, enabled: boolean) => void
  expandedItems: Set<string>
  onExpandToggle: (id: string) => void
}