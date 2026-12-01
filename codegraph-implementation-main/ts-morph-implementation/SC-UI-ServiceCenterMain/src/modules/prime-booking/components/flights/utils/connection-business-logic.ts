/**
 * Connection Business Logic Utilities
 *
 * Extracted business logic from React components following architectural guidelines:
 * - Connection selection logic for multi-bound flights
 * - Flight booking flow orchestration
 * - API routing decisions (shop-offer vs one-shot-cart)
 * - State management for bound progression
 *
 * These utilities ensure clean separation between UI components and business logic.
 */

import { Connection } from "../models/FlightResultLists/flightData.models";
import { FlightSearchService } from "@/shared/services/flightSearch";
import { oneShotCartService } from "@/shared/services/one-shot-cart/oneShotCartService";
import { CreateCart } from "@/shared/services/one-shot-cart/api.models";
import { buildRequestForBound } from "./index";
import { usePassengerStore } from "../../passengers-details/store/passenger.store";
import { useGlobalStore } from "@/common/store/globalStore";
import { transformPassengers } from "@/modules/prime-booking/components/passengers-details/service/passenger.service";
import {
  useGlobalStore as useNewGlobalStore,
  BookingStep,
} from "@/common/store/store/globalStore";
import { buildSortedPassengerLoyaltyFromSearch } from "./loyalty-prefill.utils";
import {
  processOneShotCartResponse,
  updateGlobalStoreWithCart,
} from "./one-shot-cart-utils";
import { processOneShotCartWithAirConnections } from "./air-connections-transformer";
import { useAncillaryStore } from "../../ancillaries/store/ancillary.store";
import { bookingClassByRoutes, getConnectionKey } from "./one-shot-cart-utils";
import { UseSeatMappingStore } from "../../ancillaries/components/AncillarySeats/store/SeatmappingStore";
let bookingClassRoute: Record<string, string[]> = {};
export function getAllBookingClass(): Record<string, string[]> {
  return bookingClassRoute;
}
export function clearBookingClasses(): void { bookingClassRoute = {}; }
function getOutboundDepartureTime(
  airConnections: Array<any | null> | null | undefined,
  flights: Record<string, any> | undefined,
): string | null {
  const firstConnection = airConnections?.[0];
  const firstFlightId = firstConnection?.flights?.[0]?.id;

  if (!firstFlightId || !flights) {
    return null;
  }

  const flight = flights[firstFlightId];
  return (
    flight?.departureDateTime ||
    flight?.departure?.dateandtime ||
    flight?.departure?.dateTime ||
    flight?.dateandtime ||
    null
  );
}

/**
 * Enhanced connection selection with next bound preference
 * Used by FlightData and FlightPriceData components
 */
export function selectConnectionForDisplay(
  currentConnection: Connection,
  connections?: Connection[],
): Connection {
  if (!currentConnection) return currentConnection;

  // Always use the current connection's own data — each bound shows its own response
  if (hasValidResponseData(currentConnection)) {
    return currentConnection;
  }

  // Only fall back to another connection if current has no data yet
  if (connections && connections.length > 0) {
    const fallback = connections.find(
      (conn) => conn !== currentConnection && hasValidResponseData(conn),
    );
    if (fallback) return fallback;
  }

  return currentConnection;
}

/**
 * Validate if connection has valid flight response data
 */
export function hasValidResponseData(connection: Connection): boolean {
  return connection.response && connection.response.length > 0;
}

/**
 * Flight Selection Storage - Update selectedFlightId array immutably
 */
export function storeFlightSelection(
  connection: Connection,
  skuId: string,
): Connection {
  const currentBoundIndex = connection.boundIndex || 0;

  const newFlightSelection = { FlightIdSlected: skuId };
  const existingFlightIds = connection.selectedFlightId || [];

  const selectedFlightIds = Array.from(
    {
      length: Math.max(existingFlightIds.length, currentBoundIndex + 1),
    },
    (_, index) => {
      if (index === currentBoundIndex) return newFlightSelection;
      return existingFlightIds[index] || null;
    },
  ).filter((item) => item !== null);

  return { ...connection, selectedFlightId: selectedFlightIds };
}

