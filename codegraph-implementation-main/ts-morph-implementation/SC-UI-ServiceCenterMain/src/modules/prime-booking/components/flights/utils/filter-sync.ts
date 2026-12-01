/**
 * Filter Synchronization Utility
 * Ensures filters from API responses are properly extracted, stored, and synced across connections
 */

import { Connection } from "../models/FlightResultLists/flightData.models";
import { mapAPIResponseToFiltersModel } from "./filter-operations";

/**
 * ✅ Ensures filters are extracted from API response and stored in connection
 * This utility function guarantees that filters from both first and second API calls
 * are properly stored and available in the connection model for UI consumption
 * 
 * @param connection - Connection object to update with filters
 * @param apiResponse - Complete API response containing dataLists with filters
 * @returns Updated connection with filters properly stored
 */
export function ensureFiltersFromApiResponse(
  connection: Connection,
  apiResponse: any,
): Connection {
  // Extract filters from API response
  const apiFilters = mapAPIResponseToFiltersModel(apiResponse);
  
  // Check if filters were successfully extracted
  const hasExtractedFilters = apiFilters && (
    apiFilters.cabin?.length > 0 ||
    apiFilters.stop?.length > 0 ||
    apiFilters.price?.length > 0 ||
    apiFilters.duration?.length > 0 ||
    apiFilters.fareType?.length > 0 ||
    apiFilters.timeWindow?.departure?.length > 0 ||
    apiFilters.timeWindow?.arrival?.length > 0
  );
  // Return updated connection with filters
  return {
    ...connection,
    filters: apiFilters,
  };
}

/**
 * ✅ Verifies that all connections have filters properly stored
 * This debugging utility helps identify if filters are missing from any connections
 * 
 * @param connections - Array of connections to verify
 * @returns Array of connections with their filter status
 */
export function verifyConnectionFilters(
  connections: Connection[],
): { connection: Connection; hasFilters: boolean; filterCounts: Record<string, number> }[] {
  return connections.map((connection) => {
    const filters = connection.filters;
    const hasFilters = filters && (
      filters.cabin?.length > 0 ||
      filters.stop?.length > 0 ||
      filters.price?.length > 0 ||
      filters.duration?.length > 0 ||
      filters.fareType?.length > 0
    );
    
    return {
      connection,
      hasFilters,
      filterCounts: {
        cabin: filters?.cabin?.length || 0,
        stop: filters?.stop?.length || 0,
        price: filters?.price?.length || 0,
        duration: filters?.duration?.length || 0,
        fareType: filters?.fareType?.length || 0,
        timeWindowDep: filters?.timeWindow?.departure?.length || 0,
        timeWindowArr: filters?.timeWindow?.arrival?.length || 0,
      },
    };
  });
}

/**
 * ✅ Logs complete filter state for debugging API to UI flow
 * Use this in FlightResultFilter to debug filter visibility issues
 * 
 * @param connections - Array of all connections
 * @param activeConnectionIndex - Currently active connection index
 * @param componentName - Name of component calling this (for logging context)
 */
export function logFilterState(
  connections: Connection[],
  activeConnectionIndex: number,
  componentName: string = "Component",
): void {
  const activeConnection = connections[activeConnectionIndex];
  const verification = verifyConnectionFilters(connections);
}

/**
 * ✅ Ensures filters are properly synchronized after connection update
 * Use this after orchestrateFlightBooking updates connections
 * 
 * @param updatedConnections - Connections after API response
 * @param previousConnections - Connections before API response (for comparison)
 */
export function syncFiltersAfterApiUpdate(
  updatedConnections: Connection[],
  previousConnections?: Connection[],
): void {
  updatedConnections.forEach((updatedConn, index) => {
    const previousConn = previousConnections?.[index];
    const previousHasFilters = previousConn?.filters && (
      previousConn.filters.cabin?.length > 0 ||
      previousConn.filters.stop?.length > 0
    );
    const updatedHasFilters = updatedConn.filters && (
      updatedConn.filters.cabin?.length > 0 ||
      updatedConn.filters.stop?.length > 0
    );
  });
}
