/**
 * Flight Tooltip Utility Functions
 * Business logic for formatting flight data for tooltip display
 */

import {
  FlightOption,
  FlightSegment,
} from "../../../models/FlightResultLists/flightData.models";

export const TECHNICAL_STOP_LABEL = "Technical Stop";
export const FLIGHT_CHANGE_REQUIRED_LABEL = "Flight change required";

export function hasTechnicalStops(segment: FlightSegment): boolean {
  return Array.isArray(segment?.stops) && segment.stops.length > 0;
}

/**
 * Formats flight option data into a timeline-style readable string for tooltip display
 * @param flightOption Flight option containing segments and details
 * @returns Formatted string with structured flight details
 */
export function formatFlightDetailsContent(flightOption: FlightOption): string {
  if (!flightOption?.segments || flightOption.segments.length === 0) {
    return "No flight details available";
  }

  let content = "";

  flightOption.segments.forEach((segment, index) => {
    const segmentData = formatSegmentData(segment);
    const duration = getFlightDuration(segment, flightOption);
    const isLast = isLastSegment(index, flightOption.segments);
    const nextSegment = !isLast ? flightOption.segments[index + 1] : null;

    // Departure section with bold time and location code style
    content += `${segmentData.departure.time}  ${segmentData.departure.code}\n`;
    content += `    ${segmentData.departure.airport}, ${segmentData.departure.country}`;
    if (segmentData.departure.terminal) {
      content += `, ${segmentData.departure.terminal}`;
    }
    content += "\n\n";

    // Flight duration and operator info with indentation
    content += `    ${duration || "Flight duration"} | ${segmentData.flight.operatorCode || ""}${segmentData.flight.number || ""} | `;
    content += `${segmentData.flight.aircraft || "Aircraft"} | Operated by ${segmentData.flight.operatorName || "Airline"}\n\n`;

    // Arrival section
    content += `${segmentData.arrival.time}  ${segmentData.arrival.code}\n`;
    content += `    ${segmentData.arrival.airport}, ${segmentData.arrival.country}`;
    if (segmentData.arrival.terminal) {
      content += `, ${segmentData.arrival.terminal}`;
    }
    content += "\n";

    // Layover section (if not last segment)
    if (!isLast && nextSegment?.connectionTime) {
      const layoverTime = formatLayoverTime(nextSegment.connectionTime);
      content += `\n⏱  ${layoverTime} Layover in ${segment.arrivalCityName || segmentData.arrival.airport}\n`;
    }

    // Add visual separator between segments
    if (!isLast) {
      content += "\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n";
    }
  });

  return content;
}

/**
 * Formats time for display, returning fallback if empty
 * @param time Time string to format
 * @returns Formatted time or fallback
 */
export function formatTime(time: string): string {
  return time || "--:--";
}

/**
 * Formats date for display, returning fallback if empty
 * @param date Date string to format
 * @returns Formatted date or fallback
 */
export function formatDate(date: string): string {
  return date || "";
}

/**
 * Formats layover time from minutes to readable format
 * @param connectionTimeMinutes Connection time in minutes
 * @returns Formatted layover time string
 */
export function formatLayoverTime(
  connectionTimeSeconds: number | null,
): string {
  if (!connectionTimeSeconds) return "";

  const hours = Math.floor(connectionTimeSeconds / 3600);
  const minutes = Math.floor((connectionTimeSeconds % 3600) / 60);

  if (hours === 0) {
    return `${minutes}m`;
  } else if (minutes === 0) {
    return `${hours}h`;
  } else {
    return `${hours}h ${minutes}m`;
  }
}

/**
 * Formats flight segment data for structured display
 * @param segment Flight segment data
 * @returns Formatted segment display data
 */
export function formatSegmentData(segment: FlightSegment) {
  return {
    departure: {
      time: formatTime(segment.depatureFormatedTime),
      code: segment.depatureLocationCode?.toUpperCase() || '',
      airport: segment.departureAirportName,
      country: segment.departureCountry,
      terminal: segment.departureTerminal
        ? `T${segment.departureTerminal}`
        : "",
    },
    arrival: {
      time: formatTime(segment.arrivalFormatedTime),
      code: segment.arrivalLocationCode?.toUpperCase() || '',
      airport: segment.arrivalAirportName,
      country: segment.arrivalCountry,
      terminal: segment.arrivalTerminal ? `T${segment.arrivalTerminal}` : "",
    },
    flight: {
      number: segment.marketingFlightNumber,
      operatorCode: segment.operatorAirlineCode,
      operatorName: segment.operatorAirlineName,
      aircraft: segment.aircraftName,
    },
  };
}

/**
 * Gets flight duration from segment or flight option
 * @param segment Flight segment
 * @param flightOption Complete flight option
 * @returns Formatted duration string
 */
export function getFlightDuration(
  segment: FlightSegment,
  flightOption: FlightOption,
): string {
  return segment.formatDuration || flightOption.formattedDuration || "";
}

/**
 * Determines if segment is the last in the array
 * @param index Current segment index
 * @param segments Array of segments
 * @returns Whether this is the last segment
 */
export function isLastSegment(
  index: number,
  segments: FlightSegment[],
): boolean {
  return index === segments.length - 1;
}

/**
 * Gets the next segment for connection time calculation
 * @param index Current segment index
 * @param segments Array of segments
 * @returns Next segment or null
 */
export function getNextSegment(
  index: number,
  segments: FlightSegment[],
): FlightSegment | null {
  return isLastSegment(index, segments) ? null : segments[index + 1];
}
