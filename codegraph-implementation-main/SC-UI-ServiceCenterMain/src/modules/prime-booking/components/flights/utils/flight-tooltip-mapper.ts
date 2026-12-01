/**
 * Flight Tooltip Data Mapper
 *
 * Maps API response data to FlightTooltipData structure for tooltip display
 * Handles connection arrays, segments, layovers, and duration formatting
 */

import {
  FlightTooltip,
  FlightSegmentData,
  FlightSegmentTooltip,
} from "../models/FlightResultLists/flightTooltip.models";
import {
  getAirlineName,
  getAircraftName,
  getAirportName,
  getCityName,
  getCountryName,
  extractLayovers,
} from "./tooltip-helpers";

/**
 * API Response Interfaces (based on sample.json structure)
 */
interface APIResponse {
  data: {
    getOffers: {
      response: {
        dataLists: DataLists;
        connections: Connection[];
      };
    };
  };
}

interface DataLists {
  flights: Record<string, Flight>;
  location: Record<string, Location>;
  airline: Record<string, Airline>;
  country: Record<string, Country>;
  aircraft: Record<string, Aircraft>;
}

interface Connection {
  departureLocationCode: string;
  arrivalLocationCode: string;
  flightProducts: FlightProduct[];
}

interface FlightProduct {
  segments: Segment[];
  formatedDuration?: string;
}

interface Segment {
  flightId: string;
  formatedConnectionTime?: string;
}

interface Flight {
  marketingAirlineCode: string;
  operatingAirlineCode: string;
  marketingFlightNumber: string;
  aircraftCode: string;
  formatDuration: string;
  departure: FlightLocation;
  arrival: FlightLocation;
  duration: number;
}

interface FlightLocation {
  locationCode: string;
  formatedTime: string;
  terminal: string;
}

interface Location {
  cityName: string;
  countryCode: string;
  airportName?: string;
}

interface Airline {
  name: string;
}

interface Country {
  name: string;
}

interface Aircraft {
  name: string;
}

/**
 * Maps API response to FlightTooltip structure
 */
export function mapToFlightTooltips(apiResponse: APIResponse): FlightTooltip {
  const connections = apiResponse.data.getOffers.response.connections;
  const dataLists = apiResponse.data.getOffers.response.dataLists;

  const flightTooltipData: FlightSegmentData[] = connections.map((connection) =>
    mapConnectionToTooltipData(connection, dataLists),
  );

  return { flightTooltipData };
}

/**
 * Maps single connection to FlightSegmentData
 */
function mapConnectionToTooltipData(
  connection: Connection,
  dataLists: DataLists,
): FlightSegmentData {
  const allSegments: FlightSegmentTooltip[] = [];

  // Process each flight product in connection
  connection.flightProducts.forEach((product) => {
    const productSegments = product.segments.map((segment) =>
      mapSegmentToTooltip(segment, dataLists),
    );

    allSegments.push(...productSegments);
  });

  // Extract layovers from all segments
  const layovers = extractLayovers(allSegments);

  return {
    segments: allSegments,
    layovers,
  };
}

/**
 * Maps API segment to FlightSegmentTooltip
 */
function mapSegmentToTooltip(
  segment: Segment,
  dataLists: DataLists,
): FlightSegmentTooltip {
  const flight = dataLists.flights[segment.flightId];
  if (!flight) {
    throw new Error(`Flight not found: ${segment.flightId}`);
  }

  return {
    // Departure Information
    departureTime: flight.departure.formatedTime,
    departureAirportCode: flight.departure.locationCode,
    departureAirportName: getAirportName(
      flight.departure.locationCode,
      dataLists,
    ),
    departureCountry: getCountryName(flight.departure.locationCode, dataLists),
    departureTerminal: flight.departure.terminal,

    // Arrival Information
    arrivalTime: flight.arrival.formatedTime,
    arrivalAirportCode: flight.arrival.locationCode,
    arrivalAirportName: getAirportName(flight.arrival.locationCode, dataLists),
    arrivalCountry: getCountryName(flight.arrival.locationCode, dataLists),
    arrivalTerminal: flight.arrival.terminal,

    // Flight Information
    flightNumber: flight.marketingFlightNumber,
    marketingAirlineCode: flight.marketingAirlineCode,
    operatingAirlineCode: flight.operatingAirlineCode,
    airlineName: getAirlineName(flight.marketingAirlineCode, dataLists),

    // Aircraft Information
    aircraftCode: flight.aircraftCode,
    aircraftName: getAircraftName(flight.aircraftCode, dataLists),
  };
}
