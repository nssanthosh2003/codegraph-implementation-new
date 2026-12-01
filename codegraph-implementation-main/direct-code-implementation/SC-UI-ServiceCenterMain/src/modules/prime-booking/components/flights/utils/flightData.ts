/**
 * Main Flight Data Processing Module
 * Core orchestrator for flight search operations (under 300 lines)
 */
import {
  Connection,
  Offers,
  FlightOption,
} from "../models/FlightResultLists/flightData.models";
import {
  OfferRequest,
  TripType,
  Trip,
  Passenger,
} from "../models/services/flights.models";
type SecondBoundSearchData = {
  from: string
  to: string
  departureDate: string
}
import { FlightSearchService } from "@/shared/services/flightSearch";
import {
  convertToISODate,
  convertToISODateTime,
  isValidISODateTime,
} from "./date-utils";
import { mapConnectionToFlightOptions } from "./response-mapper";
import { mapAPIResponseToFiltersModel } from "./filter-operations";
import { ConnectionData, Scalars } from "../models/services/flights.models";

/**
 * Extract error message from nested error response structure
 */
function extractErrorMessage(error: any): string {
  try {
    if (
      error?.networkError?.result?.errors &&
      Array.isArray(error.networkError.result.errors)
    ) {
      const networkErrors = error.networkError.result.errors;
      if (networkErrors.length > 0 && networkErrors[0].message) {
        const message = networkErrors[0].message;
        const statusCodeMatch = message.match(/^\d+\s*-\s*(.+)$/);
        if (statusCodeMatch) {
          try {
            const nestedError = JSON.parse(statusCodeMatch[1].trim());
            if (
              nestedError.errors &&
              Array.isArray(nestedError.errors) &&
              nestedError.errors.length > 0
            ) {
              const innerError = nestedError.errors[0];
              if (innerError.message) return innerError.message;
            }
          } catch {}
        }
        return message;
      }
    }

    if (
      error?.cause?.result?.errors &&
      Array.isArray(error.cause.result.errors)
    ) {
      const causeErrors = error.cause.result.errors;
      if (causeErrors.length > 0 && causeErrors[0].message) {
        const message = causeErrors[0].message;
        const statusCodeMatch = message.match(/^\d+\s*-\s*(.+)$/);
        if (statusCodeMatch) {
          try {
            const nestedError = JSON.parse(statusCodeMatch[1].trim());
            if (
              nestedError.errors &&
              Array.isArray(nestedError.errors) &&
              nestedError.errors.length > 0
            ) {
              const innerError = nestedError.errors[0];
              if (innerError.message) return innerError.message;
            }
          } catch {}
        }
        return message;
      }
    }

    if (
      error?.errors &&
      Array.isArray(error.errors) &&
      error.errors.length > 0
    ) {
      const firstError = error.errors[0];
      if (firstError.message) {
        const message = firstError.message;
        const statusCodeMatch = message.match(/^\d+\s*-\s*(.+)$/);
        if (statusCodeMatch) {
          try {
            const nestedError = JSON.parse(statusCodeMatch[1]);
            if (
              nestedError.errors &&
              Array.isArray(nestedError.errors) &&
              nestedError.errors.length > 0
            ) {
              const innerError = nestedError.errors[0];
              if (innerError.message) return innerError.message;
            }
          } catch {}
        }

        const jsonMatch = message.match(/\{.*\}/);
        if (jsonMatch) {
          try {
            const nestedError = JSON.parse(jsonMatch[0]);
            if (
              nestedError.errors &&
              Array.isArray(nestedError.errors) &&
              nestedError.errors.length > 0
            ) {
              const innerError = nestedError.errors[0];
              if (innerError.message) return innerError.message;
            }
          } catch {}
        }
        return message;
      }
    }

    if (
      error?.graphQLErrors &&
      Array.isArray(error.graphQLErrors) &&
      error.graphQLErrors.length > 0
    ) {
      const graphQLError = error.graphQLErrors[0];
      if (graphQLError.message) {
        return extractErrorMessage({
          errors: [{ message: graphQLError.message }],
        });
      }
    }

    if (error?.message) {
      return extractErrorMessage({ errors: [{ message: error.message }] });
    }

    return "Flight search failed";
  } catch {
    return "Flight search failed";
  }
}

