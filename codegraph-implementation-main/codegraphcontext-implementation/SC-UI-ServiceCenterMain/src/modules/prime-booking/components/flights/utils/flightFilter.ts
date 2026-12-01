import { Connection } from "../models/FlightResultLists/flightData.models";
import { getCabinColumns } from "./index";

export function handleCabinSelectionChange(
  currentSelection: string | string[],
  newValue: string,
): string {
  let currentCabins: string[] = [];

  if (currentSelection) {
    // Handle both string and string[] types
    currentCabins =
      typeof currentSelection === "string"
        ? currentSelection.split(",")
        : currentSelection;
  }
  if (newValue.length === 0) {
    return "";
  }
  if (currentCabins.includes(newValue?.[0])) {
    const result = currentCabins
      .filter((cabin) => cabin !== newValue?.[0])
      .join(",");
    return result;
  } else {
    return [...currentCabins, newValue].filter(Boolean).join(",");
  }
}

export function getCabinHighlightInfo(
  connection: Connection,
  selectedCabins: string,
) {
  if (!connection || !selectedCabins) {
    return [];
  }

  if (selectedCabins.length === 0) {
    return [];
  }
  const cabinColumns = getCabinColumns(connection);
  const selectedCabinList = selectedCabins.split(",").filter(Boolean);

  return cabinColumns.map((cabinClass, index) => ({
    columnIndex: index,
    cabinClass,
    isHighlighted: selectedCabinList.includes(cabinClass),
  }));
}

/**
 * Get flight filtering information for hiding flights based on stop criteria
 */
export function getStopFilterInfo(
  connection: Connection,
  selectedStops: string,
) {
  if (!connection?.response || !selectedStops || selectedStops.length === 0) {
    return [];
  }

  return connection.response.map((flight, index) => {
    const stopCount = flight.segments.length - 1;
    let flightStopLabel = "";

    if (stopCount === 0) {
      flightStopLabel = "Non stop";
    } else if (stopCount === 1) {
      flightStopLabel = "1 Stop";
    } else {
      flightStopLabel = "2+ Stops"; // Always use "2+ Stops" for 2 or more stops
    }

    // Determine if flight should be hidden based on selected filter
    let shouldHide = false;
    if (selectedStops === "Non stop") {
      shouldHide = stopCount !== 0;
    } else if (selectedStops === "1 Stop") {
      shouldHide = stopCount !== 1;
    } else if (selectedStops === "2+ Stops") {
      shouldHide = stopCount < 2;
    }

    return {
      flightIndex: index,
      stopCount: stopCount,
      stopLabel: flightStopLabel,
      shouldHide: shouldHide,
    };
  });
}

/**
 * Check if flight should be hidden based on stop filter
 */
export function shouldHideFlight(flight: any, selectedStops: string): boolean {
  if (!selectedStops || selectedStops.length === 0) {
    return false;
  }

  const stopCount = flight.segments.length - 1;

  // Check if flight matches the selected stop filter
  if (selectedStops === "Non stop") {
    return stopCount !== 0;
  } else if (selectedStops === "1 Stop") {
    return stopCount !== 1;
  } else if (selectedStops === "2+ Stops") {
    return stopCount < 2;
  }

  return false; // If no matching filter, show the flight
}

type TimeWindowRange = {
  startHour: number;
  startMinutes: number;
  endHour: number;
  endMinutes: number;
};

/**
 * Parse time window string from API to extract start and end times.
 * Supports formats like: "Morning (00:00 - 11:59)", "Afternoon (12:00 - 16:59)"
 * Handles different dash types: hyphen (-), en-dash (–), em-dash (—)
 * @returns { startHour, startMinutes, endHour, endMinutes } or null if parsing fails
 */
export function parseTimeWindowRange(
  timeWindowString: string,
): TimeWindowRange | null {
  if (!timeWindowString) return null;

  // Pattern to match formats like "(12:00 - 18:00)" or "(06:00 - 12:00)"
  // Handles different dash characters: - (hyphen), – (en-dash), — (em-dash)
  const timeRangeMatch = timeWindowString.match(
    /\((\d{1,2}):(\d{2})\s*[-–—]\s*(\d{1,2}):(\d{2})\)/,
  );

  if (timeRangeMatch) {
    const startHour = parseInt(timeRangeMatch[1], 10);
    const startMinutes = parseInt(timeRangeMatch[2], 10);
    const endHour = parseInt(timeRangeMatch[3], 10);
    const endMinutes = parseInt(timeRangeMatch[4], 10);
    return { startHour, startMinutes, endHour, endMinutes };
  }

  return null;
}

/**
 * Extract hour and minutes from ISO 8601 datetime string WITHOUT timezone conversion.
 * This preserves the local departure time (e.g., "2026-04-16T14:30:00.000+05:30" returns hour=14, minutes=30)
 * Using Date.getHours() would convert to browser's local timezone which is incorrect.
 */
