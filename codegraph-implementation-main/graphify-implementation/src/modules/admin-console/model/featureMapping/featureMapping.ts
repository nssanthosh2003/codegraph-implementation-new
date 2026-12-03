/**
 * Feature Mapping UI Models and Types (V2)
 * Updated for the new GraphQL V2 API structure
 * Domain-specific models for admin console feature mapping functionality
 */

export interface FeatureMappingAction {
  __typename: string
  id: number
  status: 'ENABLE' | 'DISABLE' | 'READ_ONLY' | 'HIDDEN'
  description?: string
}

export interface FeatureMappingField {
  __typename: string
  fieldName: string
  uiId: string
  action: FeatureMappingAction
  fieldConfig?: Record<string, any>
}

export interface FeatureMappingComponent {
  __typename: string
  componentName: string
  uiId: string
  action: FeatureMappingAction
  fields?: Record<string, FeatureMappingField>
  fieldList?: FeatureMappingField[]
}

export interface FeatureMappingFeature {
  __typename: string
  featureName: string
  uiId: string
  action: FeatureMappingAction
  components?: Record<string, FeatureMappingComponent>
  componentList?: FeatureMappingComponent[]
}

export interface FeatureMappingData {
  __typename: string
  role?: string
  features?: Record<string, FeatureMappingFeature>
  featureList?: FeatureMappingFeature[]
}

export interface FeatureMappingResponse {
  data: {
    getDefaultFeatureMapping: FeatureMappingData
  }
}

export interface RoleFeatureMappingResponse {
  data: {
    getFeatureMapping: FeatureMappingData
  }
}

export interface AllRoleFeatureMappingResponse {
  data: {
    getRoleFeatureMappingEntirety: FeatureMappingData[]
  }
}

/**
 * UI representation of feature mapping items for tree display
 * Enhanced for V2 API with action status support
 */
export interface FeatureTreeItem {
  id: string
  name: string
  path: string
  status: 'ENABLE' | 'DISABLE' | 'READ_ONLY' | 'HIDDEN'
  originalAction?: string  // Store the original action from JSON ('required', 'enable', 'disable', etc.)
  permission?: string
  type: 'feature' | 'component' | 'subComponent' | 'field'
  children: FeatureTreeItem[]
  depth: number
  uiId: string
  config?: Record<string, any>
  description?: string
  canMakeAction?: boolean
}

/**
 * Enhanced props for feature mapping components with V2 support
 */
export interface FeatureItemProps {
  item: FeatureTreeItem
  onStatusChange: (id: string, status: 'ENABLE' | 'DISABLE' | 'READ_ONLY' | 'HIDDEN') => void
  expandedItems: Set<string>
  onExpandToggle: (id: string) => void
  readonly?: boolean
  role?: string
}

export interface FeatureGroupProps {
  feature: FeatureTreeItem
  onStatusChange: (id: string, status: 'ENABLE' | 'DISABLE' | 'READ_ONLY' | 'HIDDEN') => void
  expandedItems: Set<string>
  onExpandToggle: (id: string) => void
  readonly?: boolean
  role?: string
}

/**
 * V2 Feature mapping utility types for transformation
 */
export interface FeatureMappingTransform {
  fromApiToTree: (apiData: FeatureMappingData) => FeatureTreeItem[]
  fromTreeToApi: (treeData: FeatureTreeItem[]) => Partial<FeatureMappingData>
  findItemByPath: (tree: FeatureTreeItem[], path: string) => FeatureTreeItem | null
  updateItemStatus: (tree: FeatureTreeItem[], path: string, status: string) => FeatureTreeItem[]
}

/**
 * V2 Feature mapping state management
 */
export interface FeatureMappingState {
  defaultMapping: FeatureMappingData | null
  roleMapping: FeatureMappingData | null
  allRoleMappings: FeatureMappingData[]
  currentRole?: string
  loading: boolean
  error: string | null
  treeData: FeatureTreeItem[]
  expandedItems: Set<string>
  selectedItem?: FeatureTreeItem
}

/**
 * V2 Feature mapping actions
 */
export interface FeatureMappingActions {
  fetchDefaultMapping: () => Promise<void>
  fetchRoleMapping: (role?: string) => Promise<void>
  fetchAllRoleMappings: () => Promise<void>
  updateFeatureStatus: (featureName: string, status: string, role?: string) => Promise<void>
  updateComponentStatus: (featureName: string, componentName: string, status: string, role?: string) => Promise<void>
  updateFieldStatus: (featureName: string, componentName: string, fieldName: string, status: string, role?: string) => Promise<void>
  setExpandedItems: (items: Set<string>) => void
  setSelectedItem: (item: FeatureTreeItem | undefined) => void
  resetState: () => void
}

/**
 * V2 Combined feature mapping store interface
 */
export interface FeatureMappingStore extends FeatureMappingState, FeatureMappingActions {}

// Legacy interfaces for backward compatibility (deprecated in V2)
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