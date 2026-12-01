/**
 * Global Store Utility Functions
 * 
 * Utility functions for managing and working with global store data
 * Following the project's architectural guidelines for clean separation
 */

import { useGlobalStore } from '@/common/store/store/globalStore';
import { clearFlightDataOnNewSearch, forceCloseAllFlightData } from './flightData';

/**
 * Validate checkout data before setting in store
 * 
 * @param checkoutId - The checkout ID to validate
 * @param isSecureFlight - The secure flight status to validate
 * @returns boolean indicating if data is valid
 */
export function validateCheckoutData(checkoutId: string, isSecureFlight: boolean): boolean {
  // Check if checkoutId is a valid non-empty string
  if (typeof checkoutId !== 'string' || checkoutId.trim() === '') {
    return false;
  }

  // Check if isSecureFlight is a valid boolean
  if (typeof isSecureFlight !== 'boolean') {
    return false;
  }

  return true;
}

/**
 * Get current global store state (utility for debugging)
 * 
 * @returns Current global store state
 */
export function getCurrentGlobalStoreState() {
  const state = useGlobalStore.getState();
  return state;
}

/**
 * Check if checkout data exists in global store
 * 
 * @returns boolean indicating if checkout data is available
 */
export function hasCheckoutDataInStore(): boolean {
  const state = useGlobalStore.getState();
  const hasData = !!(state.checkoutId && state.checkoutId !== '');
  
  return hasData;
}

/**
 * Format checkout data for display purposes
 * 
 * @param checkoutId - The checkout ID
 * @param isSecureFlight - The secure flight status
 * @returns Formatted string for display
 */
export function formatCheckoutDataForDisplay(checkoutId: string | null, isSecureFlight: boolean): string {
  if (!checkoutId) {
    return 'No checkout data available';
  }

  return `Checkout ID: ${checkoutId} | Secure Flight: ${isSecureFlight ? 'Required' : 'Not Required'}`;
}

/**
 * Create a summary object of the checkout data
 * 
 * @param checkoutId - The checkout ID
 * @param isSecureFlight - The secure flight status
 * @returns Summary object
 */
export function createCheckoutDataSummary(checkoutId: string | null, isSecureFlight: boolean) {
  return {
    checkoutId,
    isSecureFlight,
    hasCheckoutId: !!checkoutId,
    securityStatus: isSecureFlight ? 'Secure Flight Required' : 'Standard Flight',
    displayText: formatCheckoutDataForDisplay(checkoutId, isSecureFlight),
    timestamp: new Date().toISOString()
  };
}

/**
 * Update global store with validation and logging
 * 
 * @param checkoutId - The checkout ID to set
 * @param isSecureFlight - The secure flight status to set
 * @returns boolean indicating if update was successful
 */
export function updateGlobalStoreWithValidation(checkoutId: string, isSecureFlight: boolean): boolean {
  // Validate data before updating
  if (!validateCheckoutData(checkoutId, isSecureFlight)) {
    return false;
  }

  try {
    // Get the store actions
    const { setCheckoutData } = useGlobalStore.getState();

    // Update the store
    setCheckoutData(checkoutId, isSecureFlight);

    return true;
  } catch (error) {
    return false;
  }
}

/**
 * Reset global store with logging
 * 
 * @returns boolean indicating if reset was successful
 */
export function resetGlobalStoreWithLogging(): boolean {
  try {
    // Note: resetStore function was removed from global store
    return false;
  } catch (error) {
    return false;
  }
}

/**
 * Clear flight data based on isNewSearch flag from global store
 * 
 * This function reads the isNewSearch value and clears all flight-related data
 * when a new search is initiated. It clears data from flightData.models.ts and 
 * flights.models.ts structures.
 * 
 * @returns Promise<boolean> indicating if flight data was cleared successfully
 */
export async function clearFlightDataBasedOnNewSearch(): Promise<boolean> {
  try {
    // Use the dedicated flight data utility for clearing
    const result = await clearFlightDataOnNewSearch();
    
    return result ? true : false;
  } catch (error) {
    console.error('❌ GLOBAL-STORE-UTILS: Error during flight data clearing:', error);
    return false;
  }
}

/**
 * Force clear all flight data regardless of isNewSearch flag
 * 
 * This function forcefully clears all flight-related data without checking
 * the isNewSearch flag. Use this when you need to manually reset flight data.
 * 
 * @returns Promise<boolean> indicating if flight data was cleared successfully
 */
export async function forceClearAllFlightData(): Promise<boolean> {
  try {
    // Use the dedicated flight data utility for force clearing
    const result = await forceCloseAllFlightData();
    
    return result ? true : false;
  } catch (error) {
    console.error('❌ GLOBAL-STORE-UTILS: Force clear failed');
    return false;
  }
}
  } catch (error) {
    console.error('❌ GLOBAL-STORE-UTILS: Error during force clear:', error);
    return false;
  }
}

/**
 * Check if flight data exists in the global store
 * 
 * This function checks if any flight-related data exists in the store,
 * useful for determining if clearing is needed.
 * 
 * @returns object with boolean flags indicating what data exists
 */
export function checkFlightDataExists() {
  const state = useGlobalStore.getState();
  
  return {
    hasConnections: state.connections && state.connections.length > 0,
    hasFlightOffers: !!state.flightOffers,
    hasFlightData: !!state.flightData,
    hasPassengers: state.passengers && state.passengers.length > 0,
    hasConfirmedSeats: !!state.ConfirmedSeats?.Seat?.length, 
    isNewSearch: state.isNewSearch,
    needsClearing: state.isNewSearch && (
      (state.connections && state.connections.length > 0) ||
      !!state.flightOffers ||
      !!state.flightData ||
      (state.passengers && state.passengers.length > 0) ||
      !!state.ConfirmedSeats?.Seat?.length
    )
  };
}

/**
 * Get flight data summary for debugging purposes
 * 
 * @returns Summary object containing flight data status and counts
 */
export function getFlightDataSummary() {
  const state = useGlobalStore.getState();
  
  return {
    isNewSearch: state.isNewSearch,
    connectionsCount: state.connections?.length || 0,
    hasFlightOffers: !!state.flightOffers,
    flightDataCount: state.flightData?.length || 0,
    passengersCount: state.passengers?.length || 0,
    confirmedSeatsCount: state.ConfirmedSeats?.Seat?.length || 0,
    checkoutId: state.checkoutId,
    isSecureFlight: state.isSecureFlight,
    timestamp: new Date().toISOString()
  };
}