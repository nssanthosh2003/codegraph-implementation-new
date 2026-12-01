import { CombinedPassengerData } from "../../passengers-details";
import { FlightsData } from "@/common/models/flights.models";
import {
  FlightDetailsToLevelMap,
  Passenger,
  BoundSegment,
  FlightDetailsMap,
  ServiceRegistrySource,
} from "../models/service-catalogue.model";
import { ServiceRegistryItem } from "../models/service-catalogue.model";
import { ConflictResolveItem } from "../Ancillary.types";
import { useAncillaryStore } from "../store/ancillary.store";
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

export function getConflictResolveItem(serviceRegistryItems: ServiceRegistryItem[]): ConflictResolveItem[] {
  const { flightDetailsMap, passengers, serviceCatalogue } = useAncillaryStore.getState();
  const currencyCode = serviceCatalogue.currencyDetails?.code ?? '';

  const conflictedItems: ConflictResolveItem[] = serviceRegistryItems.map(item=>{
    switch (item.source){
      case ServiceRegistrySource.seatCombo:
        const seatCombo = item.seatCombo!
        return {
          conflictType: item.source,
          flight: flightDetailsMap[seatCombo.flightID],
          pax: passengers.find(pax => pax.id == seatCombo.seat.at(0)?.travelerId)!,
          existingService: `Seat + ${seatCombo.seat.at(0)!.bundleName!}`,
          existingServicePrice: seatCombo.seat.at(0)!.price,
        }
      case ServiceRegistrySource.serviceCombo:
        const serviceCombo = item.serviceCombo!
        return {
          conflictType: item.source,
          flight: flightDetailsMap[serviceCombo.flightId],
          pax: passengers.find(pax => pax.id == serviceCombo.passengerId),
          existingService: serviceCombo.products.map(p=>p.name).join(" + "),
          existingServicePrice: `${currencyCode} ${serviceCombo.price.totalAmount}`,
        }
      case ServiceRegistrySource.service:
        const service = item.service!
        return {
          conflictType: item.source,
          flight: flightDetailsMap[service.flightId],
          pax: passengers.find(pax => pax.id == service.passengerId),
          existingService: service.name,
          existingServicePrice: `${currencyCode} ${service.price.totalAmount}`,
        }
    }
  })

  return conflictedItems;
}