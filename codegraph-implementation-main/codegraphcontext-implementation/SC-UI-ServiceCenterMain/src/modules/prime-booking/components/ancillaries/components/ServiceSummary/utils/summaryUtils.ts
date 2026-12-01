import type { SummaryDto } from "./summaryDtoMapper";
import type { passenger, segment } from "../types/model";
import type { Service } from "@/modules/prime-booking/components/ancillaries/models/service-catalogue.model";

export interface DisplayRow {
  id: string;
  passengerName: string;
  passengerType: string;
  serviceCategory: string;
  serviceName: string;
  code: string;
  boundSegment: string;
  flight: string;
  price: number;
  quantity: number;
  currency: string;
  codeHref?: string;
  /** discriminates seat rows from service rows */
  rowType: "seat" | "service" | "service combo";
  flightId: string;
  passengerId: string;
  /** seat-only: the seatID used by handleDeleteSeat */
  seatId?: string;
  bundleId?: string;
  /** service-only: original Service object for handleServicesEdit/Delete */
  originalService?: Service;

  type: string;
  paymentStatus?: string | null;
}

function findPassenger(
  passengers: passenger[],
  id: string,
): passenger | undefined {
  return passengers.find((p) => p.passengerid === id);
}

function normalizeBoundIndex(
  value: number | string | undefined,
): number | undefined {
  if (value === undefined || value === null || value === "") {
    return undefined;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function findSegment(
  segments: segment[],
  flightid: string,
  boundIndex?: number,
): segment | undefined {
  const normalizedBoundIndex = normalizeBoundIndex(boundIndex);

  if (normalizedBoundIndex === undefined) {
    return segments.find((s) => s.flightid === flightid);
  }

  return segments.find(
    (s) =>
      s.flightid === flightid &&
      normalizeBoundIndex(s.boundIndex) === normalizedBoundIndex,
  );
}

function formatName(p: passenger): string {
  return `${p.firstname} ${p.lastname}`;
}

function formatFlightLabel(seg: segment | undefined): string {
  if (!seg) return "";

  const codes = seg.marketingairlinecode ?? [];
  const numbers = seg.marketingairlinenumber ?? [];
  const maxLength = Math.max(codes.length, numbers.length);

  if (maxLength === 0) return "";

  const labels: string[] = [];
  for (let i = 0; i < maxLength; i += 1) {
    const code = codes[i] ?? "";
    const number = numbers[i] ?? "";
    const label = `${code}${number}`.trim();
    if (label) labels.push(label);
  }

  return labels.join(", ");
}

export function mapSummaryDtoToDisplayRows(dto: SummaryDto): DisplayRow[] {
  const rows: DisplayRow[] = [];

  for (const seatGroup of dto.seatsummaryList) {
    const seg = findSegment(dto.segments, seatGroup.flightid);
    const boundSegment = seg
      ? `${seg.origin}-${seg.destination}`
      : seatGroup.flightid;
    const flight = formatFlightLabel(seg);

    for (const seat of seatGroup.seatlist) {
      const pax = findPassenger(dto.passengers, String(seat.passengerid));
      rows.push({
        id: `seat-${seatGroup.flightid}-${seat.seatid}-${seat.passengerid}`,
        passengerName: pax ? formatName(pax) : String(seat.passengerid),
        passengerType: pax?.passengertype ?? "",
        // serviceCategory: seat.seatcategory,
        serviceCategory: seat.bundleType ? `Seat + ${seat.bundleType}` : "Seat",
        serviceName: `${seat.seatcategory} (${seat.seatnumber}) ${seat.bundledService ? `+ ${seat.bundledService}` : ``}`,
        code: seat.seattype,
        boundSegment,
        flight,
        price: seat.price,
        quantity: 1,
        currency: seat.currencycode,
        rowType: "seat",
        flightId: seatGroup.flightid,
        passengerId: String(seat.passengerid),
        seatId: seat.seatid,
        bundleId: seat.bundleId,
        type: seat.seattype,
      });
    }
  }

  for (const serviceGroup of dto.servicesummaryList) {
    const seg = findSegment(
      dto.segments,
      serviceGroup.flightid,
      serviceGroup.boundIndex,
    );
    const boundSegment = seg
      ? `${seg.origin}-${seg.destination}`
      : serviceGroup.flightid;
    const flight = formatFlightLabel(seg);

    for (const svc of serviceGroup.servicelist) {
      const pax = findPassenger(dto.passengers, svc.passengerid);
      const originalService: Service = {
        id: svc.serviceid,
        code: svc.servicecode,
        passengerId: svc.passengerid,
        flightId: serviceGroup.flightid,
        boundIndex: serviceGroup.boundIndex,
        serviceCategory: svc.servicecategory,
        name: svc.servicename,
        unitCapping: 0,
        serviceCapping: 0,
        oncePerPassengerPerFlight: false,
        quantity: svc.quantity,
        price: {
          totalAmount: svc.price,
          baseAmount: svc.price,
          discount: null,
        },
        quota: null,
        type: svc.type,
      };
      rows.push({
        id: `svc-${svc.serviceid}`,
        passengerName: pax ? formatName(pax) : svc.passengerid,
        passengerType: pax?.passengertype ?? "",
        serviceCategory: svc.servicecategory,
        serviceName: svc.servicename,
        code: svc.servicecode,
        boundSegment,
        flight,
        price: svc.price * svc.quantity,
        quantity: svc.quantity,
        currency: svc.currencycode,
        rowType: serviceGroup.isBundle ? "service combo" : "service",
        flightId: serviceGroup.flightid,
        passengerId: svc.passengerid,
        originalService,
        type: svc.type,
      });
    }
  }

  return rows;
}
