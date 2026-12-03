import {
  FiltersData,
  FilterOption,
  Filters,
  TimeWindowFilter,
} from "../models/FlightResultFilter/flightFilter.models";
import { Connection } from "../models/FlightResultLists/flightData.models";
import { FLIGHT_CONSTANTS } from "../constants/flightResultConstants";
import { generateDynamicPriceRanges } from "./filter-utils";

/**
 * Maps API response filters to model structure
 * @param apiResponse - Complete API response containing dataLists.filters
 * @returns FiltersData - properly structured filter data
 */
export function mapAPIResponseToFiltersModel(apiResponse: any): FiltersData {
  // Support both raw response shape and wrapped { data: { getOffers: { response } } } shape
  const filters =
    apiResponse?.dataLists?.filters ??
    apiResponse?.data?.getOffers?.response?.dataLists?.filters;

  if (!filters) {
    return createEmptyFiltersData();
  }

  const cabinsFromDataLists =
    apiResponse?.dataLists?.cabins ??
    apiResponse?.data?.getOffers?.response?.dataLists?.cabins;

  const hasCabinLookup =
    cabinsFromDataLists &&
    typeof cabinsFromDataLists === 'object' &&
    !Array.isArray(cabinsFromDataLists) &&
    Object.keys(cabinsFromDataLists).length > 0;

  const mappedFiltersData = {
    cabin: mapStringArrayToFilterOptions(
      hasCabinLookup ? cabinsFromDataLists : filters.cabin || [],
    ),
    stop: mapStringArrayToFilterOptions(filters.stop || []),
    price: mapStringArrayToFilterOptions(filters.price || []),
    timeWindow: {
      departure: (filters.timeWindow?.departure || []).map((s: string) =>
        parseTimeWindowString(s, "Departure"),
      ),
      arrival: (filters.timeWindow?.arrival || []).map((s: string) =>
        parseTimeWindowString(s, "Arrival"),
      ),
    },
    duration: mapStringArrayToFilterOptions(filters.duration || []),
    fareType: mapStringArrayToFilterOptions(filters.fareType || []),
  };
  return mappedFiltersData;
}

/**
 * Normalizes a filter value to a string array.
 * Handles both string[] and object (e.g. cabins from flight-search response).
 */
function normalizeToStringArray(value: any): string[] {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  return Object.values(value).map((item: any) => item?.name ?? String(item));
}

/**
 * Parses a timeWindow API string like "Morning (00:00 - 11:59)" into a FilterOption.
 * - label: "Morning Departure" / "Morning Arrival" (name + direction suffix)
 * - value: full original API string e.g. "Morning (00:00 - 11:59)" — kept intact so
 *   downstream parseTimeWindowRange() regex can match the parenthesised time range.
 * - timeRange: "00:00 - 11:59" — used only for display via timeFilterVariant.
 * Falls back to using the full string as label and value when no parentheses are present.
 */
function parseTimeWindowString(
  apiString: string,
  direction: "Departure" | "Arrival",
): FilterOption {
  const match = apiString.match(/^(.+?)\s*\((.+?)\)\s*$/);
  if (match) {
    const name = match[1].trim();
    const timeRange = match[2].trim();
    return {
      label: `${name} ${direction}`,
      value: apiString,
      timeRange: `${timeRange} h`,
    };
  }
  return { label: `${apiString} ${direction}`, value: apiString };
}

/**
 * Maps string array to FilterOption array for model structure
 * @param stringArray - array of filter values from API
 * @returns FilterOption[] - array of filter options with label and value
 */
export function mapStringArrayToFilterOptions(
  stringArray: any,
): FilterOption[] {
  const normalizedItems = Array.isArray(stringArray)
    ? stringArray
    : stringArray && typeof stringArray === 'object'
      ? Object.values(stringArray)
      : normalizeToStringArray(stringArray);

  return normalizedItems.map((item: any) => {
    if (typeof item === 'string') {
      return {
        label: item,
        value: item,
      };
    }

    const name = item?.name;
    const code = item?.code;

    if (name) {
      return {
        label: name,
        value: name,
      };
    }

    const value = String(item);
    return {
      label: value,
      value,
    };
  });
}

function normalizeFilterValues(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value
      .filter((item): item is string | number | boolean =>
        ["string", "number", "boolean"].includes(typeof item),
      )
      .map((item) => String(item));
  }

  if (["string", "number", "boolean"].includes(typeof value)) {
    return [String(value)];
  }

  if (value && typeof value === "object") {
    return Object.values(value as Record<string, unknown>)
      .filter((item): item is string | number | boolean =>
        ["string", "number", "boolean"].includes(typeof item),
      )
      .map((item) => String(item));
  }

  return [];
}

/**
 * Maps model FilterOption array to UI dropdown options format with default option
 * @param filterOptions - FilterOption array from model
 * @param filterType - Type of filter (cabin, stop, price, etc.)
 * @returns UI dropdown options format with default "All" option prepended
 */
