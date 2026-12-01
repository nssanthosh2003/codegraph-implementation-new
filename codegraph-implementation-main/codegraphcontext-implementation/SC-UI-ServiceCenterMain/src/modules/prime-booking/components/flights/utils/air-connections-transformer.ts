/**
 * Air Connections Transformer Utilities
 *
 * Handles transformation of one-shot cart API response air connections data
 * into the Flights model format for the global store.
 */

import { useGlobalStore } from "@/common/store/store/globalStore";
import {
  Flights,
  FlightsData,
  FlightSegments,
} from "@/common/models/flights.models";
import {
  OneShotCartResponse,
  CartResponseAirConnection,
  ProcessCartResponseResult,
} from "./one-shot-cart-utils";

/**
 * Flight transformation result structure
 */
export interface FlightTransformationResult {
  flights: Flights | null;
  connections: CartResponseAirConnection[];
  success: boolean;
}

/**
 * Enhanced cart processing result with air connections
 */
export interface EnhancedCartProcessingResult extends ProcessCartResponseResult {
  airConnectionsProcessed: boolean;
}

/**
 * Current air connections data structure
 */
export interface CurrentAirConnectionsData {
  connections: any[];
  flightsCount: number;
  segmentsCount: number;
}

/**
 * Transform air connections from one-shot cart response into Flights model
 * Processes response.air.connections and dataList.flights data
 */
export function transformAirConnectionsToFlights(
  cartResponse: OneShotCartResponse,
): FlightTransformationResult {
  try {
    if (!cartResponse?.response?.air?.connections) {
      return { flights: null, connections: [], success: false };
    }

    const response = cartResponse.response;
    const airConnections = response.air.connections;
    const dataListFlights = cartResponse.dataList?.flights || {};

    // Create FlightsData array based on air.connections count
    const flightsDataArray: FlightsData[] = airConnections.map(
      (connection: CartResponseAirConnection, index: number) => {
        // Get flights array from this connection
        const connectionFlights = connection.flights || [];

        // Create FlightSegments array from connection flights
        const flightSegments: FlightSegments[] = connectionFlights.map(
          (flight: { id: string }) => {
            const flightId = flight.id;
            let departure = "";
            let arrival = "";

            // Get departure and arrival from dataList.flights[flightId]
            if (dataListFlights[flightId]) {
              const flightData = dataListFlights[flightId];
              departure =
                flightData.departure?.locationCode || flightData.depature || "";
              arrival =
                flightData.arrival?.locationCode || flightData.arrival || "";
            }

            return {
              flightId: parseInt(flightId) || 0,
              depature: departure, // Note: keeping original spelling as per model
              arrival: arrival,
            };
          },
        );

        return {
          flightsegments: flightSegments,
        };
      },
    );

    // Create the complete Flights object
    const flights: Flights = {
      flightsData: flightsDataArray,
    };

    return {
      flights,
      connections: airConnections,
      success: true,
    };
  } catch (error) {
    return { flights: null, connections: [], success: false };
  }
}

/**
 * Process and store air connections from one-shot cart response
 * Updates global store with transformed flights data
 */
export function processAndStoreAirConnections(
  cartResponse: OneShotCartResponse,
): boolean {
  try {
    // Transform the air connections data
    const transformation = transformAirConnectionsToFlights(cartResponse);

    if (!transformation.success || !transformation.flights) {
      return false;
    }

    // Get global store instance
    const globalStore = useGlobalStore.getState();

    // Store the flights data in the existing connections structure
    // Note: The globalStore already has setConnections and connections array
    // We'll update it with the transformed data

    // Create offers object with connections for compatibility with existing structure
    const offersData = {
      connections: transformation.connections.map(
        (conn: CartResponseAirConnection, index: number) => ({
          ...conn,
          flightsData: transformation.flights!.flightsData[index] || null,
        }),
      ),
    };

    // Update global store with the offers data
    globalStore.setFlightOffers(offersData);

    return true;
  } catch (error) {
    return false;
  }
}

/**
 * Enhanced one-shot cart response processor that includes air connections
 * Combines existing functionality with new air connections processing
 */
export function processOneShotCartWithAirConnections(
  cartResponse: OneShotCartResponse,
): EnhancedCartProcessingResult {
  try {
    if (!cartResponse || !cartResponse.response) {
      return {
        checkoutId: null,
        isSecureFlight: false,
        airConnectionsProcessed: false,
        success: false,
      };
    }

    const response = cartResponse.response;
    const checkoutId = response.checkoutId || null;
    const isSecureFlight =
      response.air?.isSecureFlight || response.isSecureFlight || false;

    // Update global store with checkout data
    const globalStore = useGlobalStore.getState();
    globalStore.setOneShotCartResponse(cartResponse);

    // Process air connections data
    const airConnectionsProcessed = processAndStoreAirConnections(cartResponse);

    return {
      checkoutId,
      isSecureFlight,
      airConnectionsProcessed,
      success: true,
    };
  } catch (error) {
    return {
      checkoutId: null,
      isSecureFlight: false,
      airConnectionsProcessed: false,
      success: false,
    };
  }
}

/**
 * Get current air connections data from global store
 * Returns the transformed flights data for inspection
 */
export function getCurrentAirConnections(): CurrentAirConnectionsData {
  const globalStore = useGlobalStore.getState();
  const connections = globalStore.connections || [];

  const flightsCount = connections.length;
  const segmentsCount = connections.reduce((sum, conn) => {
    return sum + ((conn as any).flightsData?.flightsegments?.length || 0);
  }, 0);

  return {
    connections,
    flightsCount,
    segmentsCount,
  };
}
