"use client"
import React from 'react'
import { Icon } from '@nevioservicecenter/design-system'
import { FeatureTreeItem, ColumnConfig, TableMode } from 'src/shared/services/appconfig/types'
import { FeatureGroup } from './FeatureGroup'
import * as styles from './FeatureTable.css'

interface FeatureTableProps {
  features: FeatureTreeItem[]
  columns: ColumnConfig[]
  mode: TableMode
  searchQuery?: string
  isLoading?: boolean
  expandedItems: Set<string>
  onExpandToggle: (itemId: string) => void
  onStatusChange: (itemId: string, field: string, value: any) => void
  readonly?: boolean
  roleCode?: string
  showExpandToggle?: boolean
}

export default function FeatureTable({
  features,
  columns,
  mode,
  searchQuery = '',
  isLoading = false,
  expandedItems,
  onExpandToggle,
  onStatusChange,
  readonly = false,
  roleCode = '',
  showExpandToggle = true
}: FeatureTableProps) {
  const [isExpandMode, setIsExpandMode] = React.useState(true)

  // Filter features based on search query
  const filteredFeatures = React.useMemo(() => {
    if (!searchQuery) return features

    const filterFeatures = (features: FeatureTreeItem[]): FeatureTreeItem[] => {
      return features.reduce((filtered: FeatureTreeItem[], feature) => {
        const matchesSearch = feature.name.toLowerCase().includes(searchQuery.toLowerCase())
        const filteredChildren = filterFeatures(feature.children)
        
        if (matchesSearch || filteredChildren.length > 0) {
          filtered.push({
            ...feature,
            children: filteredChildren
          })
        }
        
        return filtered
      }, [])
    }

    return filterFeatures(features)
  }, [features, searchQuery])

  // Handle expand/collapse all
  const handleToggleAll = () => {
    const expandableFeatures = filteredFeatures.filter(feature => feature.children.length > 0)
    
    if (isExpandMode) {
      // Expand all - add all expandable feature IDs to expanded set
      expandableFeatures.forEach(feature => {
        if (!expandedItems.has(feature.id)) {
          onExpandToggle(feature.id)
        }
      })
    } else {
      // Collapse all - remove all expanded items
      expandableFeatures.forEach(feature => {
        if (expandedItems.has(feature.id)) {
          onExpandToggle(feature.id)
        }
      })
    }
    
    setIsExpandMode(!isExpandMode)
  }

  return (
    <div className={styles.tableContainer}>
      {/* Table Header */}
      <div className={styles.tableHeader}>
        {showExpandToggle && (
          <div className={styles.enableHeader}>
            <div className={styles.headerIcon} onClick={handleToggleAll}>
              <Icon 
                variant={isExpandMode ? "expand" : "collapse"} 
                size="medium"
                width={16}
                height={16}
              />
            </div>
          </div>
        )}
        <div className={styles.featureNameHeader}>
          <span className={styles.headerText}>
            Feature Name
          </span>
        </div>
        {columns.map(column => (
          <div key={column.key} className={styles.columnHeader} style={{ width: column.width }}>
            <span className={styles.headerText}>
              {column.header}
            </span>
          </div>
        ))}
      </div>

      {/* Features List / Table Body */}
      <div className={styles.featuresContainer}>
        {isLoading ? (
          <div className={styles.loadingState}>
            <p>Loading features...</p>
          </div>
        ) : filteredFeatures.length === 0 ? (
          <div className={styles.emptyState}>
            <p className={styles.emptyText}>
              {searchQuery ? 'No features found matching your search.' : 'No features available.'}
            </p>
          </div>
        ) : (
          filteredFeatures.map(feature => (
            <FeatureGroup
              key={feature.id}
              feature={feature}
              onStatusChange={onStatusChange}
              expandedItems={expandedItems}
              onExpandToggle={onExpandToggle}
              readonly={readonly}
              role={roleCode}
              columns={columns}
              mode={mode}
            />
          ))
        )}
      </div>
    </div>
  )
}