export function mapFiltersModelToUI(
  filterOptions: FilterOption[],
  filterType:
    | "cabin"
    | "stop"
    | "price"
    | "timeWindow"
    | "duration"
    | "fareType",
): Array<{ label: string; value: string }> {
  const defaultOptions = {
    cabin: FLIGHT_CONSTANTS.FILTER_DEFAULTS.CABIN,
    stop: FLIGHT_CONSTANTS.FILTER_DEFAULTS.STOP,
    price: FLIGHT_CONSTANTS.FILTER_DEFAULTS.PRICE,
    timeWindow: FLIGHT_CONSTANTS.FILTER_DEFAULTS.TIME_WINDOW,
    duration: FLIGHT_CONSTANTS.FILTER_DEFAULTS.DURATION,
    fareType: FLIGHT_CONSTANTS.FILTER_DEFAULTS.FARE_FAMILY,
  };

  const mappedOptions = filterOptions.map((option) => ({
    label: option.label,
    value: option.value,
    ...(option.timeRange !== undefined && { timeRange: option.timeRange }),
  }));

  const uiOptions = [defaultOptions[filterType], ...mappedOptions];
  return uiOptions;
}

/**
 * Creates empty filters data structure
 * @returns Empty FiltersData structure
 */
export function createEmptyFiltersData(): FiltersData {
  return {
    cabin: [],
    stop: [],
    price: [],
    timeWindow: { departure: [], arrival: [] },
    duration: [],
    fareType: [],
  };
}

/**
 * Stores multiple API responses in array structure for different connections
 * @param apiResponses - array of API responses from different connection calls
 * @returns Filters - complete filters structure with array of filter data
 */
export function storeMultipleConnectionFilters(apiResponses: any[]): Filters {
  const filtersArray: FiltersData[] = apiResponses.map((response) =>
    mapAPIResponseToFiltersModel(response),
  );

  return {
    filter: filtersArray,
  };
}

/**
 * Checks if any filters are selected
 * @param selectedFilters - current selected filter values
 * @returns boolean - true if any filter is selected
 */
export function hasSelectedFilters(
  selectedFilters: Record<string, string>,
): boolean {
  return Object.values(selectedFilters).some((value) => value !== "");
}

/**
 * Clears all filter selections
 * @returns cleared filter object with empty values
 */
export function clearAllFilters(): Record<string, string> {
  return {
    cabin: "",
    stop: "",
    price: "",
    timeWindow: "",
    duration: "",
    fareType: "",
  };
}

/**
 * Gets connection display text for UI
 * @param origin - origin airport code
 * @param destination - destination airport code
 * @returns formatted display text with uppercase airport codes
 */
export function getConnectionDisplayText(
  origin: string,
  destination: string,
): string {
  return `${origin?.toUpperCase() || ''} - ${destination?.toUpperCase() || ''}`;
}

/**
 * Extracts fare types with SKU codes from connection flight data
 * @param connection - Connection object containing flight data
 * @returns Array of fare type options with format "SKUName (SKUCode)"
 */
export function extractFareTypesWithCodes(connection: any): Array<{ label: string; value: string }> {
  if (!connection?.response) {
    return [FLIGHT_CONSTANTS.FILTER_DEFAULTS.FARE_FAMILY];
  }

  const skuMap = new Map<string, { SKUName: string; SKUCode: string }>();

  // Extract all unique SKUs from the connection's flights
  connection.response.forEach((flight: any) => {
    if (flight?.cabins) {
      flight.cabins.forEach((cabin: any) => {
        if (cabin?.flightSKUs) {
          cabin.flightSKUs.forEach((sku: any) => {
            if (sku?.SKUName && sku?.SKUCode) {
              // Use SKUName as key to avoid duplicates
              if (!skuMap.has(sku.SKUName)) {
                skuMap.set(sku.SKUName, {
                  SKUName: sku.SKUName,
                  SKUCode: sku.SKUCode,
                });
              }
            }
          });
        }
      });
    }
  });

  // Convert map to array of options with format "SKUName (SKUCode)"
  const fareTypeOptions = Array.from(skuMap.values()).map((sku) => ({
    label: sku.SKUName,
    value: sku.SKUName, // Keep value as SKUName for filtering logic
  }));

  return [FLIGHT_CONSTANTS.FILTER_DEFAULTS.FARE_FAMILY, ...fareTypeOptions];
}

function normalizeCabinClass(cabinClass: string): string {
  return cabinClass.toLowerCase().replace(/\s+class$/, "").trim();
}

/**
 * Extract fare family options for the selected cabin classes.
 * When no cabin is selected, returns all fare families available in the connection.
 */
export function extractFareTypesByCabinSelection(
  connection: Connection | undefined,
  selectedCabins: string[],
): FilterOption[] {
  if (!connection?.response || connection.response.length === 0) {
    return [];
  }

  const normalizedSelectedCabins = new Set(
    selectedCabins.map((cabin) => normalizeCabinClass(cabin)),
  );
  const shouldFilterByCabin = normalizedSelectedCabins.size > 0;
  const skuMap = new Map<string, { SKUName: string; SKUCode: string }>();

  connection.response.forEach((flight) => {
    flight?.cabins?.forEach((cabin) => {
      const normalizedCabinClass = normalizeCabinClass(cabin.cabinClass || "");

      if (
        shouldFilterByCabin &&
        !normalizedSelectedCabins.has(normalizedCabinClass)
      ) {
        return;
      }

      cabin?.flightSKUs?.forEach((sku) => {
        if (!sku?.SKUName) {
          return;
        }

        if (!skuMap.has(sku.SKUName)) {
          skuMap.set(sku.SKUName, {
            SKUName: sku.SKUName,
            SKUCode: sku.SKUCode || "",
          });
        }
      });
    });
  });

  return Array.from(skuMap.values()).map((sku) => ({
    label: sku.SKUName,
    value: sku.SKUName,
  }));
}



/**
 * Export the generateDynamicPriceRanges function for use in components
 */
export { generateDynamicPriceRanges };
