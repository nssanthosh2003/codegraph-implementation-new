import { useSeatMapStore } from '../store/seatmapsStore';

/**
 * Hook to manage seat map store resets for different scenarios
 * 
 * Usage examples:
 * - Call resetForNewSearch() when user performs a new flight search
 * - Call resetForModifiedSearch() when user modifies existing search parameters
 * - Call resetForOrderCreation() when order is being created/completed
 */
export const useSeatMapReset = () => {
  const { 
    resetStoreForNewSearch, 
    resetStoreForOrderCreation, 
    resetAllStoreData 
  } = useSeatMapStore();

  return {
    /**
     * Reset store when user performs a new search
     * Clears all data including cache since routes might be different
     */
    resetForNewSearch: () => {
      console.log('🔄 Triggering reset for new search');
      resetStoreForNewSearch();
    },

    /**
     * Reset store when user modifies existing search
     * Same as new search - clears everything
     */
    resetForModifiedSearch: () => {
      console.log('🔄 Triggering reset for modified search');
      resetStoreForNewSearch();
    },

    /**
     * Reset store when order is created/completed
     * Keeps seat map data but clears user selections
     */
    resetForOrderCreation: () => {
      console.log('🔄 Triggering reset for order creation');
      resetStoreForOrderCreation();
    },

    /**
     * Complete reset - use when navigating away from booking flow
     */
    resetAll: () => {
      console.log('🔄 Triggering complete reset');
      resetAllStoreData();
    }
  };
};