/**
 * Processes flight search data to create connections and trigger API calls
 */
export async function processFlightSearchData(
  from: string,
  to: string,
  departureDate: string,
  returnDate: string | null,
  isRoundTrip: boolean,
  classTypes: string[],
  promoCode: string | null,
  passengers: Passenger[],
  secondBoundSearchData?: SecondBoundSearchData | null,
): Promise<Offers> {
  if (!from || !to || !departureDate) {
    throw new Error(
      "Missing required search data: origin, destination, or departure date",
    );
  }

  const searchParams = {
    tripType: isRoundTrip ? ("RT" as const) : ("OW" as const),
    origin: from,
    destination: to,
    secondBoundOrigin: secondBoundSearchData?.from?.trim() || undefined,
    secondBoundDestination: secondBoundSearchData?.to?.trim() || undefined,
    departureDateTime: departureDate,
    returnDateTime: isRoundTrip && returnDate ? returnDate : undefined,
    fareTypes: classTypes,
    passengers: passengers.map((p) => ({
      passengerTypeCode: p.passengerTypeCode,
      frequentFlyer: p.frequentFlyer === "null" ? null : p.frequentFlyer,
      discountCode: p.discountCode === "null" ? null : p.discountCode,
    })),
    promoCode: promoCode || undefined,
  };

  try {
    const result = await FlightSearchService.searchFlights(searchParams);
    // DEBUG ALERT: Check API response
    //   alert(`📡 FLIGHT SEARCH API RESPONSE:
    // API Returned Connections: ${result.connections.length}
    // Expected: ${isRoundTrip ? 2 : 1}

    // Connection Details:
    // ${result.connections.map((conn: any, i: number) =>
    //   `[${i}] ${conn.origin} → ${conn.destination} (${conn.response?.length || 0} flights)`
    // ).join('\n')}

    // ${result.connections.length !== (isRoundTrip ? 2 : 1) ? '🚨 API RESPONSE MISMATCH!' : '✅ API response correct'}`);

    // If API doesn't return correct connections for round-trip, create them manually
    let connections = result.connections;

    if (isRoundTrip && connections.length === 1) {
      // Create connections manually using local logic
      // Call createConnectionsArray later in file to avoid hoisting issues
      const manualConnections = createManualConnectionsForRoundTrip(
        from,
        to,
        departureDate,
        returnDate,
        isRoundTrip,
        classTypes,
        promoCode,
        passengers,
        secondBoundSearchData,
      );

      // Map API response data to the first connection
      if (result.connections.length > 0) {
        manualConnections[0] = {
          ...manualConnections[0],
          response: result.connections[0].response || [],
          filters: result.connections[0].filters,
          passengerData: result.connections[0].passengerData
        };
      }

      connections = manualConnections;
    }
    return {
      connections,
      info: result.info,
    };
  } catch (error: any) {
    // Extract error message using utility function
    const errorMessage = extractErrorMessage(error);
    // Create connections with error information
    const connections = createManualConnectionsForRoundTrip(
      from,
      to,
      departureDate,
      returnDate,
      isRoundTrip,
      classTypes,
      promoCode,
      passengers,
      secondBoundSearchData,
    );

    // Attach error to first connection
    (connections[0] as any).error = { message: errorMessage };
    return { connections };
  }
}

/**
 * Manual connection creation fallback for when API doesn't return correct count
 */
