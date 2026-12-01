/**
 * Flights Domain - Main Entry Point
 *
 * Exports all components, models, services, and utilities for the flights domain.
 * Following domain-based architecture with proper separation of concerns.
 */

// Export utilities
export * from "./utils";

// Export models
export * from "./models/FlightResultLists/flightData.models";
export * from "./models/services/flights.models";

// Export types from models
export type {
  Offers,
  Connection,
  FlightOption,
  FlightSegment,
  Cabin,
  FlightSKU,
  SKUPrices,
  SKUUnitPrice,
  PaxId,
  SKUTotalPrice,
  PriceAmount,
  SKUService,
  ServicesId,
  ServiceData,
  ServiceDescription,
} from "./models/FlightResultLists/flightData.models";

export type {
  OfferRequest,
  Trip,
  Passenger,
  FrequentFlyer as FlightFrequentFlyer,
} from "./models/services/flights.models";

export { TripType, PassengerType } from "./models/services/flights.models";
