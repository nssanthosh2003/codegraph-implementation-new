import { FlightOption } from "../../../../prime-booking/components/flights/models/FlightResultLists/flightData.models";

export type SortField =
  | "bestmatch"
  | "departure"
  | "arrival"
  | "duration"
  | "totalprice";
export type SortDirection = "asc" | "desc";

export interface SortState {
  field: SortField;
  direction: SortDirection;
}

export interface SortOption {
  label: string;
  value: SortField;
}

export const SORT_OPTIONS: SortOption[] = [
  { label: "Best Match", value: "bestmatch" },
  { label: "Departure Time", value: "departure" },
  { label: "Arrival Time", value: "arrival" },
  { label: "Duration", value: "duration" },
  { label: "Total Price", value: "totalprice" },
];

function getLowestTotalFare(flight: FlightOption): number {
  let lowest = Infinity;
  flight.cabins?.forEach((cabin) => {
    cabin.flightSKUs?.forEach((sku) => {
      const fare =
        sku.prices?.totalPrices?.[0]?.totalFare ??
        (sku.prices?.totalPrices?.[0] as any)?.totalAmount;
      if (fare != null && fare < lowest) lowest = fare;
    });
  });
  return lowest === Infinity ? 0 : lowest;
}

function getDepartureDateTime(flight: FlightOption): number {
  const dt = flight.segments?.[0]?.dateandTime;
  return dt ? new Date(dt).getTime() : 0;
}

function getArrivalDateTime(flight: FlightOption): number {
  const lastSeg = flight.segments?.[flight.segments.length - 1];
  const dt =
    lastSeg?.arrivalFormatedDate && lastSeg?.arrivalFormatedTime
      ? `${lastSeg.arrivalFormatedDate} ${lastSeg.arrivalFormatedTime}`
      : null;
  return dt ? new Date(dt).getTime() : 0;
}

export function sortFlights(
  flights: FlightOption[],
  state: SortState,
): FlightOption[] {
  const sorted = [...flights].sort((a, b) => {
    let comparison = 0;

    switch (state.field) {
      case "departure":
        comparison = getDepartureDateTime(a) - getDepartureDateTime(b);
        break;
      case "arrival":
        comparison = getArrivalDateTime(a) - getArrivalDateTime(b);
        break;
      case "duration":
        comparison = (a.duration ?? 0) - (b.duration ?? 0);
        break;
      case "totalprice":
        comparison = getLowestTotalFare(a) - getLowestTotalFare(b);
        break;
      case "bestmatch":
      default: {
        const allHaveRanking = flights.every(
          (f) => f.ranking != null && f.ranking > 0,
        );
        comparison = allHaveRanking
          ? (a.ranking ?? 0) - (b.ranking ?? 0)
          : getDepartureDateTime(a) - getDepartureDateTime(b);
        return comparison;
      }
    }

    return state.direction === "desc" ? -comparison : comparison;
  });

  return sorted;
}

export function toggleSortDirection(current: SortDirection): SortDirection {
  return current === "asc" ? "desc" : "asc";
}
