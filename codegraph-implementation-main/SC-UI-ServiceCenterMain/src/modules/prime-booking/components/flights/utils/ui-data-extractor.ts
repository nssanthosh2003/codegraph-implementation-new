/**
 * UI Data Extraction Utilities
 * Functions to extract data from models for UI components
 */
import {
  Connection,
  FlightOption,
  FlightSKU,
} from "../models/FlightResultLists/flightData.models";
import { formatCurrency } from "@/common/lib/currency-formatting";

/**
 * Get the number of flight result rows based on FlightOption array size
 */
export function getFlightResultRowsCount(connection: Connection): number {
  if (!connection || !connection.response) return 0;
  return connection.response.length;
}

/**
 * Extract origin and destination from connection
 */
export function getConnectionRoute(connection: Connection): {
  origin: string;
  destination: string;
} {
  if (!connection) {
    return { origin: "", destination: "" };
  }
  return {
    origin: connection.origin || "",
    destination: connection.destination || "",
  };
}

/**
 * Get cabin columns data from first flight option
 */
export function getCabinColumns(connection: Connection): string[] {
  if (!connection || !connection.response || connection.response.length === 0) {
    return [];
  }

  // Collect all unique cabin classes across ALL flights, preserving first-seen order
  const seen = new Set<string>();
  const cabinColumns: string[] = [];

  connection.response.forEach((flight) => {
    flight?.cabins?.forEach((cabin) => {
      if (cabin.cabinClass && !seen.has(cabin.cabinClass)) {
        seen.add(cabin.cabinClass);
        cabinColumns.push(cabin.cabinClass);
      }
    });
  });

  return cabinColumns;
}

/**
 * Get price data for specific flight and cabin column
 */
export function getPriceForFlightAndCabin(
  connection: Connection,
  flightIndex: number,
  cabinIndex: number,
): string {
  if (
    !connection ||
    !connection.response ||
    flightIndex >= connection.response.length
  ) {
    return "";
  }
  const flight = connection.response[flightIndex];
  const cabin = flight?.cabins?.[cabinIndex];
  const firstSKU = cabin?.flightSKUs?.[0];
  const totalPrice = firstSKU?.prices?.totalPrices?.[0];

  return totalPrice?.totalFare?.toString() || "";
}

/**
 * Get seats left data for a specific flight across all cabins
 */
export function getSeatsLeftForFlight(
  connection: Connection,
  flightIndex: number,
): number[] {
  if (
    !connection ||
    !connection.response ||
    flightIndex >= connection.response.length
  ) {
    return [];
  }
  const flight = connection.response[flightIndex];
  const allCabinColumns = getCabinColumns(connection);

  // Align seats to global cabin column order — use 0 if this flight has no data for that cabin
  return allCabinColumns.map((cabinClass) => {
    const cabin = flight?.cabins?.find((c) => c.cabinClass === cabinClass);
    return cabin?.flightSKUs?.[0]?.seatsLeft || 0;
  });
}

export function getPricesForFlight(
  connection: Connection,
  flightIndex: number,
): string[] {
  if (
    !connection ||
    !connection.response ||
    flightIndex >= connection.response.length
  ) {
    return [];
  }
  const flight = connection.response[flightIndex];
  const allCabinColumns = getCabinColumns(connection);

  // Align prices to global cabin column order — use empty string if this flight has no data for that cabin
  return allCabinColumns.map((cabinClass) => {
    const cabin = flight?.cabins?.find((c) => c.cabinClass === cabinClass);
    const firstSKU = cabin?.flightSKUs?.[0];
    const totalPrice = firstSKU?.prices?.totalPrices?.[0];
    return totalPrice?.totalFare?.toString() || "";
  });
}

/**
 * Get all cabin SKUs for a specific flight for farecards
 */
export function getAllCabinSKUsForFlight(
  connection: Connection,
  flightIndex: number,
  filterFareType: string[],
): FlightSKU[] {
  if (
    !connection ||
    !connection.response ||
    flightIndex >= connection.response.length
  ) {
    return [];
  }
  const flight = connection.response[flightIndex];
  const allSKUs: FlightSKU[] = [];
  flight?.cabins?.forEach((cabin) => {
    if (cabin.flightSKUs && cabin.flightSKUs.length > 0) {
      const skus =
        filterFareType.length > 0
          ? cabin.flightSKUs.filter((sku) =>
              filterFareType.includes(sku.SKUName),
            )
          : cabin.flightSKUs;
      allSKUs.push(...skus);
    }
  });

  return allSKUs;
}

