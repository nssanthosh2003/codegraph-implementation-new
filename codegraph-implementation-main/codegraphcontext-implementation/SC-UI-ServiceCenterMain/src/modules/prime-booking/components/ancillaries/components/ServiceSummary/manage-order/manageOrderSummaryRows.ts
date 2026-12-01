import type { Service, ServicePrice } from "@/modules/prime-booking/components/ancillaries/models/service-catalogue.model";
import { mapRetrieveOrderToDisplayRows } from "../utils/retrieveOrderSummaryMapper";
import type { DisplayRow } from "../utils/summaryUtils";

export type ManageOrderSummaryView = "pending" | "purchased" | "all";

type FlightInfo = {
  departure?: { locationCode?: string };
  arrival?: { locationCode?: string };
  marketingAirlineCode?: string;
  marketingFlightNumber?: string;
};

type PassengerInfo = {
  id: string;
  passengerTypeCode?: string;
  identityDetails?: {
    firstName?: string;
    lastName?: string;
  };
};

type BoundConnection = { flights?: { id: string }[] };

const normalizePaymentStatus = (status?: string | null): string =>
  String(status ?? "").trim().toLowerCase();

export const isPaidStatus = (status?: string | null): boolean =>
  normalizePaymentStatus(status) === "paid";

function readOrderContext(retrieveOrderDetails: any) {
  const response = retrieveOrderDetails?.response ?? retrieveOrderDetails;
  const flights = (response?.dataList?.flights ?? {}) as Record<string, FlightInfo>;
  const passengers = (response?.passengers ?? []) as PassengerInfo[];
  const connections = (response?.connections ?? []) as BoundConnection[];
  const passengerMap = new Map(passengers.map((passenger) => [passenger.id, passenger]));
  return { flights, connections, passengerMap };
}

// Bound-level services use flightId '*', so the route spans the first to last flight of the bound.
function resolveFlightInfo(
  flightId: string,
  boundIndex: number | undefined,
  flights: Record<string, FlightInfo>,
  connections: BoundConnection[],
): FlightInfo | undefined {
  if (flightId !== "*" || boundIndex === undefined) {
    return flights[flightId];
  }

  const boundFlights = connections[boundIndex]?.flights;
  if (!boundFlights?.[0]) return undefined;

  const firstFlight = flights[boundFlights[0].id];
  const lastFlight = flights[boundFlights[boundFlights.length - 1].id];
  if (!firstFlight || !lastFlight) return undefined;

  const joinAll = (pick: (flight?: FlightInfo) => string | undefined) =>
    boundFlights
      .map((f) => pick(flights[f.id]))
      .filter(Boolean)
      .join(", ");

  return {
    departure: firstFlight.departure,
    arrival: lastFlight.arrival,
    marketingAirlineCode: joinAll((flight) => flight?.marketingAirlineCode),
    marketingFlightNumber: joinAll((flight) => flight?.marketingFlightNumber),
  };
}

export function buildPurchasedRows(retrieveOrderDetails: any): DisplayRow[] {
  if (!retrieveOrderDetails) return [];
  return mapRetrieveOrderToDisplayRows(retrieveOrderDetails).filter((row) =>
    isPaidStatus(row.paymentStatus),
  );
}