/**
 * Update connections array with modified connection (immutable)
 */
export function updateConnectionInArray(
  connections: Connection[],
  originalConnection: Connection,
  updatedConnection: Connection,
): Connection[] {
  if (!connections) return [updatedConnection];

  const connectionIndex = connections.findIndex(
    (conn) => conn === originalConnection,
  );
  if (connectionIndex === -1) return connections;

  return connections.map((conn, index) =>
    index === connectionIndex ? updatedConnection : conn,
  );
}

/**
 * Collect all accumulated flight IDs from connections array
 * IMPORTANT: Collects the LATEST flight ID per connection in order
 * When replacing a flight, the new ID replaces the old one at the same position
 */
export function collectAccumulatedFlightIds(
  connections: Connection[],
): string[] {
  const latestFlightIds: string[] = [];

  connections.forEach((conn, index) => {
    if (
      conn.selectedFlightId &&
      Array.isArray(conn.selectedFlightId) &&
      conn.selectedFlightId.length > 0
    ) {
      // Get the LAST (most recent) flight ID for this connection
      const lastSelection =
        conn.selectedFlightId[conn.selectedFlightId.length - 1];
      if (lastSelection?.FlightIdSlected) {
        latestFlightIds.push(lastSelection.FlightIdSlected);
      }
    }
  });

  return latestFlightIds;
}

/**
 * Determine API routing decision based on bound progression and replacement scenario
 */
export function determineAPIRoute(
  currentBoundIndex: number,
  totalBounds: number,
  connections: Connection[],
  currentConnectionIndex: number,
): {
  route: "shop-offer" | "one-shot-cart";
  nextBoundIndex: number;
  isComplete: boolean;
  shouldRefreshNext: boolean;
} {
  const nextBoundIndex = currentBoundIndex + 1;
  const nextConnectionIndex = currentConnectionIndex + 1;

  // Check if next connection exists in the array
  const hasNextConnection = nextConnectionIndex < connections.length;

  // If there's a next connection, always use shop-offer API
  if (hasNextConnection) {
    return {
      route: "shop-offer" as const,
      nextBoundIndex,
      isComplete: false,
      shouldRefreshNext: true,
    };
  }

  // If no next connection, use one-shot-cart API
  return {
    route: "one-shot-cart" as const,
    nextBoundIndex,
    isComplete: true,
    shouldRefreshNext: false,
  };
}

/**
 * Prepare shop-offer API request with accumulated flight IDs
 */
export function prepareShopOfferRequest(
  connection: Connection,
  nextBoundIndex: number,
  accumulatedFlightIds: string[],
) {
  return buildRequestForBound(
    connection.request,
    nextBoundIndex,
    accumulatedFlightIds[0],
    accumulatedFlightIds,
  );
}

/**
 * Update connection for next bound API call
 */
export function prepareConnectionForNextBound(
  connection: Connection,
  nextBoundIndex: number,
  apiRequest: any,
): Connection {
  return {
    ...connection,
    request: apiRequest,
    boundIndex: nextBoundIndex,
    refresh: true,
  };
}

/**
 * Execute shop-offer API flow for next bound
 * IMPORTANT: Updates the next connection with API response data
 */
