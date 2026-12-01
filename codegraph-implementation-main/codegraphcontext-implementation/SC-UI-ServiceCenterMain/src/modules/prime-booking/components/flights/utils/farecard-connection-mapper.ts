import {
  Connection as FlightsConnection,
  FarecardsData,
} from "../../../../../common/models/flights.models";
import {
  FlightOption,
  FlightSegment,
  FlightSKU,
  SKUTotalPrice,
  Connection as FlightDataConnection,
} from "../models/FlightResultLists/flightData.models";

/**
 * Maps FlightData models to flights.models Connection structure
 * @param flightOption - The selected flight option from flightData.models
 * @param selectedSKU - The clicked farecard SKU data
 * @param arrayIndex - Index of the clicked array (0 for first array)
 * @param connections - Existing connections array from flightData.models
 * @returns Mapped Connection object for flights.models structure
 */
export function mapFareCardToConnection(
  flightOption: FlightOption,
  selectedSKU: FlightSKU,
  arrayIndex: number,
  connections?: FlightDataConnection[],
): FlightsConnection {
  // Get first and last segments for departure/arrival mapping
  const firstSegment = flightOption.segments?.[0];
  const lastSegment = flightOption.segments?.[flightOption.segments.length - 1];

  // Get origin and destination from the connections array at the specific index
  const currentConnection = connections?.[arrayIndex];
  const origin =
    currentConnection?.origin || firstSegment?.depatureLocationCode || "";
  const destination =
    currentConnection?.destination || lastSegment?.arrivalLocationCode || "";

  // Get SKU total price for farecard mapping
  const totalPriceData = selectedSKU?.prices?.totalPrices?.[0];

  // Extract stops codes from all segments except first departure and last arrival
  const stopsCode =
    flightOption.segments
      ?.slice(0, -1)
      ?.map((segment) => segment.arrivalLocationCode) || [];

  // Create farecard data structure
  const farecard: FarecardsData = {
    SKUName: selectedSKU?.SKUName || "",
    SKUCode: selectedSKU?.SKUCode || "",
    totalPrice: totalPriceData?.totalFare || 0,
    curCode: totalPriceData?.curCode || "",
    originalPrice: totalPriceData?.originalPrice || null,
    priceDifference: totalPriceData?.totalFare - (totalPriceData?.originalPrice || 0),
  };

  // Enhanced operator information mapping with codes and types
  const operators =
    flightOption.segments
      ?.flatMap((segment) => {
        const ops = [];

        // Add departure operator if available
        if (segment.depatureOperatorName || segment.depatureOperatorCode) {
          ops.push({
            operatorsName:
              segment.depatureOperatorName ||
              segment.operatorAirlineName ||
              segment.marketingAirlineCode ||
              "",
            operatorCode: segment.depatureOperatorCode || "",
            operatorType: "departure" as const,
          });
        }

        // Add arrival operator if different from departure
        if (segment.arrivalOperatorName || segment.arrivalOperatorCode) {
          if (segment.arrivalOperatorCode !== segment.depatureOperatorCode) {
            ops.push({
              operatorsName:
                segment.arrivalOperatorName ||
                segment.operatorAirlineName ||
                segment.marketingAirlineCode ||
                "",
              operatorCode: segment.arrivalOperatorCode || "",
              operatorType: "arrival" as const,
            });
          }
        }

        // Add marketing airline if different
        if (segment.operatorAirlineName || segment.marketingAirlineCode) {
          const marketingName =
            segment.operatorAirlineName || segment.marketingAirlineCode || "";
          if (!ops.some((op) => op.operatorsName === marketingName)) {
            ops.push({
              operatorsName: marketingName,
              operatorCode:
                segment.marketingAirlineCode ||
                segment.operatorAirlineCode ||
                "",
              operatorType: "marketing" as const,
            });
          }
        }

        return ops;
      })
      .filter((op) => op.operatorsName) || [];

  // Enhanced flight numbers mapping with marketing flight data
  const flightNumbers =
    flightOption.segments
      ?.map((segment) => ({
        flightoperatorcode:
          segment.marketingAirlineCode || segment.operatorAirlineCode || "", // Maps to flightoperatorcode
        operatorNumbers:
          segment.marketingFlightNumber || segment.flightNumber || "", // Maps to operatorNumbers
        flightNumber:
          segment.marketingFlightNumber || segment.flightNumber || "", // Additional flight number
        aircraftCode: segment.aircraftCode || "", // Aircraft code
        aircraftName: segment.aircraftName || "", // Aircraft name
      }))
      .filter((fn) => fn.operatorNumbers) || [];

  // Enhanced passenger data mapping from PassengersData to PassengerCount
  // CRITICAL: Ensure passenger data is properly mapped from connection.passengerData
  const passengersCount =
    connections &&
    connections.length > arrayIndex &&
    connections[arrayIndex]?.passengerData
      ? connections[arrayIndex].passengerData
          ?.map((passenger) => {
            const passengerType = passenger.passengerCode || ""; // ADT, CHD, INF, etc.
            const count = parseInt(passenger.passengerCounts) || 0; // Convert string to number

            return {
              passengerTypes: passengerType, // Maps passengerCode to passengerTypes
              passengerCounts: count, // Maps passengerCounts string to number
            };
          })
          .filter((p) => p.passengerTypes && p.passengerCounts > 0) // Filter valid passengers
      : []; // Default empty array if no passenger data available

  // Create Connection object with enhanced city name and passenger mapping
  // IMPORTANT: Include response field and other necessary fields from original connection
  const mappedConnection: FlightsConnection = {
    origin, // Add origin field
    destination, // Add destination field
    depatureLocationName: firstSegment?.depatureCityName || "", // Maps depatureCityName to depatureLocationName
    depatureLocationCode: firstSegment?.depatureLocationCode || "",
    arrivalLocationName: lastSegment?.arrivalCityName || "", // Maps arrivalCityName to arrivalLocationName
    arrivalLocationCode: lastSegment?.arrivalLocationCode || "",
    // Map date/time fields from FlightSegment to Connection
    depatureFormatedDate: firstSegment?.depatureFormatedDate || '',
    depatureFormatedTime: firstSegment?.depatureFormatedTime || '',
    depatureFormatedDay: firstSegment?.depatureFormatedDay || '',
    depatureYear: firstSegment?.dateandTime?.split('T')?.[0]?.split('-')?.[0] || '',
    arrivalFormatedDate: lastSegment?.arrivalFormatedDate || '',
    arrivalFormatedTime: lastSegment?.arrivalFormatedTime || '',
    arrivalFormatedDay: lastSegment?.arrivalFormatedDay || '',
    arrivalYear: lastSegment?.arrivalDateTime?.split('T')?.[0]?.split('-')?.[0] || '',
    formattedTotalDuration: flightOption?.formattedDuration || '',
    daysIndication: flightOption?.daysIndication || '',     // Map daysIndication from FlightOption to Connection
    stopsCode: stopsCode,
    passengersCount: passengersCount, // PassengersData mapped to PassengerCount
    operators: operators, // Enhanced operator mapping with codes
    flightNumbers: flightNumbers, // Marketing flight data mapped to AircraftNumbers
    farecard: farecard,
    // CRITICAL: Include response field from original connection for flight display
    response: currentConnection?.response || [],
    request: currentConnection?.request || ({} as any),
    selectedFlightId: currentConnection?.selectedFlightId || null,
    refresh: currentConnection?.refresh || false,
    boundIndex: currentConnection?.boundIndex,
    cartResponse: currentConnection?.cartResponse,
    isCartCreated: currentConnection?.isCartCreated,
    filters: currentConnection?.filters,
    passengerData: currentConnection?.passengerData,
    searchParams: currentConnection?.searchParams,
    next: currentConnection?.next || (() => {}),
  };

  return mappedConnection;
}
