/**
 * Flights Domain Utilities - Export all utility functions
 *
 * Centralized exports for all flight-related utility functions
 * Used by flight search, results, and booking processes
 */

// Main flight data processing functions
export {
  processFlightSearchData,
  createConnectionsArray,
  executeSecondShopOfferAPICall,
  updateConnectionResponse,
  storeApiResponseInConnections,
  buildRequestForBound,
} from "./flightData";

// Date utility functions
export * from "./date-utils";

// Flight tooltip utility functions
export * from "./flight-tooltip-utils";
export * from "./flight-leg-utils";

// Filter operations and utilities
export * from "./filter-operations";

// Response mapping utilities
export * from "./response-mapper";
export * from "./flightSearchResponseMapper";

// Test IDs for testing
export * from "./data-testids";

// Price calculation utilities
export * from "./price-processor";

// UI data extraction utilities
export {
  getFlightResultRowsCount,
  getConnectionRoute,
  getCabinColumns,
  getPriceForFlightAndCabin,
  getPricesForFlight,
  getSeatsLeftForFlight,
  getAllCabinSKUsForFlight,
  getFormattedSKUPrice,
  getFlightDuration,
  getFormattedRoute,
  getStopsInfo,
} from "./ui-data-extractor";

// Checkout data processing utilities
export {
  extractCheckoutId,
  determineSecureFlightStatus,
  processCheckoutResponse,
  validateCheckoutResponse,
  debugCheckoutResponse,
} from "./checkout-data-utils";

// Flight tooltip data mapping utilities
export { mapToFlightTooltips } from "./flight-tooltip-mapper";
export * from "./tooltip-helpers";

// One-shot cart response processing utilities
export {
  processOneShotCartResponse,
  extractCheckoutData,
  updateGlobalStoreWithCart,
  validateCartResponse,
} from "./one-shot-cart-utils";

// Air connections transformation utilities
export {
  transformAirConnectionsToFlights,
  processAndStoreAirConnections,
  processOneShotCartWithAirConnections,
  getCurrentAirConnections,
} from "./air-connections-transformer";

// Farecard connection mapping utilities
export { mapFareCardToConnection } from "./farecard-connection-mapper";

// Connection state management utilities
export {
  getConnectionButtonStates,
  getActiveConnectionData,
  handleConnectionButtonClick,
  updateConnectionsAfterContinue,
  shouldEnableNextConnection,
} from "./connection-state-manager";
export type { ConnectionButtonState } from "./connection-state-manager";