export async function executeShopOfferFlow(
  connections: Connection[],
  updatedConnections: Connection[],
): Promise<Connection[]> {
  try {
    // Find the connection that needs to be refreshed (next connection)
    const connectionToProcess = updatedConnections.find(
      (conn) => conn.refresh && conn.request,
    );

    if (!connectionToProcess) {
      return updatedConnections;
    }
    // For round-trip open-jaw searches, the second bound trip (trips[1]) contains the
    // correct return airports (e.g. DEL→HEL). These must be passed as secondBoundOrigin
    // and secondBoundDestination so buildOfferRequest uses them instead of falling back
    // to the reversed first-bound airports (destination→origin).
    const secondBoundTrip = connectionToProcess.request.trips[1];
    const searchParams = {
      tripType: connectionToProcess.request.tripType || "OW",
      origin: connectionToProcess.origin,
      destination: connectionToProcess.destination,
      secondBoundOrigin: secondBoundTrip?.departureLocationCode || undefined,
      secondBoundDestination: secondBoundTrip?.arrivalLocationCode || undefined,
      departureDateTime:
        connectionToProcess.request.trips[0]?.departureDateTime || "",
      returnDateTime: secondBoundTrip?.departureDateTime || null,
      fareTypes: connectionToProcess.request.fareTypes || ["ECONOMY"],
      passengers: connectionToProcess.request.passengers || [],
      selectedFlightProductId:
        connectionToProcess.request.selectedFlightProductId || null,
      promoCode: connectionToProcess.request.promoCode || null,
    };

    try {
      const result = await FlightSearchService.searchFlights(searchParams);
            useGlobalStore.setState((state: any) => ({
        flightSearchInfo: result.info || null,
        flightSearchInfoToken: (state.flightSearchInfoToken || 0) + 1,
      }));
      // Get the connection from API response
      const apiConnection = result.connections[0];

      if (
        apiConnection &&
        apiConnection.response &&
        apiConnection.response.length > 0
      ) {
        // Find the matching connection in updatedConnections array and CREATE A NEW OBJECT
        const targetConnectionIndex = updatedConnections.findIndex(
          (conn) =>
            conn.origin === secondBoundTrip.departureLocationCode &&
            conn.destination === secondBoundTrip.arrivalLocationCode,
        );

        if (targetConnectionIndex !== -1) {
          // CRITICAL: Preserve passengerData from original connection when updating with API response
          const originalConnection = updatedConnections[targetConnectionIndex];
          // Use second API filters if they have data, otherwise fall back to existing filters
          const hasSecondApiFilters = apiConnection.filters &&
            (apiConnection.filters.cabin?.length > 0 ||
              apiConnection.filters.stop?.length > 0 ||
              apiConnection.filters.price?.length > 0 ||
              apiConnection.filters.duration?.length > 0 ||
              apiConnection.filters.fareType?.length > 0 ||
              apiConnection.filters.timeWindow?.departure?.length > 0 ||
              apiConnection.filters.timeWindow?.arrival?.length > 0);
          // Create a new connection object instead of mutating
          updatedConnections[targetConnectionIndex] = {
            ...updatedConnections[targetConnectionIndex],
            response: apiConnection.response,
            filters: hasSecondApiFilters ? apiConnection.filters : (originalConnection.filters || apiConnection.filters),
            passengerData:
              originalConnection.passengerData || apiConnection.passengerData, // Preserve passenger data
            refresh: false,
          };
        }
      } else {
        // Create new object instead of mutating
        const connIndex = updatedConnections.findIndex(
          (conn) => conn === connectionToProcess,
        );
        if (connIndex !== -1) {
          updatedConnections[connIndex] = {
            ...updatedConnections[connIndex],
            response: [],
            refresh: false,
          };
        }
      }
    } catch (apiError) {
      // Extract the human-readable business message from the API error (same approach as first bound).
      // Apollo wraps backend 4xx bodies in error.networkError.result, which may be an array like
      // [{ "message": "NO FLIGHTS FOUND", "code": "SCFS1002", "statusCode": 400 }]
      const extractedMessage = extractApiErrorMessage(apiError);

      const connIndex = updatedConnections.findIndex(
        (conn) => conn === connectionToProcess,
      );
      if (connIndex !== -1) {
        // Attach .error to the connection so handleConnectionUpdate in FlightResultLists
        // picks it up and shows the Toaster — same path as first-bound errors.
        updatedConnections[connIndex] = {
          ...updatedConnections[connIndex],
          response: [],
          refresh: false,
          error: { message: extractedMessage },
        } as any;
      }
      // Return (not throw) so orchestrateFlightBooking still calls onConnectionUpdate,
      // letting the existing Toaster logic in FlightResultLists handle the display.
      return updatedConnections;
    }

    return updatedConnections;
  } catch (error) {
    throw error;
  }
}

/**
 * Extract a user-friendly error message from an Apollo / network error.
 * Handles the backend pattern:
 *   networkError.result = [{ "message": "NO FLIGHTS FOUND", "code": "...", "statusCode": 400 }]
 */
