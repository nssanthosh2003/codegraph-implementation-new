import { PaxRowObj } from "../Ancillary.types";
import {
  BoundSegment,
  Service,
  ServiceDisplayOption,
} from "../models/service-catalogue.model";
import { useAncillaryStore } from "../store/ancillary.store";

export function getPassengerRowObj(
  serviceOption: ServiceDisplayOption,
  paxId: string,
): PaxRowObj {
  const { serviceCatalogue, passengers, segments } = useAncillaryStore.getState();

  const thisPaxServices = serviceOption.serviceInventoryIndex
    .map((index) => serviceCatalogue.serviceInventory.at(index))
    .filter((sku): sku is Service => Boolean(sku && sku.passengerId === paxId));
  const paxObject = passengers.find((passenger) => passenger.id === paxId);

    const appBounds = serviceOption.applicableBounds;
    const appSegments=serviceOption.applicableSegments;
    let matchingBoundSegmentData: BoundSegment[] = [];

    for (let i = 0; i < appBounds.length; i++) {
        const matchingSegment = segments.find(
            seg =>
                seg.boundIndex === parseInt(appBounds[i]) &&
                seg.flightId === appSegments[i]
        );

        if (matchingSegment) {
            matchingBoundSegmentData.push(matchingSegment);
        }
    }
  return {
    paxObject,
    price: thisPaxServices.map((service) => service.price),
    segments: matchingBoundSegmentData,
  };
}
