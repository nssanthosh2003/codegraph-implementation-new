import React from 'react'
import { FeatureGroupProps } from '../../model/featureMapping/featureMapping'
import { ColumnConfig, TableMode } from 'src/shared/services/appconfig/types'
import { FeatureItem } from './FeatureItem'
import * as styles from './FeatureGroup.css'

interface ExtendedFeatureGroupProps extends Omit<FeatureGroupProps, 'onStatusChange'> {
  onActionChange: (id: string, action: 'show' | 'disable' | 'required', checked: boolean) => void
  mode?: TableMode
}

export function FeatureGroup({
  feature,
  onActionChange,
  expandedItems,
  onExpandToggle,
  readonly = false,
  role,
  mode
}: ExtendedFeatureGroupProps) {
  const isExpanded = expandedItems.has(feature.id)
  
  return (
    <div className={styles.groupContainer}>
      <FeatureItem
        item={feature}
        onActionChange={onActionChange}
        expandedItems={expandedItems}
        onExpandToggle={onExpandToggle}
        readonly={readonly}
        role={role}
        mode={mode}
      />
      
      {isExpanded && feature.children.length > 0 && (
        <div className={styles.childrenContainer}>
          {feature.children.map(child => (
            <FeatureGroup
              key={child.id}
              feature={child}
              onActionChange={onActionChange}
              expandedItems={expandedItems}
              onExpandToggle={onExpandToggle}
              readonly={readonly}
              role={role}
              mode={mode}
            />
          ))}
        </div>
      )}
    </div>
  )
}