function extractLocalTimeFromISO(
  isoString: string,
): { hour: number; minutes: number } | null {
  if (!isoString) return null;

  // Match ISO 8601 time portion: T14:30:00 or T14:30
  const timeMatch = isoString.match(/T(\d{2}):(\d{2})/);
  if (timeMatch) {
    return {
      hour: parseInt(timeMatch[1], 10),
      minutes: parseInt(timeMatch[2], 10),
    };
  }

  return null;
}

/**
 * Extract hour and minutes from formatted time string like "17:10" or "09:30"
 */
function extractTimeFromFormattedString(
  timeString: string,
): { hour: number; minutes: number } | null {
  if (!timeString) return null;

  // Match HH:MM format
  const timeMatch = timeString.match(/^(\d{1,2}):(\d{2})$/);
  if (timeMatch) {
    return {
      hour: parseInt(timeMatch[1], 10),
      minutes: parseInt(timeMatch[2], 10),
    };
  }

  return null;
}

/**
 * Check if a given local time falls within a time range.
 * Uses minute precision and inclusive end boundaries (e.g., 11:59 is included).
 */
function isTimeInRange(
  hour: number,
  minutes: number,
  timeRange: TimeWindowRange,
): boolean {
  const currentTotalMinutes = hour * 60 + minutes;
  const startTotalMinutes =
    timeRange.startHour * 60 + timeRange.startMinutes;
  const endTotalMinutesRaw = timeRange.endHour * 60 + timeRange.endMinutes;
  const endTotalMinutes =
    timeRange.endHour === 24 && timeRange.endMinutes === 0
      ? 24 * 60 - 1
      : endTotalMinutesRaw;

  if (endTotalMinutes < startTotalMinutes) {
    return (
      currentTotalMinutes >= startTotalMinutes ||
      currentTotalMinutes <= endTotalMinutes
    );
  }

  return (
    currentTotalMinutes >= startTotalMinutes &&
    currentTotalMinutes <= endTotalMinutes
  );
}

/**
 * Check if flight should be hidden based on time window filter.
 * Checks multiple time sources: depatureFormatedTime (UI display) prioritized over dateandTime (ISO)
 * Time window comes from API in format like "Afternoon (12:00 - 16:59)"
 * Flight is hidden if its departure time is NOT within the selected time window.
 */
export function shouldHideFlightByTimeWindow(
  flight: any,
  selectedTimeWindow: string,
): boolean {
  if (!selectedTimeWindow) return false;

  // Parse the time range from the selected time window FIRST
  const timeRange = parseTimeWindowRange(selectedTimeWindow);

  if (!timeRange) {
    // If we can't parse the time range, don't filter (show all)
    return false;
  }

  // Try multiple sources for departure time
  let localTime: { hour: number; minutes: number } | null = null;

  // Get first segment
  const firstSegment = flight?.segments?.[0];

  // Source 1: depatureFormatedTime (formatted time like "17:10") - PRIORITIZE THIS
  // This matches what users see in the UI
  if (firstSegment?.depatureFormatedTime) {
    localTime = extractTimeFromFormattedString(
      firstSegment.depatureFormatedTime,
    );
  }

  // Source 2: flight.departure.formatedTime (direct formatted time)
  if (!localTime && flight?.departure?.formatedTime) {
    localTime = extractTimeFromFormattedString(flight.departure.formatedTime);
  }

  // Source 3: dateandTime (ISO 8601 format) - USE AS FALLBACK ONLY
  // This may have timezone adjustments that don't match UI display
  if (!localTime && firstSegment?.dateandTime) {
    localTime = extractLocalTimeFromISO(firstSegment.dateandTime);
  }

  // Source 4: flight.departure.dateTime (ISO fallback)
  if (!localTime && flight?.departure?.dateTime) {
    localTime = extractLocalTimeFromISO(flight.departure.dateTime);
  }

  // If no valid time found, don't filter (show the flight)
  if (!localTime) return false;

  // Hide flight if departure time is NOT within the selected window
  const isWithinRange = isTimeInRange(
    localTime.hour,
    localTime.minutes,
    timeRange,
  );
  return !isWithinRange;
}

/**
 * Check if flight should be hidden based on arrival time filter (multiple selection).
 * Checks the last segment's arrivalFormatedTime against all selected time windows.
 * Flight is shown if its arrival time matches ANY of the selected windows.
 */
export function shouldHideFlightByArrivalTime(
  flight: any,
  selectedArrivalTimes: string[],
): boolean {
  if (!selectedArrivalTimes || selectedArrivalTimes.length === 0) return false;

  const lastSegment = flight?.segments?.[flight.segments.length - 1];

  let localTime: { hour: number; minutes: number } | null = null;

  if (lastSegment?.arrivalFormatedTime) {
    localTime = extractTimeFromFormattedString(lastSegment.arrivalFormatedTime);
  }

  if (!localTime) return false;

  // Show flight if it matches ANY selected arrival time window
  const matchesAny = selectedArrivalTimes.some((timeWindow) => {
    const timeRange = parseTimeWindowRange(timeWindow);
    if (!timeRange) return false;
    return isTimeInRange(localTime.hour, localTime.minutes, timeRange);
  });

  return !matchesAny;
}

/**
 * Parse duration filter strings into min/max hour values.
 * Supports: "6h - 12h", "over 12h", "under 6h"
 * Returns null for unrecognized patterns (shows all flights)
 */
