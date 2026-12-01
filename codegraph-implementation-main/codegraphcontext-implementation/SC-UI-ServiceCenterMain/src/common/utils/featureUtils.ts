/**
 * Utility functions for dynamic feature management
 * Provides helpers to get current feature UI_ID dynamically from global store
 */

import { useGlobalStore } from '@/common/store/globalStore'
import UI_KEY_Translation from '../../ui-key-translation.json'

/**
 * Gets the current feature UI_ID based on the current feature state in global store
 * @returns The UI_ID for the currently selected feature (primebooking-feature or groupbooking-feature)
 */
export function getCurrentFeatureUIID(): string {
  const currentFeature = useGlobalStore.getState().currentFeature
  return UI_KEY_Translation.features[currentFeature]
}

/**
 * Hook to get the current feature UI_ID with automatic re-rendering when the feature changes
 * @returns The UI_ID for the currently selected feature that updates when store changes
 */
export function useCurrentFeatureUIID(): string {
  const currentFeature = useGlobalStore(state => state.currentFeature)
  return UI_KEY_Translation.features[currentFeature]
}

/**
 * Gets the current feature key (primeBooking-feature or groupBooking-feature)
 * @returns The current feature key from the global store
 */
export function getCurrentFeature(): 'createOrder' | 'groupOrder' | 'manageOrder' {
  return useGlobalStore.getState().currentFeature
}

/**
 * Hook to get the current feature key with automatic re-rendering
 * @returns The current feature key that updates when store changes
 */
export function useCurrentFeature(): 'createOrder' | 'groupOrder' | 'manageOrder' {
  return useGlobalStore(state => state.currentFeature)
}