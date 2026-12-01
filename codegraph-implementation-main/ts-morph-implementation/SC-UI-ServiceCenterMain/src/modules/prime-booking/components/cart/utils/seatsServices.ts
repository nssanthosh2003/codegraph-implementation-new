import {
  CartSeat,
  CartService,
  CartServiceSummary,
  SeatsAndServices,
  SegmentSeat,
  SegmentService,
} from "@/modules/prime-booking/components/cart/models/SeatsServices/seatsServices.model";
import {
  CartBundleData,
  Service,
  ServicesMap,
} from "@/modules/prime-booking/components/ancillaries/models/service-catalogue.model";
import { capitalize } from "@/modules/prime-booking/components/cart/utils/capitalize-utils";
import { PassengerDetails } from "@/common/models/passenger.models";
import { FlightSegments } from "@/common/models/flights.models";
import {
  AddedSeat,
  confrimedSeats,
} from "@/modules/prime-booking/components/ancillaries/components/AncillarySeats/types/seatMapping.types";
import { formatCurrency } from "@/common/lib/currency-formatting";

function getPassengerName(
  passengerId: string,
  passengers: PassengerDetails,
): string {
  const passenger = passengers.find((p) => p.id === passengerId);
  if (!passenger) return "Passenger";
  const { title, firstName, lastName } = passenger.personalDetails;
  const titlePart = title ? `${capitalize(title)}.` : '';
  return `${titlePart}${capitalize(firstName)} ${capitalize(lastName)}`.trim();
}

function getRouteFromBounds(
  flights: FlightSegments[],
  flightId: string,
): string {
  // Handle wildcard case - if flightId is "*", use the first available flight
  if (flightId === "*" && flights && flights.length > 0) {
    const firstFlight = flights[0];
    return `${firstFlight.departure}-${firstFlight.arrival}`;
  }

  if (!flights || !Array.isArray(flights)) {
    return "UNKNOWN-UNKNOWN";
  }

  for (const flight of flights) {
    if (flight.flightId == Number(flightId)) {
      return `${flight.departure}-${flight.arrival}`;
    }
  }

  return "UNKNOWN-UNKNOWN";
}

function transformSeatsToSummary(
  addedSeats: AddedSeat[],
  flights: FlightSegments[],
  passengers: PassengerDetails,
  currency: string,
  locale: string,
): CartServiceSummary[] {
  if (!addedSeats || !Array.isArray(addedSeats) || addedSeats.length === 0) {
    return [];
  }

  const results: CartServiceSummary[] = [];

  // --- Normal seats (no bundleName) ---
  let normalTotalPrice = 0;
  let normalSeatCount = 0;

  const normalSegmentSeats: SegmentSeat[] = addedSeats.map((addedSeat) => {
    const seatsWithoutBundles = addedSeat.seat.filter(
      (seat) => !seat.bundleName,
    );
    seatsWithoutBundles.forEach((s) => {
      normalTotalPrice += Number(s.price) || 0;
      normalSeatCount += 1;
    });

    return {
      route: getRouteFromBounds(flights, addedSeat.flightID),
      flightId: addedSeat.flightID,
      seatId: addedSeat.seatID,
      noSelection: addedSeat.noSelection,
      seats: passengers.map((passenger) => ({
        passengerName: getPassengerName(passenger.id, passengers),
        ...seatsWithoutBundles.find((seat) => seat.travelerId === passenger.id),
      })),
      operatingAirline: capitalize(addedSeat.operationAirline),
    };
  });

  if (normalSeatCount > 0) {
    results.push({
      type: normalSeatCount === 1 ? "Seat" : "Seats",
      count: normalSeatCount,
      totalPrice: formatCurrency(normalTotalPrice, currency),
      items: normalSegmentSeats,
    });
  }

  // --- Bundled seats grouped by bundleType ---
  const bundleMap = new Map<
    string,
    { totalPrice: number; count: number; segmentSeats: SegmentSeat[] }
  >();

  addedSeats.forEach((addedSeat) => {
    const bundledSeats = addedSeat.seat.filter((seat) => !!seat.bundleName);
    if (bundledSeats.length === 0) return;

    const byBundleType = new Map<string, typeof bundledSeats>();
    bundledSeats.forEach((seat) => {
      const key = seat.bundleType ?? "Bundle";
      if (!byBundleType.has(key)) byBundleType.set(key, []);
      byBundleType.get(key)!.push(seat);
    });

    byBundleType.forEach((seats, bundleType) => {
      if (!bundleMap.has(bundleType)) {
        bundleMap.set(bundleType, {
          totalPrice: 0,
          count: 0,
          segmentSeats: [],
        });
      }
      const entry = bundleMap.get(bundleType)!;

      seats.forEach((s) => {
        entry.totalPrice += Number(s.price) || 0;
        entry.count += 1;
      });

      entry.segmentSeats.push({
        route: getRouteFromBounds(flights, addedSeat.flightID),
        flightId: addedSeat.flightID,
        seatId: addedSeat.seatID,
        noSelection: addedSeat.noSelection,
        seats: passengers.map((passenger) => ({
          passengerName: getPassengerName(passenger.id, passengers),
          ...seats.find((seat) => seat.travelerId === passenger.id),
        })),
        operatingAirline: capitalize(addedSeat.operationAirline),
      });
    });
  });

  bundleMap.forEach((entry, bundleType) => {
    results.push({
      type: `Seat + ${bundleType}`,
      count: entry.count,
      totalPrice: formatCurrency(entry.totalPrice, currency),
      items: entry.segmentSeats,
    });
  });

  return results;
}