function extractApiErrorMessage(error: unknown): string {
  const err = error as any;

  // Apollo wraps backend response body in networkError.result
  const networkResult = err?.networkError?.result;
  if (Array.isArray(networkResult) && networkResult[0]?.message) {
    return networkResult[0].message;
  }
  if (networkResult?.errors?.[0]?.message) {
    return networkResult.errors[0].message;
  }

  // Standard GraphQL errors array
  if (Array.isArray(err?.graphQLErrors) && err.graphQLErrors[0]?.message) {
    return err.graphQLErrors[0].message;
  }

  // Plain Error message — try to parse JSON array/object embedded in it
  if (err instanceof Error && err.message) {
    const arrayMatch = err.message.match(/\[[\s\S]*?\]/);
    if (arrayMatch) {
      try {
        const parsed = JSON.parse(arrayMatch[0]);
        if (Array.isArray(parsed) && parsed[0]?.message) {
          return parsed[0].message;
        }
      } catch {
        // not parseable, fall through
      }
    }
    return err.message;
  }

  return 'Flight search failed. Please try again.';
}

/**
 * Prepare one-shot-cart API request
 */
export function prepareOneShotCartRequest(
  connection: Connection,
  accumulatedFlightIds: string[],
): CreateCart {
  const outBoundDate =
    connection?.request?.trips?.[0]?.departureDateTime ||
    new Date().toISOString();
  const inBoundDate =
     connection?.request?.trips?.[1]?.departureDateTime
      ? connection.request.trips[1].departureDateTime
      : "";
  const airlineId = "AY";

  return {
    skuIds: accumulatedFlightIds,
    airlineId,
    agentId: "1234567890",
    passengers: [],
    flightSKU: null,
    outBoundDateTime: outBoundDate,
    inBoundDateTime: inBoundDate,
  };
}

/**
 * Execute one-shot-cart API flow for final booking
 */
