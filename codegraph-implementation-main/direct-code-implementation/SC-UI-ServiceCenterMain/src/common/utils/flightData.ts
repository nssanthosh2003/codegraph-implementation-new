/**
 * Flight Data Utility Functions
 * 
 * Dedicated utilities for managing flight data clearing and state management
 * based on the isNewSearch flag from global store.
 * 
 * Handles data from:
 * - flightData.models.ts structures (FlightsData, FlightSegments, etc.)
 * - flights.models.ts structures (Offers, Connection, FarecardsData, etc.)
 */

import { useGlobalStore } from '@/common/store/store/globalStore';
import type { Connection, Offers } from '@/common/models/flights.models';
import type { FlightsData } from '@/common/models/flights.models';

/**
 * Main flight data clearing function based on isNewSearch flag
 * 
 * This is the primary function to call when you want to check and clear
 * flight data based on the isNewSearch flag from the global store.
 * 
 * @returns Promise<boolean> indicating if clearing was performed and successful
 */
export async function clearFlightDataOnNewSearch(): Promise<boolean> {
  try {
    const state = useGlobalStore.getState();
    if (!state.isNewSearch) {
      return false;
    }
    // Perform the clearing operations
    const clearingResult = await performFlightDataClearing();
    
    if (clearingResult) {
      // Reset isNewSearch flag after successful clearing
      state.setIsNewSearch(false);
      return true;
    } else {
      return false;
    }
    
  } catch (error) {
    return false;
  }
}

/**
 * Perform actual flight data clearing operations
 * 
 * Clears all data structures from both flight models:
 * - flights.models.ts: Offers, Connection, FarecardsData, etc.
 * - flightData.models.ts: FlightsData, FlightSegments, etc.
 * 
 * @returns Promise<boolean> indicating if clearing was successful
 */
async function performFlightDataClearing(): Promise<boolean> {
  try {
    const {
      clearConnections,       // Clear Connection[] from flights.models.ts
      clearPassengers,        // Clear passenger data 
      clearFlightData,        // Clear FlightsData[] from flightData.models.ts
      clearConfirmedSeat,     // Clear seat confirmations
      setFlightOffers         // Clear Offers from flights.models.ts
    } = useGlobalStore.getState();
    // Clear flights.models.ts structures
    clearConnections();                    // Clears Connection[]
    setFlightOffers(null);                // Clears Offers | null
    // Clear flightData.models.ts structures  
    clearFlightData();                     // Clears FlightsData[] | null
    // Clear related data
    clearPassengers();                     // Clear passenger data
    clearConfirmedSeat();                  // Clear seat confirmations
    return true;
    
  } catch (error) {
    return false;
  }
}

/**
 * Check if any flight data exists in the store
 * 
 * @returns Object with detailed information about existing flight data
 */
export function checkExistingFlightData() {
  const state = useGlobalStore.getState();
  
  const dataStatus = {
    // flights.models.ts related data
    connections: {
      exists: !!(state.connections && state.connections.length > 0),
      count: state.connections?.length || 0,
      data: state.connections || []
    },
    offers: {
      exists: !!state.flightOffers,
      data: state.flightOffers
    },
    
    // flightData.models.ts related data
    flightSegments: {
      exists: !!(state.flightData && state.flightData.length > 0),
      count: state.flightData?.length || 0,
      data: state.flightData || []
    },
    
    // Related data
    passengers: {
      exists: !!(state.passengers && state.passengers.length > 0),
      count: state.passengers?.length || 0
    },
    confirmedSeats: {
      exists: !!(state.ConfirmedSeats?.Seat?.length),
      count: state.ConfirmedSeats?.Seat?.length || 0
    },
    
    // Search state
    searchState: {
      isNewSearch: state.isNewSearch,
      needsClearing: state.isNewSearch
    }
  };
  
  return dataStatus;
}

/**
 * Get isNewSearch value from global store
 * 
 * @returns boolean indicating if new search is in progress
 */
export function getIsNewSearchValue(): boolean {
  const state = useGlobalStore.getState();
  return state.isNewSearch;
}

/**
 * Set isNewSearch value in global store
 * 
 * @param value - boolean value to set for isNewSearch
 */
export function setIsNewSearchValue(value: boolean): void {
  const { setIsNewSearch } = useGlobalStore.getState();
  setIsNewSearch(value);
}

/**
 * Force clear all flight data without checking isNewSearch flag
 * 
 * Use this when you need to manually clear flight data regardless of search state
 * 
 * @returns Promise<boolean> indicating if clearing was successful
 */
export async function forceCloseAllFlightData(): Promise<boolean> {
  try {
    const clearingResult = await performFlightDataClearing();
    
    if (clearingResult) {
      // Reset isNewSearch to false
      setIsNewSearchValue(false);
      return true;
    } else {
      return false;
    }
    
  } catch (error) {
    return false;
  }
}

/**
 * Log current flight data state for debugging
 * 
 * @param context - Context string to identify when this logging occurred
 */
/**
 * Validate flight data clearing requirements
 * 
 * @returns Object with validation results
 */
export function validateFlightDataClearingRequirements() {
  const state = useGlobalStore.getState();
  const dataExists = checkExistingFlightData();
  
  return {
    isNewSearchActive: state.isNewSearch,
    hasDataToClearing: (
      dataExists.connections.exists ||
      dataExists.offers.exists ||
      dataExists.flightSegments.exists ||
      dataExists.passengers.exists ||
      dataExists.confirmedSeats.exists
    ),
    shouldPerformClearing: state.isNewSearch && (
      dataExists.connections.exists ||
      dataExists.offers.exists ||
      dataExists.flightSegments.exists ||
      dataExists.passengers.exists ||
      dataExists.confirmedSeats.exists
    ),
    summary: {
      message: state.isNewSearch 
        ? 'New search detected - clearing required'
        : 'No new search - clearing not needed',
      action: state.isNewSearch ? 'CLEAR_DATA' : 'NO_ACTION'
    }
  };
}

/**
 * Auto-clear flight data if conditions are met
 * 
 * Convenience function that checks conditions and clears data automatically
 * 
 * @returns Promise<boolean> indicating if auto-clearing was performed
 */
export async function autoCloseFlightDataIfNeeded(): Promise<boolean> {
  const validation = validateFlightDataClearingRequirements();
  
  if (validation.shouldPerformClearing) {
   return await clearFlightDataOnNewSearch();
  } else {
    return false;
  }
}