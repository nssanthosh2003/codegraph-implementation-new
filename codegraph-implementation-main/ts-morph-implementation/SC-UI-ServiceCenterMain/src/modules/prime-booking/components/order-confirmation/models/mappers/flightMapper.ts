/**
 * Flight Mapper
 * 
 * Handles mapping of flight, connection, and segment data from API responses.
 * Focused on flight-specific transformations and data structuring.
 */

import type { OverViewTab, Connection, Segment, Flight, Seat } from '../orderConfirmation-model';
import { 
  resolveLocationName, 
  resolveAirportName, 
  resolveCityCode, 
  resolveCountryName,
  resolveAircraftName,
  resolveAirlineName,
  resolveLocationDetails
} from '../resolvers/dataResolver';
import { 
  formatDuration, 
  formatCityName, 
  formatProperCase 
} from '../resolvers/formatResolver';
import { resolveServiceStatus } from '../config/serviceCategories';

/**
 * Maps overview tab data including connections and flights
 * @param response - API response containing flight data
 * @returns Structured overview tab data
 */
export function mapOverviewTab(response: any): OverViewTab {
  return {
    connections: mapConnections(response)
  };
}

/**
 * Maps connections data from API response
 * @param response - Complete API response with connections and dataList
 * @returns Array of structured connection objects
 */
export function mapConnections(response: any): Connection[] {
  if (!response.connections || !Array.isArray(response.connections)) {
    return [];
  }

  return response.connections.map((connection: any) => {
    // Resolve location names using data resolver
    const originName = resolveLocationName(connection.originLocationCode, response.dataList);
    const destinationName = resolveLocationName(connection.destinationLocationCode, response.dataList);
   
    return {
      originCode: connection.originLocationCode,
      destinationCode: connection.destinationLocationCode,
      originName: formatCityName(originName) || connection.originLocationCode,
      destinationName: formatCityName(destinationName) || connection.destinationLocationCode,
      duration: connection.duration,
      flightTab: mapSegments(connection.flights, response)
    };
  });
}

/**
 * Maps flight segments/legs with enhanced location resolution
 * @param flights - Array of flight objects from API
 * @param response - Complete API response for data resolution
 * @returns Array of structured segment objects
 */
export function mapSegments(flights: any[], response: any): Segment[] {
  if (!Array.isArray(flights)) {
    return [];
  }

  return flights.map((flightConnection: any) => {
    const flightData = response.dataList?.flights?.[flightConnection.id];
    
    // Resolve departure location details
    const departureDetails = resolveLocationDetails(
      flightData?.departure?.locationCode, 
      response.dataList
    );
    
    // Resolve arrival location details
    const arrivalDetails = resolveLocationDetails(
      flightData?.arrival?.locationCode, 
      response.dataList
    );

    return {
      // Departure information
      departureAirportCode: flightData?.departure?.locationCode,
      departureDateTime: flightData?.departure?.dateTime,
      departureTerminal: parseInt(flightData?.departure?.terminal) || undefined,
      departureLocationName: departureDetails.locationName,
      departureAirportName: departureDetails.airportName,
      departureCountryName: departureDetails.countryName,
      departureCityCode: departureDetails.cityCode,
      
      // Arrival information
      arrivalCode: flightData?.arrival?.locationCode,
      arrivalDateTime: flightData?.arrival?.dateTime,
      arrivalTerminal: parseInt(flightData?.arrival?.terminal) || undefined,
      arrivalLocationCode: flightData?.arrival?.locationCode,
      arrivalLocationName: arrivalDetails.locationName,
      arrivalAirportName: arrivalDetails.airportName,
      arrivalCountryName: arrivalDetails.countryName,
      arrivalCityCode: arrivalDetails.cityCode,
      
      // Flight details
      fareFamilyCode: flightConnection.fareFamilyCode,
      bookingClass: flightConnection.bookingClass,
      fareCode: flightConnection.fareCode,
      services: [], // Will be mapped separately in servicesTab
      passengerTab: getPassengerIds(response.passengers),
      flight: mapFlight(flightData, flightConnection.id, flightConnection.connectionTime, response.dataList),
      layoverDetails: flightConnection.connectionTime ? formatDuration(flightConnection.connectionTime) : '',
      seat: mapSeatsForFlight(flightConnection.id, response.seats, response.dataList)
    };
  });
}

