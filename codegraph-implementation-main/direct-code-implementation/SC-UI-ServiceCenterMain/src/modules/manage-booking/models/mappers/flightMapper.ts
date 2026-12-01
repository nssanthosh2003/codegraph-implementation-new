import type { ManageOverViewTab, ManageConnection, ManageSegment, ManageFlight, ManageSeat } from '../manageOrder-model';
import {
  resolveManageOrderLocationName,
  resolveManageOrderLocationDetails,
  resolveManageOrderAircraftName,
  resolveManageOrderAirlineName
} from '../resolvers/dataResolver';
import { formatManageOrderCityName, formatManageOrderDuration } from '../resolvers/formatResolver';

export function mapManageOrderOverviewTab(response: any): ManageOverViewTab {
  return { connections: mapManageOrderConnections(response) };
}

function mapManageOrderConnections(response: any): ManageConnection[] {
  if (!response.connections || !Array.isArray(response.connections)) return [];

  return response.connections.map((connection: any) => {
    const originName = resolveManageOrderLocationName(connection.originLocationCode, response.dataList);
    const destinationName = resolveManageOrderLocationName(connection.destinationLocationCode, response.dataList);

    return {
      originCode: connection.originLocationCode,
      destinationCode: connection.destinationLocationCode,
      originName: formatManageOrderCityName(originName) || connection.originLocationCode,
      destinationName: formatManageOrderCityName(destinationName) || connection.destinationLocationCode,
      duration: connection.duration,
      flightTab: mapManageOrderSegments(connection.flights, response)
    };
  });
}

function mapManageOrderSegments(flights: any[], response: any): ManageSegment[] {
  if (!Array.isArray(flights)) return [];

  return flights.map((flightConnection: any) => {
    const flightData = response.dataList?.flights?.[flightConnection.id];
    const departureDetails = resolveManageOrderLocationDetails(flightData?.departure?.locationCode, response.dataList);
    const arrivalDetails = resolveManageOrderLocationDetails(flightData?.arrival?.locationCode, response.dataList);

    return {
      departureAirportCode: flightData?.departure?.locationCode,
      departureDateTime: flightData?.departure?.dateTime,
      departureTerminal: parseInt(flightData?.departure?.terminal) || undefined,
      departureLocationName: departureDetails.locationName,
      departureAirportName: departureDetails.airportName,
      departureCountryName: departureDetails.countryName,
      departureCityCode: departureDetails.cityCode,
      arrivalCode: flightData?.arrival?.locationCode,
      arrivalDateTime: flightData?.arrival?.dateTime,
      arrivalTerminal: parseInt(flightData?.arrival?.terminal) || undefined,
      arrivalLocationCode: flightData?.arrival?.locationCode,
      arrivalLocationName: arrivalDetails.locationName,
      arrivalAirportName: arrivalDetails.airportName,
      arrivalCountryName: arrivalDetails.countryName,
      arrivalCityCode: arrivalDetails.cityCode,
      fareFamilyCode: flightConnection.fareFamilyCode,
      bookingClass: flightConnection.bookingClass,
      services: [],
      passengerTab: getManageOrderPassengerIds(response.passengers),
      flight: mapManageOrderFlight(flightData, flightConnection.id, flightConnection.connectionTime, response.dataList),
      layoverDetails: flightConnection.connectionTime ? formatManageOrderDuration(flightConnection.connectionTime) : '',
      seat: mapManageOrderSeatsForFlight(flightConnection.id, response.seats)
    };
  });
}

function mapManageOrderFlight(flightData: any, flightId: string, connectionTime?: number, dataList?: any): ManageFlight {
  if (!flightData) {
    return { id: flightId, airlineCode: '', flightNumber: 0, aircraftType: '', aircraftName: '', operator: '', operatorName: '', duration: '' };
  }

  return {
    id: flightId,
    airlineCode: flightData.marketingAirlineCode || '',
    flightNumber: parseInt(flightData.marketingFlightNumber) || 0,
    aircraftType: flightData.aircraftCode || '',
    aircraftName: resolveManageOrderAircraftName(flightData.aircraftCode, dataList),
    operator: flightData.operatingAirlineCode || flightData.marketingAirlineCode || '',
    operatorName: resolveManageOrderAirlineName(flightData.operatingAirlineCode || flightData.marketingAirlineCode, dataList),
    duration: flightData.duration ? formatManageOrderDuration(flightData.duration) : ''
  };
}

function mapManageOrderSeatsForFlight(flightId: string, seats: any[]): ManageSeat[] {
  if (!Array.isArray(seats)) return [];

  const results: ManageSeat[] = [];
  seats.forEach((seatGroup: any) => {
    if (seatGroup.flightId === flightId && Array.isArray(seatGroup.seatSelections)) {
      seatGroup.seatSelections.forEach((sel: any) => {
        results.push({
          id: seatGroup.id,
          seatNumber: sel.seatNumber || '',
          flightId,
          passengerId: sel.travelerId || '',
          paymentStatus: seatGroup.paymentStatus || null,
        });
      });
    }
  });
  return results;
}

function getManageOrderPassengerIds(passengers: any[]): string[] {
  if (!Array.isArray(passengers)) return [];
  return passengers.map((p: any) => p.id).filter(Boolean);
}
