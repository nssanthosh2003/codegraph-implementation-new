import { useGlobalStore } from '../../common/store/globalStore'

/**
 * Simple hook to access feature mapping functionality
 */
export function useFeatureMapping() {
  const { 
    featureMapping, 
    isFeatureMappingLoaded, 
    setFeatureMapping, 
    loadFeatureMapping 
  } = useGlobalStore(state => ({
    featureMapping: state.featureMapping,
    isFeatureMappingLoaded: state.isFeatureMappingLoaded,
    setFeatureMapping: state.setFeatureMapping,
    loadFeatureMapping: state.loadFeatureMapping
  }))

  return {
    featureMapping,
    isLoaded: isFeatureMappingLoaded,
    loadFeatureMapping,
    setFeatureMapping
  }
}

/**
 * Initialize feature mapping. Pass the logged-in user's role for role-specific permissions.
 */
export async function initializeFeatureMapping(role?: string) {
  const { loadFeatureMapping } = useGlobalStore.getState()
  
  try {
    await loadFeatureMapping(role || '')
  } catch (error) {
  }
}