/**
 * Maps individual flight information with resolved references
 * @param flightData - Raw flight data from API
 * @param flightId - Flight identifier
 * @param connectionTime - Connection time in seconds
 * @param dataList - Data lists for resolution
 * @returns Structured flight object
 */
export function mapFlight(
  flightData: any, 
  flightId: string, 
  connectionTime?: number, 
  dataList?: any
): Flight {
  if (!flightData) {
    return {
      id: flightId,
      airlineCode: '',
      flightNumber: 0,
      aircraftType: '',
      aircraftName: '',
      operator: '',
      operatorName: '',
      duration: ''
    };
  }

  // Resolve aircraft and operator names using data resolver
  const resolvedAircraftName = resolveAircraftName(flightData.aircraftCode, dataList);
  const resolvedOperatorName = resolveAirlineName(flightData.marketingAirlineCode, dataList);

  return {
    id: flightId,
    airlineCode: flightData.marketingAirlineCode,
    flightNumber: parseInt(flightData.marketingFlightNumber) || 0,
    aircraftType: flightData.aircraftCode,
    aircraftName: formatProperCase(resolvedAircraftName),
    operator: flightData.marketingAirlineCode,
    operatorName: formatProperCase(resolvedOperatorName),
    duration: formatDuration(flightData.duration)
  };
}

/**
 * Extracts passenger IDs from passenger array
 * @param passengers - Array of passenger objects
 * @returns Array of passenger IDs
 */
function getPassengerIds(passengers: any[]): string[] {
  if (!Array.isArray(passengers)) return [];
  
  return passengers
    .filter(passenger => passenger?.id)
    .map(passenger => passenger.id);
}

/**
 * Maps seats for a specific flight
 * @param flightId - Flight identifier to filter seats
 * @param seats - Array of all seat data from API response
 * @returns Array of seats for the specified flight
 */
function mapSeatsForFlight(flightId: string, seats: any[], dataList?: any): Seat[] {
  if (!Array.isArray(seats) || !flightId) return [];

  const results: Seat[] = [];

  // The API may return one seat group per passenger for the same flight,
  // so filter ALL matching groups (not just the first) to get every passenger's seat.
  seats
    .filter((seatGroup) => seatGroup.flightId === flightId && Array.isArray(seatGroup.seatSelections))
    .forEach((seatGroup) => {
      const rawStatusCode: string = seatGroup.statusCode || '';
      const resolvedStatus = resolveServiceStatus(rawStatusCode, dataList);
      const seatPrice = seatGroup.price?.totalPrices?.[0]?.totalAmount ?? 0;
      const seatCurrency = seatGroup.price?.totalPrices?.[0]?.currencyCode ?? '';

      seatGroup.seatSelections.forEach((selection: any) => {
        results.push({
          id: seatGroup.id || '',
          seatNumber: selection.seatNumber || '',
          flightId: flightId,
          passengerId: selection.travelerId || '',
          statusCode: rawStatusCode,
          status: resolvedStatus,
          price: seatPrice,
          currencyCode: seatCurrency,
        });
      });
    });

  const uniqueSeatSelections = new Set<string>();

  return seats
    .filter((seatData) => seatData?.flightId === flightId)
    .flatMap((seatGroup) => {
      if (!Array.isArray(seatGroup?.seatSelections)) {
        return [];
      }

      return seatGroup.seatSelections.flatMap((selection: any) => {
        const seatNumber = selection?.seatNumber || '';
        const passengerId = selection?.travelerId || '';
        const selectionKey = `${flightId}:${passengerId}:${seatNumber}`;

        if (uniqueSeatSelections.has(selectionKey)) {
          return [];
        }

        uniqueSeatSelections.add(selectionKey);

        return {
          id: seatGroup.id || '',
          seatNumber,
          flightId,
          passengerId
        };
      });
    });
}