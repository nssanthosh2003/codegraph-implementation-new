/**
 * Splits a flight segment into legs at its technical stops for the details timeline.
 */

import {
  FlightSegment,
  FlightStop,
} from "../models/FlightResultLists/flightData.models";
import { formatSegmentData, hasTechnicalStops } from "./flight-tooltip-utils";

export interface LegPoint {
  time: string;
  code: string;
  airport: string;
  country: string;
  terminal: string;
}

export interface SegmentLeg {
  departure: LegPoint;
  arrival: LegPoint;
  duration: string;
  stop?: FlightStop;
}

export function formatLegDuration(totalMinutes: number): string {
  if (!Number.isFinite(totalMinutes) || totalMinutes <= 0) return "";
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes}m`;
  return minutes === 0 ? `${hours}hr` : `${hours}hr ${minutes}m`;
}

function getDurationBetween(from?: string, to?: string): string {
  if (!from || !to) return "";
  const diffMs = new Date(to).getTime() - new Date(from).getTime();
  return formatLegDuration(Math.round(diffMs / 60000));
}

function toLegPoint(
  stop: FlightStop,
  time: string,
  terminal: string = "",
): LegPoint {
  return {
    time,
    code: stop.locationCode,
    airport: stop.airportName,
    country: stop.countryName,
    terminal: terminal ? `T${terminal}` : "",
  };
}

export function getSegmentLegs(
  segment: FlightSegment,
  fallbackDuration: string,
): SegmentLeg[] {
  const data = formatSegmentData(segment);

  if (!hasTechnicalStops(segment)) {
    return [
      {
        departure: data.departure,
        arrival: data.arrival,
        duration: fallbackDuration,
      },
    ];
  }

  const legs: SegmentLeg[] = [];
  let departure: LegPoint = data.departure;
  let departureDateTime = segment.dateandTime;

  segment.stops!.forEach((stop) => {
    legs.push({
      departure,
      arrival: toLegPoint(stop, stop.arrivalTime),
      duration: getDurationBetween(departureDateTime, stop.arrivalDateTime),
      stop,
    });
    departure = toLegPoint(stop, stop.departureTime, stop.departureTerminal);
    departureDateTime = stop.departureDateTime;
  });

  legs.push({
    departure,
    arrival: data.arrival,
    duration: getDurationBetween(departureDateTime, segment.arrivalDateTime),
  });

  return legs;
}