export function parseDurationFilter(
  durationString: string,
): { min: number; max: number } | null {
  if (!durationString) return null;

  // Range pattern: "6h - 12h"
  const rangeMatch = durationString.match(
    /(\d+)\s*h(?:r)?\s*-\s*(\d+)\s*h(?:r)?/i,
  );
  if (rangeMatch) {
    return {
      min: parseInt(rangeMatch[1], 10),
      max: parseInt(rangeMatch[2], 10),
    };
  }

  // Over pattern: "over 12h"
  const overMatch = durationString.match(/over\s+(\d+)\s*h(?:r)?/i);
  if (overMatch) {
    return {
      min: parseInt(overMatch[1], 10),
      max: Infinity,
    };
  }

  // Under pattern: "under 6h"
  const underMatch = durationString.match(/under\s+(\d+)\s*h(?:r)?/i);
  if (underMatch) {
    return {
      min: 0,
      max: parseInt(underMatch[1], 10),
    };
  }

  return null; // No pattern match, show all flights
}

/**
 * Parse formattedDuration string like '8hr 50m' into decimal hours
 */
function parseFormattedDuration(durationStr: string): number {
  if (!durationStr || typeof durationStr !== "string") return NaN;

  const hourMatch = durationStr.match(/(\d+)\s*h(?:r)?/i);
  const minuteMatch = durationStr.match(/(\d+)\s*m(?:in)?/i);

  const hours = hourMatch ? parseInt(hourMatch[1], 10) : 0;
  const minutes = minuteMatch ? parseInt(minuteMatch[1], 10) : 0;

  return hours + minutes / 60;
}

export function shouldHideFlightByDuration(
  flight: any,
  selectedDuration: string,
): boolean {
  if (!selectedDuration) return false;

  const durationRange = parseDurationFilter(selectedDuration);
  if (!durationRange) return false;

  let flightDurationHours: number = NaN;

  // Try primary duration property (formatted string)
  if (flight?.formattedDuration) {
    if (typeof flight.formattedDuration === "string") {
      flightDurationHours = parseFormattedDuration(flight.formattedDuration);
    } else {
      flightDurationHours = Number(flight.formattedDuration);
    }
  }
  // Fallback: try seconds-based duration
  else if (flight?.duration) {
    const durationInSeconds = Number(flight.duration);
    if (!isNaN(durationInSeconds)) {
      flightDurationHours = durationInSeconds / 3600;
    }
  }
  // Additional fallbacks
  else if (flight?.totalDuration) {
    flightDurationHours = Number(flight.totalDuration);
  } else if (flight?.flightDuration) {
    flightDurationHours = Number(flight.flightDuration);
  }

  // If no valid duration found, don't filter
  if (isNaN(flightDurationHours)) return false;

  // Convert to minutes and compare with filter range
  const flightDurationMinutes = flightDurationHours * 60;
  const minMinutes = durationRange.min * 60;
  const maxMinutes =
    durationRange.max === Infinity ? Infinity : durationRange.max * 60;

  return (
    flightDurationMinutes < minMinutes || flightDurationMinutes > maxMinutes
  );
}

/**
 * Parse price range filter string like "100-300" into min/max values
 * @param priceRangeString - price range in format "min-max"
 * @returns {min, max} object or null if invalid
 */
export function parsePriceRangeFilter(
  priceRangeString: string,
): { min: number; max: number } | null {
  if (!priceRangeString) return null;

  const rangeParts = priceRangeString.split("-");
  if (rangeParts.length !== 2) return null;

  const min = parseInt(rangeParts[0], 10);
  const max = parseInt(rangeParts[1], 10);

  if (isNaN(min) || isNaN(max)) return null;

  return { min, max };
}

/**
 * Check if flight should be hidden based on price range filter
 * @param flight - flight data
 * @param selectedPriceRange - selected price range string like "100-300"
 * @returns true if flight should be hidden, false otherwise
 */
export function shouldHideFlightByPriceRange(
  flight: any,
  selectedPriceRange: string,
): boolean {
  if (!selectedPriceRange) return false;

  const priceRange = parsePriceRangeFilter(selectedPriceRange);
  if (!priceRange) return false;

  // Get all prices from this flight's cabins
  const flightPrices: number[] = [];

  if (flight?.cabins) {
    flight.cabins.forEach((cabin: any) => {
      if (cabin?.flightSKUs) {
        cabin.flightSKUs.forEach((sku: any) => {
          const totalPrice = sku?.prices?.totalPrices?.[0];
          if (totalPrice) {
            const price = totalPrice.totalFare || totalPrice.totalAmount;
            if (price && typeof price === "number" && price > 0) {
              flightPrices.push(price);
            }
          }
        });
      }
    });
  }

  // If no prices found, don't filter (show the flight)
  if (flightPrices.length === 0) return false;

  // Check if any price falls within the selected range
  const hasValidPrice = flightPrices.some(
    (price) => price >= priceRange.min && price <= priceRange.max,
  );

  // Hide flight if no prices fall within the range
  return !hasValidPrice;
}
