import { useGlobalStore } from "@/common/store/store/globalStore";

/**
 * Handle new search button click
 * Sets isNewSearch to true and shows confirmation alert
 */
export function handleNewSearch(): void {
  const globalStore = useGlobalStore.getState();

  // Reset search state for new search
  globalStore.setIsNewSearch(true);

  // Clear any previously stored data if needed
  globalStore.clearConnections();
  globalStore.clearPassengers();
}

/**
 * Handle modify search button click
 * Sets isNewSearch to false and shows confirmation alert
 */
export function handleModifySearch(): void {
  const globalStore = useGlobalStore.getState();

  // Set to modify mode - preserving existing search data
  globalStore.setIsNewSearch(false);
}

/**
 * Get current search state
 * Returns whether the user is in new search mode
 */
export function getSearchState(): {
  isNewSearch: boolean;
  checkoutId: string | null;
  isSecureFlight: boolean;
} {
  const globalStore = useGlobalStore.getState();

  return {
    isNewSearch: globalStore.isNewSearch,
    checkoutId: globalStore.checkoutId,
    isSecureFlight: globalStore.isSecureFlight,
  };
}

/**
 * Reset all search related data
 * Use when starting completely fresh search
 */
export function resetSearchData(): void {
  const globalStore = useGlobalStore.getState();

  globalStore.setIsNewSearch(true);
  globalStore.clearConnections();
  globalStore.clearPassengers();
  globalStore.setCheckoutId("");
}

/**
 * Initialize search state on app load
 * Sets default state values
 */
export function initializeSearchState(): void {
  const globalStore = useGlobalStore.getState();

  // Start with new search mode by default
  globalStore.setIsNewSearch(true);
}