export async function executeOneShotCartFlow(
  cartRequest: CreateCart,
  connection: Connection,
  connections?: Connection[],
  priceDifference?: number,
  previousTotal?: number
): Promise<{
  updatedConnection: Connection;
  updatedConnections?: Connection[];
}> {
  const {resetSeatMappingStore} = UseSeatMappingStore.getState();
  const { updateConnectionPrice, setAirOffersTotal } = useNewGlobalStore.getState();
  try {
    // const {setPassengerComposerDisabled } = useCommonPassengerData(); 

  const { initializePassengersFromAPI, setPassengerComposerDisabled, latestPassengerServiceResponseStatus, getPassengers, replacingPassengerIds } = usePassengerStore.getState();

    // if it is true
    // then we need to send the passenger information along with the one-shot-cart request
    if (latestPassengerServiceResponseStatus) {
      // get the passengers
      const passengers = getPassengers();
      // map the passengers to the API request passengers
      cartRequest.passengers = transformPassengers(passengers, undefined, false, true);
    }
    resetSeatMappingStore();
    const cartResponse = await oneShotCartService.initiateRequest(cartRequest);

    const airConnections = cartResponse.response?.air?.connections;
    const flights = cartResponse.dataList?.flights;
    const departureDate = getOutboundDepartureTime(airConnections, flights);
    useNewGlobalStore.getState().setDepartureDate(departureDate ?? null);
    if (typeof priceDifference === 'number' && previousTotal) {
      updateConnectionPrice(previousTotal, priceDifference)
    }
    const airOfferTotal = cartResponse.response?.air.price?.totalPrices?.[0]?.total;
    if (airOfferTotal) setAirOffersTotal(airOfferTotal)

    const response = cartResponse;
    
    if (response && response.response && response.response.passengers) {
      // initializePassengersFromAPI(
      //   response.response.passengers.map((e) => {
      //     return {
      //       passengerId: e?.passengerId || "",
      //       passengerTypeCode: e?.passengerTypeCode || "",
      //       oldPassengerId: e?.passengerId || "",
      //     };
      //   }),
      //   response.response.checkoutId,
      // );
      if (latestPassengerServiceResponseStatus) {
        // need to just change the old passenger ids to new one
        replacingPassengerIds(
          response?.response?.passengers,
          response.response.checkoutId,
        );
      }
      else {
        const sortedLoyalty = buildSortedPassengerLoyaltyFromSearch();

        initializePassengersFromAPI(
          response.response.passengers.map((e) => ({
            passengerId: e?.passengerId || "",
            passengerTypeCode: e?.passengerTypeCode || "",
            oldPassengerId: e?.passengerId || "",
          })),
          response.response.checkoutId,
          sortedLoyalty
        );
      }
    }

    // PROCESS ONE-SHOT CART RESPONSE WITH NEW AIR CONNECTIONS TRANSFORMER
    const cartProcessingResult = processOneShotCartWithAirConnections(response);
    if (!cartProcessingResult.success) {
      throw new Error(
        "Failed to process one-shot cart response with air connections",
      );
    }

    // POPULATE GLOBAL STORE WITH CART DATA
    if (response && response.response) {
      const globalStore = useGlobalStore.getState();
      const airConnections = response.response.air?.connections || [];
      const dataListFlights = response.dataList?.flights || {};

      const segments = airConnections.flatMap((conn: any) =>
        (conn.flights || []).map((f: any) => ({ flightId: f.id })),
      );

      // Build anonymousTraveler from passengers for passengersCount display
      const anonymousTraveler = (response.response.passengers || []).reduce(
        (acc: any, p: any, idx: number) => {
          if (p) acc[`pax_${idx}`] = { passengerTypeCode: p.passengerTypeCode };
          return acc;
        },
        {},
      );

      const boundData = {
        segments,
        flights: dataListFlights,
        dataList: { ...response.dataList, anonymousTraveler },
        sku: null,
        checkoutId: response.response.checkoutId,
        passengers: response.response.passengers,
        originLocationCode: connection.origin,
        destinationLocationCode: connection.destination,
        tripPhase: "outbound",
        direction: "outbound",
      };

      globalStore.addBound(boundData);
      globalStore.setCartOpen(true);
    }

    if (cartResponse && cartResponse.success !== false) {
         const airConnections = cartResponse.response?.air?.connections || [];
 
      // Keep booking classes for every API connection so each bound can be updated.
      bookingClassRoute = bookingClassByRoutes(airConnections);
      const bookingClasses =
        bookingClassRoute[
          getConnectionKey(connection.origin, connection.destination)
        ] || [];

      const updatedConnection = {
        ...connection,
        refresh: false,
        cartResponse,
        isCartCreated: true,
        finalBookingComplete: true,
        farecard: connection.farecard
        ?{...connection.farecard,
          bookingClasses}:connection.farecard,
      };

      let updatedConnections: Connection[] | undefined;
      if (connections) {
        const connIndex = connections.findIndex((conn) => conn === connection);
        if (connIndex !== -1) {
          updatedConnections = connections.map((conn, index) =>
            index === connIndex ? updatedConnection : conn,
          );
        }
      }

      // Set booking step to passenger-details and enable guestDetails collapsible section after successful OneShot cart response
      const { setBookingStep, collapsibleSections, setCollapsibleSections } =
        useGlobalStore.getState();
      const { clearServices, clearConfirmedSeat, setActiveStep } =
        useNewGlobalStore.getState();
      // setBookingStep("passenger-details");
        if (latestPassengerServiceResponseStatus) {
        setBookingStep("seat");
        setActiveStep(BookingStep.Seats);
        clearServices();
        clearConfirmedSeat();
        const { initializeServiceCatalogueOnCheckoutIdChange } =
          useAncillaryStore.getState();
        initializeServiceCatalogueOnCheckoutIdChange(
          response.response?.checkoutId ?? "",
        );
        setPassengerComposerDisabled(false)
        setCollapsibleSections({
          ...collapsibleSections,
          flights: false,
          guestDetails: false,
          seat: true
        });
      }
      else {
        setBookingStep("passenger-details");
        setActiveStep(BookingStep.Passengers);
        setPassengerComposerDisabled(false)
        setCollapsibleSections({
          ...collapsibleSections,
          flights: false,
          guestDetails: true,
        });
      }
      return { updatedConnection, updatedConnections };
    } else {
      throw new Error("One-shot-cart API returned failure response");
    }
  } catch (error) {
    throw error;
  }
}

