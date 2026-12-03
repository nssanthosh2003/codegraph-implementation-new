import { useMemo, useCallback } from 'react'
import { FeatureTreeItem } from '../../model/featureMapping/featureMapping'
import { ActionItem } from 'src/shared/services/appconfig/api.models'
import {
  mapBackendToFrontend,
  convertLegacyStatusToActionItem
} from '../../utils/featureMapping'

interface UseFeatureToggleProps {
  features: FeatureTreeItem[]
  selectedRole: string | null
  featureChanges: Map<string, ActionItem>
  setFeatureChanges: React.Dispatch<React.SetStateAction<Map<string, ActionItem>>>
}

export function useFeatureToggle({ 
  features, 
  selectedRole, 
  featureChanges, 
  setFeatureChanges 
}: UseFeatureToggleProps) {
  
  // Apply local changes to features
  const finalFeatures = useMemo(() => {
    let baseFeatures: FeatureTreeItem[]
    
    if (selectedRole) {
      // Role selected - start with role's actual features
      baseFeatures = features
    } else {
      // No role selected - start with all features as unchecked
      const overrideToUnchecked = (items: FeatureTreeItem[]): FeatureTreeItem[] => {
        return items.map(item => ({
          ...item,
          status: 'HIDDEN' as const,
          originalAction: 'hide',
          children: overrideToUnchecked(item.children)
        }))
      }
      baseFeatures = overrideToUnchecked(features)
    }
    
    // Apply local changes on top of base features
    const applyChanges = (items: FeatureTreeItem[]): FeatureTreeItem[] => {
      return items.map(item => {
        const change = featureChanges.get(item.id)
        if (change !== undefined) {
          // Convert ActionItem back to status/originalAction for display
          let newStatus: "ENABLE" | "DISABLE" | "READ_ONLY" | "HIDDEN"
          let newOriginalAction: string
          
          switch (change) {
            case ActionItem.Show:
              newStatus = 'ENABLE'
              newOriginalAction = 'show'
              break
            case ActionItem.Disable:
              newStatus = 'DISABLE'
              newOriginalAction = 'disable'
              break
            case ActionItem.Hide:
            default:
              newStatus = 'HIDDEN'
              newOriginalAction = 'hide'
              break
          }
          
          return {
            ...item,
            status: newStatus,
            originalAction: newOriginalAction,
            children: applyChanges(item.children) // Still process children for nested changes
          }
        }
        // Only apply changes to children, don't modify this item
        return {
          ...item,
          children: applyChanges(item.children) // Process children independently
        }
      })
    }
    
    const finalResult = applyChanges(baseFeatures)
    return finalResult
  }, [features, selectedRole, featureChanges])

  // Handle feature state toggle for Add New Role (Show/Disable mapping)
  const toggleFeatureState = useCallback(
    (featureId: string, action: 'show' | 'disable', checked: boolean, cascadeToChildren = false) => {
      // Find the feature from base features (not finalFeatures to avoid circular dependency)
      const findFeatureById = (items: FeatureTreeItem[], targetId: string): FeatureTreeItem | null => {
        for (const item of items) {
          if (item.id === targetId) return item
          const found = findFeatureById(item.children, targetId)
          if (found) return found
        }
        return null
      }

      // Collect all descendants of a feature
      const collectDescendants = (item: FeatureTreeItem): FeatureTreeItem[] => {
        if (item.children.length === 0) {
          return []
        }
        return item.children.flatMap((child) => [
          child,
          ...collectDescendants(child),
        ])
      }

      const baseFeature = findFeatureById(features, featureId)
      if (!baseFeature) {
        return
      }

      // Use functional update to access current featureChanges without dependency
      setFeatureChanges(currentFeatureChanges => {      
        // Get the current state - either from changes or base feature
        let currentFeature = baseFeature
        const existingChange = currentFeatureChanges.get(featureId)
        
        if (existingChange !== undefined) {
          // Use the changed state
          let status: "ENABLE" | "DISABLE" | "READ_ONLY" | "HIDDEN"
          let originalAction: string
          
          switch (existingChange) {
            case ActionItem.Enable:
              status = 'ENABLE'
              originalAction = 'show'
              break
            case ActionItem.Disable:
              status = 'DISABLE'
              originalAction = 'disable'
              break
            case ActionItem.Hide:
            default:
              status = 'HIDDEN'
              originalAction = 'hide'
              break
          }
          
          currentFeature = { ...baseFeature, status, originalAction }
        } else if (!selectedRole) {
          // No role selected, use unchecked as base
          currentFeature = { ...baseFeature, status: 'HIDDEN', originalAction: 'hide' }
        }

        // Get current checkbox states from the current feature
        const currentActionItem = convertLegacyStatusToActionItem(currentFeature.status, currentFeature.originalAction)
        const currentStates = mapBackendToFrontend(currentActionItem, currentFeature.type)

        // Convert show/disable to show/disable only (no required)
        const currentShowDisableStates = {
          show: currentStates.show || currentStates.required, // If required is true, mark show as true
          disable: currentStates.disable
        }

        // Calculate new state based ONLY on the action being clicked
        let newStates = { ...currentShowDisableStates }
        newStates[action] = checked

        // MINIMAL auto-adjust logic - only when enabling disable without show
        if (action === 'disable' && checked && !newStates.show) {
          // If disable is checked but show is not, enable show (can't disable what's not shown)
          newStates.show = true
        }

        // Convert back to ActionItem for local state storage (using correct mapping)
        let actionItemValue: ActionItem
        if (newStates.show && newStates.disable) {
          actionItemValue = ActionItem.Disable // Show but disabled
        } else if (newStates.show && !newStates.disable) {
          actionItemValue = ActionItem.Show // Show and enabled (FIXED: was ActionItem.Enable)
        } else {
          actionItemValue = ActionItem.Hide // Not shown = hidden
        }

        // Update local state - ONLY for this specific feature
        const newChanges = new Map(currentFeatureChanges)
        newChanges.set(featureId, actionItemValue)

        // Cascade to descendants if requested
        if (cascadeToChildren) {
          const descendants = collectDescendants(baseFeature)
          descendants.forEach((descendant) => {
            newChanges.set(descendant.id, actionItemValue)
          })
        }
        
        return newChanges
      })
    },
    [features, selectedRole, setFeatureChanges]
  )

  return {
    finalFeatures,
    toggleFeatureState
  }
}