function createManualConnectionsForRoundTrip(
  from: string,
  to: string,
  departureDate: string,
  returnDate: string | null,
  isRoundTrip: boolean,
  classTypes: string[],
  promoCode: string | null,
  passengers: Passenger[],
  secondBoundSearchData?: SecondBoundSearchData | null,
): Connection[] {
  // This is a simplified version of createConnectionsArray for fallback
  const connections: Connection[] = [];
  const trips = buildTripsFromSearch(
    from,
    to,
    departureDate,
    returnDate,
    isRoundTrip,
    secondBoundSearchData,
  );
  const offerRequest = buildOfferRequest(
    isRoundTrip,
    classTypes,
    promoCode,
    passengers,
    trips,
    null,
    undefined,
  );

  // Create base searchParams for all connections
  const baseSearchParams = {
    tripType: (isRoundTrip ? "RT" : "OW") as "OW" | "RT",
    departureDateTime: trips[0]?.departureDateTime || departureDate,
    returnDateTime:
      isRoundTrip && returnDate
        ? trips[1]?.departureDateTime || returnDate
        : undefined,
    fareTypes: classTypes,
    passengers: passengers.map((p) => ({
      passengerTypeCode: p.passengerTypeCode,
      frequentFlyer: p.frequentFlyer === "null" ? null : p.frequentFlyer,
      discountCode: p.discountCode === "null" ? null : p.discountCode,
    })),
    promoCode: promoCode || undefined,
  };

  trips.forEach((trip, index) => {
    const connection: Connection = {
      refresh: index === 0, // Only first connection should refresh initially
      origin: trip.departureLocationCode,
      destination: trip.arrivalLocationCode,
      request: offerRequest,
      selectedFlightId: null,
      response: [],
      boundIndex: index,
      searchParams: baseSearchParams,
      next: (nextIndex: number | string[]) => {
        handleConnectionNext(
          nextIndex,
          index,
          trip.departureLocationCode,
          trip.arrivalLocationCode,
        );
      },
    };
    connections.push(connection);
  });

  return connections;
}

export function createConnectionsArray(
  from: string,
  to: string,
  departureDate: string,
  returnDate: string | null,
  isRoundTrip: boolean,
  classTypes: string[],
  promoCode: string | null,
  passengers: Passenger[],
  secondBoundSearchData?: SecondBoundSearchData | null,
): Connection[] {
  const connections: Connection[] = [];
  const trips = buildTripsFromSearch(
    from,
    to,
    departureDate,
    returnDate,
    isRoundTrip,
    secondBoundSearchData,
  );
  const offerRequest = buildOfferRequest(
    isRoundTrip,
    classTypes,
    promoCode,
    passengers,
    trips,
    null,
    undefined,
  );

  // Create base searchParams for all connections
  const baseSearchParams = {
    tripType: (isRoundTrip ? "RT" : "OW") as "OW" | "RT",
    departureDateTime: trips[0]?.departureDateTime || departureDate,
    returnDateTime:
      isRoundTrip && returnDate
        ? trips[1]?.departureDateTime || returnDate
        : undefined,
    fareTypes: classTypes,
    passengers: passengers.map((p) => ({
      passengerTypeCode: p.passengerTypeCode,
      frequentFlyer: p.frequentFlyer === "null" ? null : p.frequentFlyer,
      discountCode: p.discountCode === "null" ? null : p.discountCode,
    })),
    promoCode: promoCode || undefined,
  };

  trips.forEach((trip, index) => {
    const connection: Connection = {
      refresh: index === 0, // Only first connection should refresh initially
      origin: trip.departureLocationCode,
      destination: trip.arrivalLocationCode,
      request: offerRequest,
      selectedFlightId: null,
      response: [],
      boundIndex: index,
      searchParams: baseSearchParams, // Include searchParams from creation
      next: (nextIndex: number | string[]) => {
        handleConnectionNext(
          nextIndex,
          index,
          trip.departureLocationCode,
          trip.arrivalLocationCode,
        );
      },
    };
    connections.push(connection);
  });

  return connections;
}

/**
 * Creates a request for a specific bound with proper isRequestedBound configuration
 */
export function buildRequestForBound(
  baseRequest: OfferRequest,
  requestedBoundIndex: number,
  selectedFlightProductId?: string,
  selectedFlightIds?: string[],
): OfferRequest {
  // Update trips with correct isRequestedBound values for the specified bound
  // IMPORTANT: Preserve ALL trip properties, especially location codes
  // Always set location codes from the original baseRequest trips
  const updatedTrips = baseRequest.trips.map((trip, index) => {
    const updatedTrip = {
      ...trip,
      departureLocationCode:
        baseRequest.trips[index]?.departureLocationCode ||
        trip.departureLocationCode ||
        "",
      arrivalLocationCode:
        baseRequest.trips[index]?.arrivalLocationCode ||
        trip.arrivalLocationCode ||
        "",
      departureDateTime: trip.departureDateTime,
      isRequestedBound: index === requestedBoundIndex,
    };
    return updatedTrip;
  });

  const updatedRequest: OfferRequest = {
    ...baseRequest,
    trips: updatedTrips,
  };

  if (selectedFlightProductId) {
    updatedRequest.selectedFlightProductId = selectedFlightProductId;
  }

  return updatedRequest;
}