/**
 * Get formatted price for SKU with discount handling
 */
export function getFormattedSKUPrice(sku: FlightSKU): {
  totalPrice: string;
  originalPrice?: string;
  currency: string;
  hasDiscount: boolean;
} {
  const totalPrice = sku?.prices?.totalPrices?.[0];
  if (!totalPrice) {
    return { totalPrice: "0", currency: "", hasDiscount: false };
  }

  const currency = totalPrice.curCode || "";
  // Handle both totalFare and totalAmount field names from API
  const total = totalPrice.totalFare || (totalPrice as any).totalAmount || 0;
  const original = totalPrice.originalPrice;
  const discount = totalPrice.discount;

  const hasDiscount =
    discount &&
    discount !== null &&
    discount !== "" &&
    original &&
    original > total;

  // Use proper currency formatting instead of toLocaleString()
  return {
    totalPrice: currency
      ? formatCurrency(total, currency).replace(/^[^\d]*\s*/, "")
      : total.toLocaleString(),
    originalPrice:
      hasDiscount && currency
        ? formatCurrency(original, currency).replace(/^[^\d]*\s*/, "")
        : hasDiscount
          ? original.toLocaleString()
          : undefined,
    currency,
    hasDiscount,
  };
}

/**
 * Get formatted duration for specific flight
 */
export function getFlightDuration(
  connection: Connection,
  flightIndex: number,
): string {
  if (
    !connection ||
    !connection.response ||
    flightIndex >= connection.response.length
  ) {
    return "";
  }
  return connection.response[flightIndex]?.formattedDuration || "";
}

/**
 * Get formatted route with duration for display
 */
export function getFormattedRoute(
  connection: Connection,
  flightIndex: number,
): string {
  const route = getConnectionRoute(connection);
  const duration = getFlightDuration(connection, flightIndex);

  return `${route.origin} → ${duration} → ${route.destination}`;
}

/**
 * Get stops information for flight
 */
export function getStopsInfo(
  connection: Connection,
  flightIndex: number,
): { stops: number; stoppingStations: string[]; totalHours: number } {
  if (
    !connection ||
    !connection.response ||
    flightIndex >= connection.response.length
  ) {
    return { stops: 0, stoppingStations: [], totalHours: 0 };
  }

  const flight = connection.response[flightIndex];
  const segments = flight?.segments || [];

  if (segments.length <= 1) {
    // Direct flight or no segments data
    const totalHours = (flight?.duration || 0) / 3600;
    return { stops: 0, stoppingStations: [], totalHours };
  }

  // Stops are the number of segments minus 1 (final destination doesn't count as a stop)
  const stops = segments.length - 1;

  // Stopping stations are the intermediate airports between origin and destination
  // For segments like MAA->DEL, DEL->JFK, JFK->LHR, stopping stations are DEL, JFK
  const stoppingStations: string[] = [];

  for (let i = 0; i < segments.length - 1; i++) {
    const currentSegment = segments[i];
    const nextSegment = segments[i + 1];

    // Add arrival airport of current segment if it matches departure of next segment
    if (
      currentSegment?.arrivalLocationCode &&
      nextSegment?.depatureLocationCode &&
      currentSegment.arrivalLocationCode === nextSegment.depatureLocationCode
    ) {
      stoppingStations.push(currentSegment.arrivalLocationCode);
    }
  }

  // Convert duration from seconds to hours for Stops component
  const totalHours = (flight?.duration || 0) / 3600;

  return {
    stops,
    stoppingStations,
    totalHours,
  };
}

/**
 * Connection Selection Utilities - Business Logic for Component Data Preparation
 * Extracted from React components to follow architectural guidelines
 */

/**
 * Determine which connection data to display for outbound/return flights
 */
export function getConnectionForDisplay(
  connections: Connection[],
  boundIndex: number,
  tripType: "oneway" | "return",
): Connection | null {
  if (!connections || connections.length === 0) return null;
  if (connections.length === 1) return connections[0];
  const targetConnection = connections.find(
    (conn) => conn.boundIndex === boundIndex,
  );
  return targetConnection || connections[0];
}

