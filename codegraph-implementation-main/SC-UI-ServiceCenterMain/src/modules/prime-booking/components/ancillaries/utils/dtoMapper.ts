import { CombinedPassengerData } from "../../passengers-details";
import { FlightsData } from "@/common/models/flights.models";
import {
  FlightDetailsToLevelMap,
  Passenger,
  BoundSegment,
  FlightDetailsMap,
} from "../models/service-catalogue.model";

export function mapPassengerDTO(
  storePaxData: CombinedPassengerData[],
): Passenger[] {
  return storePaxData
    .filter((passenger) => passenger.passengerType !== "INF")
    .map((pax) => ({
      id: pax.id,
      title: pax.personalDetails.title,
      firstName: pax.personalDetails.firstName,
      lastName: pax.personalDetails.lastName,
      type: pax.passengerType,
      typeIndex: pax.typeIndex,
    }));
}

export function mapSegmentDTO(flightData: FlightsData[]): {
  boundSegments: BoundSegment[];
  flightDetailsToLevelMap: FlightDetailsToLevelMap;
  flightDetailsMap: FlightDetailsMap;
} {
  const flightDetailsToLevelMap: FlightDetailsToLevelMap = {
    Segment: [],
    Bound: [],
  };
  let flightDetailsMap: FlightDetailsMap = {};
  const boundSegments: BoundSegment[] = flightData.flatMap(
    (connection, boundIndex) => {
      const segmentEntries: BoundSegment[] = connection.flightSegments.map(
        (segment) => {
          let segmentEntry = {
            flightId: String(segment.flightId),
            boundIndex: boundIndex,
            origin: segment.departure,
            destination: segment.arrival,
            label: `${segment.departure}-${segment.arrival}`,
            operatingAirlineCode: "",
            operatingAirline: "",
          };
          flightDetailsMap[segmentEntry.flightId] = segmentEntry;
          return segmentEntry;
        },
      );

      const boundEntry: BoundSegment = {
        flightId: "*",
        boundIndex: boundIndex,
        origin: connection.flightSegments[0].departure,
        destination:
          connection.flightSegments[connection.flightSegments.length - 1]
            .arrival,
        label: `${connection.flightSegments[0].departure}-${connection.flightSegments[connection.flightSegments.length - 1].arrival}`,
        operatingAirlineCode: "",
        operatingAirline: "",
      };
      flightDetailsMap[boundEntry.boundIndex] = boundEntry;

      flightDetailsToLevelMap.Segment.push(...segmentEntries);
      flightDetailsToLevelMap.Bound.push(boundEntry);

      return [...segmentEntries, boundEntry];
    },
  );

  return { boundSegments, flightDetailsToLevelMap, flightDetailsMap };
}