function buildTripsFromSearch(
  from: string,
  to: string,
  departureDate: string,
  returnDate: string | null,
  isRoundTrip: boolean,
  secondBoundSearchData?: SecondBoundSearchData | null,
): Trip[] {
  const convertedDepartureDate = convertToISODateTime(
    departureDate,
    "06:00:00",
  );

  if (!isValidISODateTime(convertedDepartureDate)) {
    throw new Error(
      `Invalid departure date format after conversion: ${convertedDepartureDate}`,
    );
  }

  const trips: Trip[] = [
    {
      departureLocationCode: from,
      arrivalLocationCode: to,
      departureDateTime: convertedDepartureDate,
      isRequestedBound: true,
    },
  ];

  if (isRoundTrip && returnDate) {
    const secondBoundFrom = secondBoundSearchData?.from?.trim() || to;
    const secondBoundTo = secondBoundSearchData?.to?.trim() || from;
    const secondBoundDate = secondBoundSearchData?.departureDate?.trim() || returnDate;
    const convertedReturnDate = convertToISODateTime(secondBoundDate, "06:00:00");

    if (!isValidISODateTime(convertedReturnDate)) {
      throw new Error(
        `Invalid return date format after conversion: ${convertedReturnDate}`,
      );
    }
    trips.push({
      departureLocationCode: secondBoundFrom,
      arrivalLocationCode: secondBoundTo,
      departureDateTime: convertedReturnDate,
      isRequestedBound: false,
    });
  }

  return trips;
}

/**
 * Processes specific connection for API call when farecard continue button is clicked
 * For second connections, this ensures only one API call with selected flight ID
 */
export async function processConnectionForFarecard(
  connection: Connection,
  selectedFlightProductId?: string,
): Promise<void> {
  if (!connection || !connection.request) {
    throw new Error("No connection or request found for farecard API call");
  }

  // Clear previous response data when refresh is true
  if (connection.refresh) {
    connection.response = [];
    connection.selectedFlightId = null;
  }

  // For second connection, create a specific request with the bound configuration
  let requestForConnection = connection.request;
  if (
    connection.boundIndex !== undefined &&
    connection.boundIndex > 0 &&
    selectedFlightProductId
  ) {
    requestForConnection = buildRequestForBound(
      connection.request,
      connection.boundIndex,
      selectedFlightProductId,
    );
  }

  const searchParams = {
    tripType:
      requestForConnection.tripType === TripType.Rt
        ? ("RT" as const)
        : ("OW" as const),
    origin: connection.origin,
    destination: connection.destination,
    departureDateTime: requestForConnection.trips[0]?.departureDateTime || "",
    returnDateTime: requestForConnection.trips[1]?.departureDateTime || null,
    fareTypes: requestForConnection.fareTypes || ["ECONOMY"],
    passengers: requestForConnection.passengers.map((p) => ({
      passengerTypeCode: p.passengerTypeCode,
      frequentFlyer: p.frequentFlyer === "null" ? null : p.frequentFlyer,
      discountCode: p.discountCode === "null" ? null : p.discountCode,
    })),
    selectedFlightProductId:
      selectedFlightProductId ||
      requestForConnection.selectedFlightProductId ||
      null,
    promoCode: requestForConnection.promoCode || null,
  };

  try {
    const result = await FlightSearchService.searchFlights(searchParams);
    // Update the connection with the mapped API response
    if (result.connections && result.connections.length > 0) {
      const matchingConnection = result.connections.find(
        (conn) =>
          conn.origin === connection.origin &&
          conn.destination === connection.destination,
      );
      if (matchingConnection) {
        connection.response = matchingConnection.response || [];
      }
    }

    // Store selected flight ID if provided
    if (selectedFlightProductId) {
      connection.selectedFlightId = [
        { FlightIdSlected: selectedFlightProductId },
      ];
    }

    connection.refresh = false;
  } catch (apiError: any) {
    const errorMessage = extractErrorMessage(apiError);
    (connection as any).error = { message: errorMessage };
    connection.response = [];
    connection.refresh = false;
  }
}