export function hasValidFlightData(connection: Connection | null): boolean {
  if (!connection) return false;
  return !!(
    connection.response?.length > 0 &&
    connection.response.some((flight) => flight?.segments?.length > 0)
  );
}

/**
 * Get display state for connection-based UI components
 */
export function getConnectionDisplayState(
  connections: Connection[],
  boundIndex: number,
  tripType: "oneway" | "return",
): {
  connection: Connection | null;
  hasData: boolean;
  isEmpty: boolean;
  isLoading: boolean;
} {
  const connection = getConnectionForDisplay(connections, boundIndex, tripType);
  const hasData = hasValidFlightData(connection);

  return {
    connection,
    hasData,
    isEmpty: !hasData,
    isLoading: false, // Can be extended with loading state logic
  };
}

/**
 * Extract price display data from connection
 */
export function extractPriceDisplayData(connection: Connection | null): {
  mainPrice: string;
  currency: string;
  taxPrice?: string;
  totalPrice: string;
  priceBreakdown: Array<{ label: string; amount: string }>;
} {
  if (!connection || !hasValidFlightData(connection)) {
    return {
      mainPrice: "0",
      currency: "USD",
      totalPrice: "0",
      priceBreakdown: [],
    };
  }
  const firstFlight = connection.response[0];
  const price = (firstFlight as any)?.price;
  const mainPrice = price?.totalPrice?.toString() || "0";
  const currency = price?.currency;
  const taxPrice = price?.taxes?.toString();
  const totalPrice = price?.grandTotal?.toString() || mainPrice;
  const priceBreakdown = [];
  if (price?.basePrice)
    priceBreakdown.push({
      label: "Base Fare",
      amount: price.basePrice.toString(),
    });
  if (price?.taxes)
    priceBreakdown.push({
      label: "Taxes & Fees",
      amount: price.taxes.toString(),
    });
  return { mainPrice, currency, taxPrice, totalPrice, priceBreakdown };
}

/**
 * Prepare flight card data for UI rendering
 */
export function prepareFlightCardData(
  connections: Connection[],
  boundIndex: number,
  tripType: "oneway" | "return",
): {
  displayState: ReturnType<typeof getConnectionDisplayState>;
  priceData: ReturnType<typeof extractPriceDisplayData>;
  flightData: {
    departureInfo: { time: string; date: string; code: string } | null;
    arrivalInfo: { time: string; date: string; code: string } | null;
    operatorInfo: {
      operatorName: string;
      operatorCode: string;
      aircraftCode: string;
    } | null;
    routeInfo: any;
  };
} {
  const displayState = getConnectionDisplayState(
    connections,
    boundIndex,
    tripType,
  );
  const priceData = extractPriceDisplayData(displayState.connection);
  let flightData = {
    departureInfo: null,
    arrivalInfo: null,
    operatorInfo: null,
    routeInfo: null,
  };

  if (displayState.hasData && displayState.connection) {
    const connection = displayState.connection;
    const flight = connection.response[0];
    const firstSegment = flight?.segments?.[0];
    const lastSegment = flight?.segments?.[flight?.segments?.length - 1];

    // Use formatted values directly from model
    const departureInfo = firstSegment
      ? {
          time: firstSegment.depatureFormatedTime || "",
          date: firstSegment.depatureFormatedDate || "",
          code: firstSegment.depatureLocationCode || "",
        }
      : null;

    const arrivalInfo = lastSegment
      ? {
          time: lastSegment.arrivalFormatedTime || "",
          date: lastSegment.arrivalFormatedDate || "",
          code: lastSegment.arrivalLocationCode || "",
        }
      : null;

    // Extract operator info directly from model data (no longer using getOperatorInfo function)
    const operatorInfo = firstSegment
      ? {
          operatorName:
            firstSegment.depatureOperatorName ||
            firstSegment.operatorAirlineName ||
            "",
          operatorCode: firstSegment.operatorAirlineCode || "",
          aircraftCode: firstSegment.aircraftCode || "",
        }
      : null;

    flightData = {
      departureInfo,
      arrivalInfo,
      operatorInfo,
      routeInfo: null,
    };
  }
  return { displayState, priceData, flightData };
}
