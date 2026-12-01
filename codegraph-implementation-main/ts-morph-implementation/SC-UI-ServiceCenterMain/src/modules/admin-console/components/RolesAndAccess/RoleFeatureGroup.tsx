import React from 'react'
import { RoleFeature } from '../../utils/RolesAndAccess'
import { FeatureTreeItem } from '../../model/featureMapping/featureMapping'
import { RoleFeatureItem } from './RoleFeatureItem'
import * as styles from './RoleFeatureGroup.css'

interface RoleFeatureGroupProps {
  feature: RoleFeature | FeatureTreeItem // Support both types for compatibility
  onActionChange: (id: string, action: 'show' | 'disable', checked: boolean) => void
  expandedItems: Set<string>
  onExpandToggle: (id: string) => void
  readonly?: boolean
}

export function RoleFeatureGroup({
  feature,
  onActionChange,
  expandedItems,
  onExpandToggle,
  readonly = false
}: RoleFeatureGroupProps) {
  const isExpanded = expandedItems.has(feature.id)
  
  return (
    <div className={styles.groupContainer}>
      <RoleFeatureItem
        item={feature}
        onActionChange={onActionChange}
        expandedItems={expandedItems}
        onExpandToggle={onExpandToggle}
        readonly={readonly}
      />
      
      {isExpanded && feature.children.length > 0 && (
        <div className={styles.childrenContainer}>
          {feature.children.map(child => (
            <RoleFeatureGroup
              key={child.id}
              feature={child}
              onActionChange={onActionChange}
              expandedItems={expandedItems}
              onExpandToggle={onExpandToggle}
              readonly={readonly}
            />
          ))}
        </div>
      )}
    </div>
  )
}