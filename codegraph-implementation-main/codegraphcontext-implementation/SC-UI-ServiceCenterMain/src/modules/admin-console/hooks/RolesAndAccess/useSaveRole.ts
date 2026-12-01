import { useMemo, useCallback } from 'react'
import { FeatureTreeItem } from '../../model/featureMapping/featureMapping'
import { ActionItem, NewRoleInput, ActionUpdateEntryInput } from 'src/shared/services/appconfig/api.models'
import { useAddNewRole as useAddNewRoleMutation } from 'src/shared/services/appconfig/FeatureMapping/useFeatureMapping'
import { convertLegacyStatusToActionItem } from '../../utils/featureMapping'
import { collectAllFeatureStates } from '../../utils/RolesAndAccess'

interface UseSaveRoleProps {
  selectedRole: string | null
  featureChanges: Map<string, ActionItem>
  finalFeatures: FeatureTreeItem[]
  searchQuery: string
}

export function useSaveRole({ 
  selectedRole, 
  featureChanges, 
  finalFeatures,
  searchQuery
}: UseSaveRoleProps) {
  
  // API mutation for saving new role
  const [addNewRoleMutation, { loading: saveLoading, error: saveError }] = useAddNewRoleMutation()

  // Apply search filtering to finalFeatures (which includes local changes)
  const searchFilteredFeatures = useMemo(() => {
    if (!searchQuery || searchQuery.trim() === '') {
      return finalFeatures
    }
    
    // Simple recursive filter function
    const filterFeatures = (features: FeatureTreeItem[]): FeatureTreeItem[] => {
      return features.reduce((filtered: FeatureTreeItem[], feature) => {
        const matchesSearch = feature.name.toLowerCase().includes(searchQuery.toLowerCase().trim())
        const filteredChildren = filterFeatures(feature.children)
        
        // Include if feature name matches OR if any children match
        if (matchesSearch || filteredChildren.length > 0) {
          filtered.push({
            ...feature,
            children: filteredChildren
          })
        }
        
        return filtered
      }, [])
    }
    
    return filterFeatures(finalFeatures)
  }, [finalFeatures, searchQuery])

  // Save new role function
  const saveNewRole = useCallback(async (roleData: {
    roleName: string;
    roleDescription: string;
    copyFromRole?: string;
  }) => {
    try {
      // Use the service function to collect all feature states
      const actionEntries = collectAllFeatureStates(finalFeatures, featureChanges, selectedRole)
      
      // Prepare API payload based on scenario
      const newRoleInput: NewRoleInput = {
        role: selectedRole || '', // Empty for scenario 2 (new role from scratch)
        newRole: roleData.roleName,
        newRoleDetails: roleData.roleDescription,
        actionEntries: actionEntries
      }

      // Call API mutation
      const result = await addNewRoleMutation({
        variables: {
          input: newRoleInput
        }
      })

      // Check for GraphQL-level errors (not thrown, so catch won't handle them)
      if (result.errors && result.errors.length > 0) {
        return { success: false, error: result.errors[0] }
      }

      if (!result.data) {
        return { success: false, error: new Error('No data returned from server') }
      }

      return { success: true, data: result.data }

    } catch (error) {
      return { success: false, error }
    }
  }, [selectedRole, featureChanges, finalFeatures, addNewRoleMutation])

  const getChangedFeatures = useCallback(() => {
    const changes = Array.from(featureChanges.entries()).map(([featureId, action]) => ({
      featureId,
      action
    }))
    return changes
  }, [featureChanges])

  return {
    searchFilteredFeatures,
    saveNewRole,
    saveLoading,
    saveError,
    getChangedFeatures
  }
}