/**
 * Triggers API call for second connection when farecard is selected from first connection
 * This ensures the second connection is populated with the correct data for the selected flight
 */
export async function processSecondConnection(
  connections: Connection[],
  selectedFlightProductId: string,
): Promise<void> {
  if (connections.length < 2) {
    return; // No second connection to process
  }

  const secondConnection = connections[1];
  if (!secondConnection) {
    throw new Error("Second connection not found");
  }

  // Set refresh to true and clear previous data
  secondConnection.refresh = true;
  await processConnectionForFarecard(secondConnection, selectedFlightProductId);
}

function buildOfferRequest(
  isRoundTrip: boolean,
  classTypes: string[],
  promoCode: string | null,
  passengers: Passenger[],
  trips: Trip[],
  selectedFlightProductId?: string | null,
  requestedBoundIndex?: number,
): OfferRequest {
  const tripType: TripType = isRoundTrip ? TripType.Rt : TripType.Ow;

  // Update trips with correct isRequestedBound values based on requested bound
  const updatedTrips = trips.map((trip, index) => ({
    ...trip,
    isRequestedBound:
      requestedBoundIndex !== undefined
        ? index === requestedBoundIndex
        : trip.isRequestedBound,
  }));

  const offerRequest: {
    tripType: TripType;
    trips: Trip[];
    passengers: Passenger[];
    fareTypes: string[];
    promoCode?: string;
    selectedFlightProductId?: string;
    selectedFlightIds?: string[];
  } = {
    tripType,
    trips: updatedTrips,
    passengers,
    fareTypes: classTypes,
  };

  if (promoCode && promoCode.trim() !== "" && promoCode !== "null") {
    offerRequest.promoCode = promoCode;
  }

  if (
    selectedFlightProductId &&
    selectedFlightProductId.trim() !== "" &&
    selectedFlightProductId !== "null"
  ) {
    offerRequest.selectedFlightProductId = selectedFlightProductId;
  }

  return offerRequest as OfferRequest;
}

function determineApiCallCount(isRoundTrip: boolean): number {
  return isRoundTrip ? 2 : 1;
}

function handleConnectionNext(
  _nextIndex: number | string[],
  _boundIndex: number,
  _origin: string,
  _destination: string,
): void {}

export function updateConnectionResponse(
  connections: Connection[],
  connectionIndex: number,
  responseData: FlightOption[],
): void {
  const connection = connections[connectionIndex];
  if (connection && connection.refresh) {
    connection.response = responseData;
    connection.refresh = false;
  }
}

/**
 * Stores API response in connection models by call index
 * Enhanced to properly handle single API responses for round-trip scenarios
 */
export function storeApiResponseInConnections(
  connections: Connection[],
  response: {
    data?: {
      getOffers?: {
        response?: {
          connections: ConnectionData[];
          dataLists: Scalars["DataListsJson"]["output"];
        };
      };
    };
  },
  callIndex: number,
): void {
  if (
    !response?.data?.getOffers?.response?.connections ||
    callIndex >= connections.length
  ) {
    return;
  }

  const apiConnections = response.data.getOffers.response.connections;
  const dataLists = response.data.getOffers.response.dataLists;
  const sourceConnection = apiConnections[callIndex] ?? apiConnections[0];

  if (!sourceConnection) {
    connections[callIndex] = {
      ...connections[callIndex],
      response: [],
      refresh: false,
    };
    return;
  }

  const flightOptions = mapConnectionToFlightOptions(
    sourceConnection,
    dataLists,
  );
  
  // ✅ Extract filters from the complete API response (second API call)
  const filters = mapAPIResponseToFiltersModel(response);
  
  // ✅ Verify filters were extracted
  const hasFilters = filters && (
    filters.cabin?.length > 0 ||
    filters.stop?.length > 0 ||
    filters.price?.length > 0 ||
    filters.duration?.length > 0 ||
    filters.fareType?.length > 0
  );
  // ✅ Update connection with new response and filters from API
  connections[callIndex] = {
    ...connections[callIndex],
    response: flightOptions,
    filters: filters, // ✅ Store filters from second API call
    refresh: false,
  };
}