/**
 * Master flight booking orchestrator - handles complete multi-bound flow
 */
export async function orchestrateFlightBooking(
  connection: Connection,
  connections: Connection[] | undefined,
  selectedSKU: { SKUId: string; [key: string]: any },
  callbacks?: {
    onConnectionUpdate?: (connections: Connection[]) => void;
    onSuccess?: () => void;
    onError?: (error: Error) => void;
    onNavigateToPassenger?: () => void;
  },
): Promise<void> {
  try {
    const updatedConnection = storeFlightSelection(
      connection,
      selectedSKU.SKUId,
    );

    const connectionsArray = connections || [updatedConnection];
    const updatedConnectionsArray = updateConnectionInArray(
      connectionsArray,
      connection,
      updatedConnection,
    );
    const currentBoundIndex = connection.boundIndex || 0;

    // Find current connection index in the array
    const currentConnectionIndex = connectionsArray.findIndex(
      (conn) =>
        conn.origin === connection.origin &&
        conn.destination === connection.destination,
    );

    const apiRoute = determineAPIRoute(
      currentBoundIndex,
      connectionsArray.length,
      updatedConnectionsArray,
      currentConnectionIndex,
    );

    const accumulatedFlightIds = collectAccumulatedFlightIds(
      updatedConnectionsArray,
    );
    if (apiRoute.route === "shop-offer") {
      const apiRequest = prepareShopOfferRequest(
        updatedConnection,
        apiRoute.nextBoundIndex,
        accumulatedFlightIds,
      );

      const connectionForNextBound = prepareConnectionForNextBound(
        updatedConnection,
        apiRoute.nextBoundIndex,
        apiRequest,
      );
      const finalConnections = updatedConnectionsArray.map((conn) =>
        conn === updatedConnection ? connectionForNextBound : conn,
      );
      const responseConnections = await executeShopOfferFlow(
        connectionsArray,
        finalConnections,
      );
      useGlobalStore.getState().setCartOpen(true);
      
      // After shop-offer API completes, activate the next connection
      const nextConnectionIndex = currentConnectionIndex + 1;
      if (nextConnectionIndex < responseConnections.length) {
        useGlobalStore.getState().setActiveConnectionIndex(nextConnectionIndex);
      }
      
      callbacks?.onConnectionUpdate?.(responseConnections);
     
      callbacks?.onSuccess?.();
    } else {
      const cartRequest = prepareOneShotCartRequest(
        updatedConnection,
        accumulatedFlightIds,
      );
      const priceDifference = updatedConnectionsArray[currentConnectionIndex]?.response.flatMap(r=>r.cabins)
        .flatMap(c => c.flightSKUs)
        .find(f => f.SKUId === accumulatedFlightIds[1])
        ?.prices.previousSelectedBound?.priceDifference;

      const previousTotal = updatedConnectionsArray[currentConnectionIndex-1]?.response.flatMap(r=>r.cabins)
        .flatMap(c => c.flightSKUs)
        .find(f => f.SKUId === accumulatedFlightIds[0])
        ?.prices.totalPrices[0].totalFare;

      const cartResult = await executeOneShotCartFlow(
        cartRequest,
        updatedConnection,
        updatedConnectionsArray,
        priceDifference,
        previousTotal
      );
      if (cartResult.updatedConnections) {
        callbacks?.onConnectionUpdate?.(cartResult.updatedConnections);
      }
      // one-shot-cart succeeded — add this bound to cart then navigate
      callbacks?.onSuccess?.();
      callbacks?.onNavigateToPassenger?.();
    }
  } catch (error) {
    callbacks?.onError?.(error as Error);
    throw error;
  }
}

/**
 * Log detailed flight options breakdown for debugging
 */
export function logFlightOptionsBreakdown(_connections: Connection[]): void {}
