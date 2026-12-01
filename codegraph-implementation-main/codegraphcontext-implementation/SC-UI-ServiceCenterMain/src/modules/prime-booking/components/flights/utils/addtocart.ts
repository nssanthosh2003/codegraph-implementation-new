/**
 * Add to Cart Utilities
 * Maps flight data from flightData.models to cart models (flights.models.ts)
 */

import {
  Connection as FlightConnection,
  FlightOption,
  FlightSegment,
  FlightSKU,
} from "../models/FlightResultLists/flightData.models";
import {
  Connection as CartConnection,
  ConnectingFlightCodes,
  PassengerLists,
  FlightOperators,
  AircraftNumbers,
  FarecardsData,
} from "@/common/models/flights.models";

/**
 * Maps flight data to cart model format when farecard continue button is clicked
 */
export function addToCart(
  connections: FlightConnection[],
  selectedConnectionIndex: number,
  selectedFlightIndex: number,
  selectedSKU: FlightSKU,
): CartConnection[] {
  const cartConnections: CartConnection[] = [];

  // Process all connections to build cart array
  connections.forEach((connection, connectionIndex) => {
    if (!connection.response || connection.response.length === 0) {
      return; // Skip connections without response data
    }

    // For the selected connection, use the specific flight and SKU
    // For other connections, use the first available flight option
    const flightOption =
      connectionIndex === selectedConnectionIndex
        ? connection.response[selectedFlightIndex]
        : connection.response[0];

    if (!flightOption) return;

    // Extract flight segments data
    const segments = flightOption.segments || [];
    const firstSegment = segments[0];
    const lastSegment = segments[segments.length - 1];

    if (!firstSegment || !lastSegment) return;

    // Parse date and time from first and last segments
    const departureDateTime = parseDateTime(firstSegment.dateandtime);
    const arrivalDateTime = parseDateTime(lastSegment.dateandtime);

    // Extract stops (intermediate airports)
    const stops: ConnectingFlightCodes[] = [];
    if (segments.length > 1) {
      // Add intermediate stops (exclude first departure and final arrival)
      for (let i = 0; i < segments.length - 1; i++) {
        stops.push({
          airportCodes: segments[i].arrivalLocationCode,
        });
      }
    }

    // Extract operators (airlines)
    const operators: FlightOperators[] = [];
    const uniqueOperators = new Set<string>();
    segments.forEach((segment) => {
      const operatorName =
        segment.operatorAirlineName ||
        segment.marketingAirlineCode ||
        "Unknown";
      if (!uniqueOperators.has(operatorName)) {
        uniqueOperators.add(operatorName);
        operators.push({
          operatorsName: operatorName,
        });
      }
    });

    // Extract flight numbers
    const flightNumbers: AircraftNumbers[] = [];
    segments.forEach((segment) => {
      const flightNumber = `${segment.marketingAirlineCode}${segment.marketingFlightNumber}`;
      flightNumbers.push({
        aircraftNumbers: flightNumber,
      });
    });

    // Get passengers from connection request
    const passengers: PassengerLists[] = [];
    if (connection.request?.passengers) {
      connection.request.passengers.forEach((passenger) => {
        passengers.push({
          passengerTypes: passenger.passengerTypeCode,
          passengerCounts: 1,
        });
      });
    }

    // Use selected SKU for the current connection, or first available SKU for others
    const skuToUse =
      connectionIndex === selectedConnectionIndex
        ? selectedSKU
        : getFirstAvailableSKU(flightOption);

    // Extract farecard data
    const farecard: FarecardsData = {
      SKUName: skuToUse?.SKUName || "Unknown",
      SKUCode: skuToUse?.SKUCode || "",
      totalPrice: skuToUse?.prices?.totalPrices?.[0]?.totalFare || 0,
      curCode: skuToUse?.prices?.totalPrices?.[0]?.curCode || "USD",
    };

    // Create cart connection - store only available data from source files
    const cartConnection: CartConnection = {
      depatureLocationName: firstSegment.depatureLocationCode, // Store code until we add name lookup
      depatureLocationCode: firstSegment.depatureLocationCode,
      arrivalLocationName: lastSegment.arrivalLocationCode, // Store code until we add name lookup
      arrivalLocationCode: lastSegment.arrivalLocationCode,
      depatureDate: departureDateTime.date,
      depatureTime: departureDateTime.time,
      arrivalDate: arrivalDateTime.date,
      arrivalTime: arrivalDateTime.time,
      totalDuration: flightOption.formattedDuration || "",
      stops,
      passengers,
      operators,
      flightNumbers,
      farecard,
    };

    cartConnections.push(cartConnection);
  });

  return cartConnections;
}

/**
 * Helper function to get first available SKU from flight option
 */
function getFirstAvailableSKU(flightOption: FlightOption): FlightSKU | null {
  for (const cabin of flightOption.cabins || []) {
    if (cabin.flightSKUs && cabin.flightSKUs.length > 0) {
      return cabin.flightSKUs[0];
    }
  }
  return null;
}

/**
 * Parse date and time string from flight segment
 */
function parseDateTime(dateTimeString: string): { date: string; time: number } {
  try {
    const date = new Date(dateTimeString);
    const dateStr = date.toISOString().split("T")[0]; // YYYY-MM-DD format
    const time = date.getHours() * 100 + date.getMinutes(); // HHMM format

    return {
      date: dateStr,
      time: time,
    };
  } catch (error) {
    return {
      date: new Date().toISOString().split("T")[0],
      time: 0,
    };
  }
}
