import { useRoleSelection } from './useRoleSelection'
import { useFeatureToggle } from './useFeatureToggle'
import { useSaveRole } from './useSaveRole'

export function useAddNewRole() {
  const roleSelection = useRoleSelection()
  
  const featureToggle = useFeatureToggle({
    features: roleSelection.features,
    selectedRole: roleSelection.selectedRole,
    featureChanges: roleSelection.featureChanges,
    setFeatureChanges: roleSelection.setFeatureChanges
  })
  
  const saveRole = useSaveRole({
    selectedRole: roleSelection.selectedRole,
    featureChanges: roleSelection.featureChanges,
    finalFeatures: featureToggle.finalFeatures,
    searchQuery: roleSelection.searchQuery
  })

  return {
    // Role selection functionality
    selectedRole: roleSelection.selectedRole,
    availableRoles: roleSelection.availableRoles,
    switchToRole: roleSelection.switchToRole,
    switchToDefault: roleSelection.switchToDefault,
    resetState: roleSelection.resetState,
    clearChanges: roleSelection.clearChanges,
    
    // Search functionality
    searchQuery: roleSelection.searchQuery,
    setSearchQuery: roleSelection.setSearchQuery,
    
    // Feature toggle functionality
    features: saveRole.searchFilteredFeatures,
    toggleFeatureState: featureToggle.toggleFeatureState,
    expandedItems: roleSelection.expandedItems,
    toggleExpanded: roleSelection.toggleExpanded,
    
    // Save functionality
    saveNewRole: saveRole.saveNewRole,
    getChangedFeatures: saveRole.getChangedFeatures,
    
    // Loading and error states
    loading: roleSelection.loading,
    error: roleSelection.error,
    saveLoading: saveRole.saveLoading,
    saveError: saveRole.saveError,
    hasUnsavedChanges: roleSelection.hasUnsavedChanges
  }
}