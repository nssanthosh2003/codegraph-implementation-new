import {
  FiltersData,
  FilterOption,
} from "../models/FlightResultFilter/flightFilter.models";

/**
 * Maps API response filters array to FiltersData model
 * @param apiFilters - filters object from API response dataLists
 * @returns FiltersData - mapped filter data for UI consumption
 */
export function mapFiltersFromAPI(apiFilters: any): FiltersData {
  return {
    cabin: mapFilterArrayToOptions(apiFilters?.cabin || []),
    stop: mapFilterArrayToOptions(apiFilters?.stop || []),
    price: [],
    timeWindow: {
      departure: mapFilterArrayToOptions(apiFilters?.timeWindow?.departure || []),
      arrival: mapFilterArrayToOptions(apiFilters?.timeWindow?.arrival || []),
    },
    duration: mapFilterArrayToOptions(apiFilters?.duration || []),
    fareType: mapFilterArrayToOptions(apiFilters?.fareType || []),
  };
}

/**
 * Maps filter array values to FilterOption format
 * @param filterValues - array of filter values from API
 * @returns array of FilterOption objects
 */
export function mapFilterArrayToOptions(
  filterValues: string[],
): FilterOption[] {
  return filterValues.map((value) => ({
    label: value,
    value: value,
  }));
}

/**
 * Maps FilterOption array to dropdown option format for UI components
 * @param filterOptions - array of FilterOption objects
 * @returns array of options for FilterDropdown component
 */
export function mapFilterOptionsForUI(
  filterOptions: FilterOption[],
): Array<{ label: string; value: string }> {
  return filterOptions.map((option) => ({
    label: option.label,
    value: option.value,
  }));
}

/**
 * Gets connection display text for bounds navigation
 * @param origin - origin airport code
 * @param destination - destination airport code
 * @returns formatted connection text (e.g., "HEL - JFK")
 */
export function getConnectionDisplayText(
  origin: string,
  destination: string,
): string {
  return `${origin} - ${destination}`;
}

/**
 * Gets all operators for a specific flight ID from flight data
 * @param flightId - the flight ID to look up
 * @param flightsData - flights object from API response dataLists
 * @returns array of operator information
 */
export function getFlightOperators(flightId: string, flightsData: any): any[] {
  const flight = flightsData?.[flightId];
  if (!flight) return [];

  return [
    {
      operatorName: flight.operatingAirlineCode,
      operatorCode: flight.marketingAirlineCode,
      marketingNumber: flight.marketingFlightNumber,
    },
  ];
}

/**
 * Gets formatted departure information from API flight data
 * @param flightId - the flight ID to look up
 * @param flightsData - flights object from API response dataLists
 * @returns formatted departure data
 */
export function getFormattedDeparture(flightId: string, flightsData: any): any {
  const flight = flightsData?.[flightId];
  if (!flight?.departure) return {};

  const dateTime = new Date(flight.departure.dateTime);
  return {
    locationCode: flight.departure.locationCode,
    formattedDate: dateTime.toLocaleDateString(),
    formattedTime: dateTime.toLocaleTimeString(),
  };
}

/**
 * Gets formatted arrival information from API flight data
 * @param flightId - the flight ID to look up
 * @param flightsData - flights object from API response dataLists
 * @returns formatted arrival data
 */
export function getFormattedArrival(flightId: string, flightsData: any): any {
  const flight = flightsData?.[flightId];
  if (!flight?.arrival) return {};

  const dateTime = new Date(flight.arrival.dateTime);
  return {
    locationCode: flight.arrival.locationCode,
    formattedDate: dateTime.toLocaleDateString(),
    formattedTime: dateTime.toLocaleTimeString(),
  };
}

/**
 * Stores filter values from API response in array structure for multiple API calls
 * @param apiResponse - API response containing dataLists.filters
 * @param connectionIndex - index of the API call (0 for first, 1 for second, etc.)
 * @returns FiltersData - mapped filter data with proper structure
 */
export function storeFiltersFromAPICall(
  apiResponse: any,
  connectionIndex: number,
): FiltersData {
  const filters = apiResponse?.data?.getOffers?.response?.dataLists?.filters;
  if (!filters) {
    return {
      cabin: [],
      stop: [],
      price: [],
      timeWindow: [],
      duration: [],
      fareType: [],
    };
  }

  return {
    cabin: mapFilterArrayToOptions(filters.cabin || []),
    stop: mapFilterArrayToOptions(filters.stop || []),
    price: [],
    timeWindow: {
      departure: mapFilterArrayToOptions(filters.timeWindow?.departure || []),
      arrival: mapFilterArrayToOptions(filters.timeWindow?.arrival || []),
    },
    duration: mapFilterArrayToOptions(filters.duration || []),
    fareType: mapFilterArrayToOptions(filters.fareType || []),
  };
}

/**
 * Extract all prices from flight data across all visible cabin columns
 * @param connection - Connection containing flight data
 * @returns array of all prices found in the connection
 */
export function extractAllPricesFromConnection(connection: any): number[] {
  if (!connection?.response) return [];

  const allPrices: number[] = [];

  connection.response.forEach((flight: any) => {
    if (flight?.cabins) {
      flight.cabins.forEach((cabin: any) => {
        if (cabin?.flightSKUs) {
          cabin.flightSKUs.forEach((sku: any) => {
            const totalPrice = sku?.prices?.totalPrices?.[0];
            if (totalPrice) {
              const price = totalPrice.totalFare;
              if (price && typeof price === "number" && price > 0) {
                allPrices.push(price);
              }
            }
          });
        }
      });
    }
  });

  return allPrices;
}

/**
 * Generate dynamic price range options based on actual flight prices
 * @param connection - Connection containing flight data
 * @returns array of FilterOption objects for price ranges
 */
export function generateDynamicPriceRanges(connection: any): FilterOption[] {
  const allPrices = extractAllPricesFromConnection(connection);

  if (allPrices.length === 0) {
    return [];
  }

  // Simple currency detection from first available price
  const currencySymbol =
    connection?.response?.[0]?.cabins?.[0]?.flightSKUs?.[0]?.prices
      ?.totalPrices?.[0]?.curCode



  const minPrice = Math.min(...allPrices);
  const maxPrice = Math.max(...allPrices);

  // If all prices are the same, return single range
  if (minPrice === maxPrice) {
    return [
      {
        label: `${currencySymbol}${Math.floor(minPrice).toLocaleString()}`,
        value: `${minPrice}-${maxPrice}`,
      },
    ];
  }

  // Calculate 3 equal ranges
  const range = maxPrice - minPrice;
  const rangeSize = range / 3;

  const firstRangeEnd = Math.floor(minPrice + rangeSize);
  const secondRangeEnd = Math.floor(minPrice + 2 * rangeSize);

  return [
    {
      label: `${currencySymbol} ${Math.floor(minPrice).toLocaleString()} - ${currencySymbol} ${firstRangeEnd.toLocaleString()}`,
      value: `${Math.floor(minPrice)}-${firstRangeEnd}`,
    },
    {
      label: `${currencySymbol} ${(firstRangeEnd + 1).toLocaleString()} - ${currencySymbol} ${secondRangeEnd.toLocaleString()}`,
      value: `${firstRangeEnd + 1}-${secondRangeEnd}`,
    },
    {
      label: `${currencySymbol} ${(secondRangeEnd + 1).toLocaleString()} - ${currencySymbol} ${Math.ceil(maxPrice).toLocaleString()}`,
      value: `${secondRangeEnd + 1}-${Math.ceil(maxPrice)}`,
    },
  ];
}
