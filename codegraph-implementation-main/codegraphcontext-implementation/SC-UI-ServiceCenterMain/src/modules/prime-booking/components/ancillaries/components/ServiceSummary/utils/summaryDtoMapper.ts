import { CombinedPassengerData } from "@/modules/prime-booking/components/passengers-details/models/PassengerDetails.models";
import { CartBundleData, Service } from "@/modules/prime-booking/components/ancillaries/models/service-catalogue.model";
import { confrimedSeats } from "@/modules/prime-booking/components/ancillaries/components/AncillarySeats/types/seatMapping.types";
import { FlightsData, Connection } from "@/common/models/flights.models";
import {
  passenger,
  segment,
  seat,
  service,
  seatsummaryList,
  servicesummaryList,
} from "../types/model";
import { useAncillaryStore } from "../../../store/ancillary.store";

export function mapPassengers(
  passengers: CombinedPassengerData[],
): passenger[] {
  return passengers.map((p) => ({
    passengerid: p.id,
    firstname: p.personalDetails?.firstName ?? "",
    lastname: p.personalDetails?.lastName ?? "",
    passengertype: p.passengerType ?? "",
  }));
}

export function mapSegments(
  flightData: FlightsData[],
  connections: Connection[] = [],
): segment[] {
  return flightData.flatMap((fd, connectionIndex) => {
    const conn = connections[connectionIndex];
    const flightLevelSegments: segment[] = fd.flightSegments.map(
      (seg, segIndex) => {
        const flightNumber = conn?.flightNumbers?.[segIndex];
        return {
          flightid: String(seg.flightId),
          boundIndex: connectionIndex,
          origin: seg.departure,
          destination: seg.arrival,
          marketingairlinecode: [
            flightNumber?.flightoperatorcode ?? seg.marketingOperatorCode ?? "",
          ].filter(Boolean),
          marketingairlinenumber: [
            flightNumber?.operatorNumbers ?? seg.marketingFlightNumber ?? "",
          ].filter(Boolean),
        };
      },
    );

    if (flightLevelSegments.length === 0) {
      return flightLevelSegments;
    }

    const origin = flightLevelSegments[0].origin;
    const destination =
      flightLevelSegments[flightLevelSegments.length - 1].destination;
    const marketingairlinecode = flightLevelSegments
      .flatMap((seg) => seg.marketingairlinecode)
      .filter(Boolean);
    const marketingairlinenumber = flightLevelSegments
      .flatMap((seg) => seg.marketingairlinenumber)
      .filter(Boolean);

    const boundLevelSegment: segment = {
      flightid: "*",
      boundIndex: connectionIndex,
      origin,
      destination,
      marketingairlinecode,
      marketingairlinenumber,
    };

    return [...flightLevelSegments, boundLevelSegment];
  });
}

export function mapSeats(confirmedSeats: confrimedSeats): seatsummaryList[] {
  return confirmedSeats.Seat.filter((addedSeat) => !addedSeat.noSelection).map(
    (addedSeat) => {
      const seatlist: seat[] = addedSeat.seat.map((detail) => ({
        passengerid: detail.travelerId,
        seatid: detail.seatID ?? "",
        seatnumber: detail.seatNumber,
        seatcharacteristics: detail.seatCharacteristics,
        seattype: detail.bundleId ? `Seat + ${detail.bundleType}` : "Seat",
        price: detail.price,
        currencycode: detail.currencyCode,
        seatcategory: (detail.price ?? 0) > 0 ? "Chargeable Seat" : "Free Seat",
        bundledService: toTitleCase(detail.bundleName!),
        bundleType: detail.bundleType,
        bundleId: detail.bundleId,
      }));
      return {
        flightid: addedSeat.flightID,
        seatlist,
      };
    },
  );
}

function normalizeBoundIndex(value: number | string | undefined): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function toTitleCase(str: string): string | undefined {
  if (!str) return;
  return str
    .toLowerCase()
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function mapServices(selectedServices: Service[]): servicesummaryList[] {
  const { serviceCatalogue } = useAncillaryStore.getState();
  const groupedByFlightAndBound = new Map<string, Service[]>();

  for (const svc of selectedServices) {
    let normalizedBoundIndex = 0;
    let key = "";

    try {
      normalizedBoundIndex = normalizeBoundIndex(svc.boundIndex);
      key = `${svc.flightId}__${normalizedBoundIndex}`;
    } catch {
      continue;
    }

    if (!groupedByFlightAndBound.has(key)) {
      groupedByFlightAndBound.set(key, []);
    }
    groupedByFlightAndBound.get(key)!.push(svc);
  }

  const result: servicesummaryList[] = [];

  for (const [groupKey, services] of groupedByFlightAndBound) {
    const [flightId] = groupKey.split("__");
    const boundIndex = normalizeBoundIndex(services[0]?.boundIndex);

    const servicelist: service[] = services.map((svc) => ({
      passengerid: svc.passengerId,
      serviceid: svc.id,
      servicecategory: svc.serviceCategory,
      servicename: svc.name,
      price: svc.price?.totalAmount,
      currencycode: serviceCatalogue?.currencyDetails?.code ?? '',
      servicecode: svc.code,
      type: svc.type,
      quantity: svc.quantity,
    }));

    result.push({
      flightid: flightId,
      servicelist,
      boundIndex,
      isBundle: false
    });
  }
  return result;
}

export function mapBundles(bundles: CartBundleData): servicesummaryList[] {
  const { serviceCatalogue } = useAncillaryStore.getState();
  const groupedByFlightAndBound = new Map<string, service[]>();

  Object.values(bundles ?? {}).forEach((bundleOptions) => {
      (bundleOptions ?? []).forEach((bundle) => {
        const normalizedBoundIndex = normalizeBoundIndex(bundle.boundIndex);
        const key = `${bundle.flightId}__${normalizedBoundIndex}`;

        const mappedBundle: service = {
          passengerid: bundle.passengerId,
          serviceid: String(bundle.id),
          servicecategory: bundle.products.map(p=>p.serviceCategory).join(' +'),
          servicename: bundle.products?.map((product) => product.name).join(' + ') || '',
          price: bundle.price?.totalAmount ??  0,
          currencycode: serviceCatalogue?.currencyDetails?.code ?? '',
          servicecode:  bundle.code,
          type:  bundle.products.map(p=>p.unitType).join(" + ") ?? 'Combo',
          quantity: 1,
        };
        const existing = groupedByFlightAndBound.get(key) ?? [];
        existing.push(mappedBundle);
        groupedByFlightAndBound.set(key, existing);
      });
  });

  return Array.from(groupedByFlightAndBound.entries()).map(([groupKey, servicelist]) => {
    let [flightid,boundIndex] = groupKey.split('__');
    
    return {
      flightid,
      servicelist,
      boundIndex:parseInt(boundIndex),
      isBundle: true
    };
  });
}

export interface SummaryDto {
  passengers: passenger[];
  segments: segment[];
  seatsummaryList: seatsummaryList[];
  servicesummaryList: servicesummaryList[];
}

export function mapSummaryDto(
  passengers: CombinedPassengerData[],
  flightData: FlightsData[],
  confirmedSeats: confrimedSeats,
  selectedServices: Service[],
  cartBundleData: CartBundleData,
  connections: Connection[] = [],
): SummaryDto {
  return {
    passengers: mapPassengers(passengers),
    segments: mapSegments(flightData, connections),
    seatsummaryList: mapSeats(confirmedSeats),
    servicesummaryList: [
      ...mapServices(selectedServices),
      ...mapBundles(cartBundleData),
    ],
  };
}
