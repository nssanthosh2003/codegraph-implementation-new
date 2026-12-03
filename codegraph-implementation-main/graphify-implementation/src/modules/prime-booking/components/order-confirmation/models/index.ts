/**
 * API Mappers Index
 * 
 * Centralized exports for all API mapping functionality.
 * Provides easy access to all mappers and utilities.
 */

// Main orchestrator
export { 
  mapRetrieveOrderToOrderConfirmation,
  formatLocationDisplay 
} from './apiMapper';

// Specialized mappers
export {
  mapOverviewTab,
  mapConnections,
  mapSegments,
  mapFlight
} from './mappers/flightMapper';

export {
  mapServicesTab,
  mapServices,
  groupServicesByCategory,
  calculateServicesTotal
} from './mappers/serviceMapper';

export {
  mapPassengers,
  mapSinglePassenger,
  mapPrimaryContact
} from './mappers/passengerMapper';

export {
  mapFareSummary,
  calculateSeatsTotal,
  validatePriceValue,
  calculatePriceBreakdownPercentages,
  formatPriceForDisplay
} from './mappers/pricingMapper';

export {
  mapSidebarData,
  mapSidebarPriceData,
  mapSidebarCurrencyInfo,
  mapSidebarFlightSegments,
  mapSidebarLocations,
  mapSidebarContactInfo
} from './mappers/sidebarMapper';

// Utility resolvers
export {
  resolveLocationName,
  resolveAirportName,
  resolveCityCode,
  resolveCountryName,
  resolveAircraftName,
  resolveAirlineName,
  resolveGeneric,
  resolveLocationDetails
} from './resolvers/dataResolver';

export {
  formatDuration,
  formatCityName,
  formatPassengerTitle,
  formatContactName,
  formatContactEmail,
  formatPaymentDeadline,
  formatProperCase,
  formatCurrencyAmount
} from './resolvers/formatResolver';

// Configuration
export {
  SERVICE_CATEGORY_CONFIG,
  STATUS_CODE_CONFIG,
  CURRENCY_CONFIG,
  CONTACT_FIELD_CONFIG,
  PASSENGER_TITLE_CONFIG
} from './config/mappingConfig';

export {
  extractServiceCategory,
  resolveServiceStatus,
  getCurrencyDecimalPlaces
} from './config/serviceCategories';