function trasformServiceSummary(
  services: ServicesMap,
  passengers: PassengerDetails,
  flights: FlightSegments[],
  currency: string,
): CartServiceSummary[] {
  // Safety check: return empty array if services is null/undefined
  if (!services || typeof services !== "object") {
    return [];
  }

  const summaries: CartServiceSummary[] = [];
  // Iterate through each service type in the map
  Object.entries(services).forEach(([serviceType, boundLevelInfos]) => {
    let totalPriceNum = 0;
    let serviceCount = 0;
    const segmentServices: SegmentService[] = [];

    // Process each bound for this service type
    boundLevelInfos.forEach((boundInfo) => {
      // Add bound-level services if any
      if (boundInfo.level === 'Bound') {
        const cartServices: CartService[] = boundInfo.services.map(service => {
          const price = Number(service.price.totalAmount) * Number(service.quantity) || 0;
          totalPriceNum += price;
          serviceCount += service.quantity;

          return {
            ...service,
            price: service.price * service.quantity,
            passengerName: getPassengerName(service.passengerId, passengers)
          };
        });

        segmentServices.push({
          route: boundInfo.routeLabel,
          services: cartServices,
          noSelection: !boundInfo.serviceAvailable,
          operatingAirline: capitalize(boundInfo.segments[0]?.airlineName)
        });
      }

      // Add segment-level services
      if (boundInfo.level === "Segment") {
        boundInfo.segments.forEach((segment) => {
          const cartServices: CartService[] = segment.services.map(
            (service) => {
              const price =
                Number(service.price.totalAmount) * Number(service.quantity) || 0;
              totalPriceNum += price;
              serviceCount += 1;

              return {
                ...service,
                price: service.price.totalAmount * service.quantity,
                passengerName: getPassengerName(
                  service.passengerId,
                  passengers,
                ),
              };
            },
          );

          segmentServices.push({
            route: segment.routeLabel,
            services: cartServices,
            noSelection: !segment.isServiceAvailable,
            operatingAirline: capitalize(segment?.airlineName),
          });
        });
      }
    });

    // Create summary if there are any services
    if (serviceCount > 0) {
      summaries.push({
        type: serviceType,
        count: serviceCount,
        totalPrice: formatCurrency(totalPriceNum, currency),
        items: segmentServices,
      });
    }
  });

  return summaries;
}

function transformBundlesSummary(
  bundles: CartBundleData,
  currency: string,
): CartServiceSummary[] {
  if (!bundles || typeof bundles !== "object") {
    return [];
  }

  return Object.values(bundles)
    .map((bundleOptions) => {
      const count = bundleOptions.length;
      const totalPrice = bundleOptions.reduce(
        (sum, bundle) => sum + (bundle.price.totalAmount ?? 0),
        0,
      );

      return {
        type: bundleOptions[0]?.products.map(p=>p.unitType).join(" + "),
        count,
        totalPrice: formatCurrency(totalPrice, currency),
        items: [],
      };
    })
    .filter((summary) => summary.count > 0);
}

export function mapToSeatsAndServicesCard({
  flights,
  confirmedSeats,
  confirmedServices,
  services,
  bundles,
  passengers,
  locale = "en-US",
  actionVisible,
  currency,
}: {
  flights: FlightSegments[];
  confirmedSeats: confrimedSeats | null;
  confirmedServices: Service[];
  services: ServicesMap;
  bundles: CartBundleData
  passengers: PassengerDetails;
  locale?: string;
  actionVisible?: boolean;
  currency: string;
}): SeatsAndServices {
  const itemsSummary: CartServiceSummary[] = [];

  // Safe checking for confirmedSeats.Seat to avoid null reference errors
  const hasValidConfirmedSeats =
    confirmedSeats && confirmedSeats.Seat && Array.isArray(confirmedSeats.Seat);
  const seatsSummaries = hasValidConfirmedSeats
    ? transformSeatsToSummary(
        confirmedSeats.Seat,
        flights,
        passengers,
        currency,
        locale,
      )
    : [];
  itemsSummary.push(...seatsSummaries);

  const servicesSummary = trasformServiceSummary(
    services,
    passengers,
    flights,
    currency,
  );
  if (servicesSummary) itemsSummary.push(...servicesSummary);

  const bundlesSummary = transformBundlesSummary(bundles, currency);
  if (bundlesSummary.length > 0) itemsSummary.push(...bundlesSummary);

  // Always return the structure - conditional display handled in Cart component
  return {
    itemsSummary: itemsSummary.length > 0 ? itemsSummary : undefined,
    actionVisible,
  };
}
