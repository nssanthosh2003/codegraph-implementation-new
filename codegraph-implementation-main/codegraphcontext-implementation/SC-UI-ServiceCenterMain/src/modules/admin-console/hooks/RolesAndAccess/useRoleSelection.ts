import { useState, useMemo, useCallback, useEffect } from 'react'
import { useGetRoleFeatureMapping } from 'src/shared/services/appconfig/FeatureMapping/useFeatureMapping'
import { useFeatureMapping } from '../featureMapping/useFeatureMapping'
import { FeatureTreeItem } from '../../model/featureMapping/featureMapping'
import { ActionItem } from 'src/shared/services/appconfig/api.models'
import {
  mapBackendToFrontend,
  convertLegacyStatusToActionItem
} from '../../utils/featureMapping'

export function useRoleSelection() {
  const [selectedRole, setSelectedRole] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [featureChanges, setFeatureChanges] = useState<Map<string, ActionItem>>(new Map())

  // Reset state when component mounts (when navigating back to Add New Role)
  useEffect(() => {
    setSelectedRole(null)
    setSearchQuery('')
    setFeatureChanges(new Map())
  }, []) // Empty dependency array - runs only on mount

  // Get all available roles for dropdown
  const { data: allRolesData, loading: allRolesLoading, error: allRolesError } = useGetRoleFeatureMapping({
    isAdminPanelRequest: true,
    withDefaultRulesApplied: false
  })

  // Use the proper FeatureMapping hook for feature hierarchy
  const {
    features,
    filteredFeatures,
    searchQuery: featureMappingSearchQuery,
    expandedItems,
    isLoading: featureMappingLoading,
    error: featureMappingError,
    hasUnsavedChanges,
    setSearchQuery: setFeatureMappingSearchQuery,
    toggleFeatureByAction,
    toggleExpanded,
    refetch
  } = useFeatureMapping({ 
    roleCode: selectedRole || undefined,
    mode: 'new-role-creation'
  })

  // Available roles for dropdown (simple list like Phase 2)
  const availableRoles = useMemo(() => {
    if (!allRolesData?.getRoleFeatureMappingV2?.featureMapping) return []
    return allRolesData.getRoleFeatureMappingV2.featureMapping.map(mapping => ({
      id: mapping.role,
      name: mapping.role
    }))
  }, [allRolesData])

  const switchToRole = useCallback((roleId: string) => {
    setSelectedRole(roleId)
    // Clear previous changes when switching roles to avoid conflicts
    setFeatureChanges(new Map())
  }, [])

  const switchToDefault = useCallback(() => {
    setSelectedRole(null)
    // Clear changes when switching to default
    setFeatureChanges(new Map())
  }, [])

  // Complete reset function for manual use
  const resetState = useCallback(() => {
    setSelectedRole(null)
    setSearchQuery('')
    setFeatureMappingSearchQuery('')
    setFeatureChanges(new Map())
  }, [setFeatureMappingSearchQuery])

  // Sync search queries
  const handleSearchQuery = useCallback((query: string) => {
    setSearchQuery(query)
    setFeatureMappingSearchQuery(query)
  }, [setFeatureMappingSearchQuery])

  return {
    selectedRole,
    searchQuery,
    featureChanges,
    setFeatureChanges,
    availableRoles,
    features,
    expandedItems,
    loading: allRolesLoading || featureMappingLoading,
    error: allRolesError || featureMappingError,
    hasUnsavedChanges,
    setSearchQuery: handleSearchQuery,
    toggleExpanded,
    switchToRole,
    switchToDefault,
    resetState,
    clearChanges: () => {
      setSearchQuery('')
      setFeatureMappingSearchQuery('')
      setFeatureChanges(new Map())
    }
  }
}