// Retrieved rows that are not paid, plus cart rows not already covered by them.
export function buildPendingBaseRows(
  retrieveOrderDetails: any,
  storeRows: DisplayRow[],
): DisplayRow[] {
  const { flights, connections, passengerMap } = readOrderContext(retrieveOrderDetails);

  const retrievePendingRows = retrieveOrderDetails
    ? mapRetrieveOrderToDisplayRows(retrieveOrderDetails).filter(
        (row) => !isPaidStatus(row.paymentStatus),
      )
    : [];

  if (Object.keys(flights).length === 0 && passengerMap.size === 0) {
    return [...retrievePendingRows, ...storeRows];
  }

  const deduplicatedStoreRows = storeRows.filter(
    (storeRow) =>
      !retrievePendingRows.some(
        (pendingRow) =>
          pendingRow.passengerId === storeRow.passengerId &&
          pendingRow.code === (storeRow.originalService?.code || storeRow.code) &&
          (pendingRow.flightId === storeRow.flightId ||
            (storeRow.flightId === "*" && pendingRow.flightId.startsWith("ST")) ||
            (pendingRow.flightId === "*" && storeRow.flightId.startsWith("ST"))),
      ),
  );

  const enrichedStoreRows = deduplicatedStoreRows.map((row) => {
    const flightInfo = resolveFlightInfo(
      row.flightId,
      row.originalService?.boundIndex,
      flights,
      connections,
    );
    const passengerInfo = passengerMap.get(row.passengerId);

    const origin = flightInfo?.departure?.locationCode ?? "";
    const destination = flightInfo?.arrival?.locationCode ?? "";
    const marketingAirlineCode = flightInfo?.marketingAirlineCode ?? "";
    const marketingFlightNumber = flightInfo?.marketingFlightNumber ?? "";
    const firstName = passengerInfo?.identityDetails?.firstName ?? "";
    const lastName = passengerInfo?.identityDetails?.lastName ?? "";
    const passengerName = `${firstName} ${lastName}`.trim();

    return {
      ...row,
      passengerName: passengerName || row.passengerName,
      passengerType: passengerInfo?.passengerTypeCode ?? row.passengerType,
      boundSegment: origin && destination ? `${origin}-${destination}` : row.boundSegment,
      flight: `${marketingAirlineCode}${marketingFlightNumber}`.trim() || row.flight,
    };
  });

  return [...retrievePendingRows, ...enrichedStoreRows];
}

// Services added in this session but not yet submitted (pendingAdditionServices).
export function buildPendingAdditionRows(
  pendingAdditionServices: Service[],
  retrieveOrderDetails: any,
  currencyCode: string,
): DisplayRow[] {
  if (pendingAdditionServices.length === 0) return [];

  const { flights, connections, passengerMap } = readOrderContext(retrieveOrderDetails);

  return pendingAdditionServices.map((service) => {
    const passengerInfo = passengerMap.get(service.passengerId);
    const firstName = passengerInfo?.identityDetails?.firstName ?? "";
    const lastName = passengerInfo?.identityDetails?.lastName ?? "";
    const passengerName = `${firstName} ${lastName}`.trim() || service.passengerId;
    const passengerType = passengerInfo?.passengerTypeCode ?? "";

    const flightInfo = resolveFlightInfo(
      service.flightId,
      service.boundIndex,
      flights,
      connections,
    );
    const origin = flightInfo?.departure?.locationCode ?? "";
    const destination = flightInfo?.arrival?.locationCode ?? "";
    const boundSegment = origin && destination ? `${origin}-${destination}` : "";
    const flight = `${flightInfo?.marketingAirlineCode ?? ""}${flightInfo?.marketingFlightNumber ?? ""}`.trim();

    return {
      id: `pending-${service.id}__${service.passengerId}__${service.flightId}`,
      passengerName,
      passengerType,
      serviceCategory: service.serviceCategory || service.type,
      serviceName: service.name || service.serviceCategory || "Service",
      code: service.code || "",
      boundSegment,
      flight,
      price:
        typeof service.price === "object"
          ? ((service.price as ServicePrice)?.totalAmount ?? 0)
          : (service.price ?? 0),
      quantity: service.quantity ?? 1,
      currency: currencyCode,
      rowType: "service" as const,
      flightId: service.flightId,
      passengerId: service.passengerId,
      type: service.type,
      originalService: service,
      paymentStatus: "pending" as const,
    };
  });
}

// One row per logical service/seat; later rows win so the latest edits are shown.
export function mergePendingRows(
  baseRows: DisplayRow[],
  additionRows: DisplayRow[],
): DisplayRow[] {
  return Array.from(
    new Map(
      [...baseRows, ...additionRows].map((row) => {
        const serviceKey = row.originalService
          ? `${row.originalService.id}__${row.originalService.passengerId}__${row.originalService.flightId}__${row.originalService.boundIndex}__${row.originalService.type}`
          : row.id;
        return [`${row.rowType}__${serviceKey}`, row] as const;
      }),
    ).values(),
  );
}

export function selectRowsForView(
  view: ManageOrderSummaryView,
  purchasedRows: DisplayRow[],
  pendingRows: DisplayRow[],
): DisplayRow[] {
  if (view === "purchased") return purchasedRows;
  if (view === "pending") return pendingRows;
  return [...purchasedRows, ...pendingRows];
}
