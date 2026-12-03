/**
 * Order Confirmation Domain Utilities
 *
 * Centralized utility functions for the order confirmation domain.
 * Organized into categories for better maintainability and discoverability.
 * All functions are pure (no side effects) and can be easily unit tested.
 */
// =============================================================================
// PASSENGER NAME UTILITIES
// =============================================================================
/**
 * Formats passenger title to proper case with period
 * @param title - Raw title from API (e.g., "MR", "MISS", "DR")
 * @returns Properly formatted title (e.g., "Mr.", "Miss", "Dr.")
 */
export const formatPassengerTitle = (title: string): string => {
  if (!title) return "";

  const titleLower = title.toLowerCase().replace(/\.$/, ""); // Remove existing period and convert to lowercase

  const titleMappings: { [key: string]: string } = { mr: "Mr.",mrs: "Mrs.",    ms: "Ms.",miss: "Miss",dr: "Dr.",prof: "Prof.", };

  return titleMappings[titleLower] || title; // Return mapped title or original if not found
};
// =============================================================================
// DATE AND TIME UTILITIES
// =============================================================================
/**
 * Formats flight duration from seconds to readable format
 * @param seconds - Duration in seconds
 * @returns Formatted string like "2h 30m"
 */
/**
 * Formats flight duration from various input formats
 * @param duration - Duration in seconds, minutes, or string format (e.g., "PT2H30M")
 * @returns Formatted string like "2h 30m"
 */
export const formatDuration = (duration: any): string => {
  if (duration === null || duration === undefined || duration === "")
    return "N/A";

  // Handle ISO 8601 duration format (PT2H30M)
  if (typeof duration === "string" && duration.startsWith("PT")) {
    const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?/);
    if (match) {
      const hours = parseInt(match[1] || "0", 10);
      const minutes = parseInt(match[2] || "0", 10);
      if (hours > 0) {
        return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
      }
      return `${minutes}m`;
    }
  }

  // Handle numeric duration (assume seconds)
  const seconds =
    typeof duration === "string" ? parseInt(duration, 10) : duration;
  if (isNaN(seconds)) return "N/A";

  // Handle 0 duration explicitly
  if (seconds === 0) return "0m";

  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  if (hours > 0) {
    return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
  }
  return `${minutes}m`;
};

/**
 * Formats date-time string in the format "13 Mar 11:20 Fri" (matches BoundCard format)
 * @param dateTimeString - ISO date-time string
 * @returns Formatted date-time string
 */
export const formatDateTimeWithDay = (dateTimeString: string): string => {
  if (!dateTimeString || typeof dateTimeString !== "string") {
    return "N/A";
  }

  try {
    // Format day and month (e.g., "25 Dec") - same logic as cart formatDayMonth
    const formatDayMonth = (dateTime: string): string => {
      const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sept","Oct","Nov","Dec",];
      const date = dateTime.split("T")[0];
      const splitedDate = date.split("-");
      return splitedDate[2] + " " + months[Number.parseInt(splitedDate[1]) - 1];
    };

    // Format time (e.g., "14:30") - same logic as cart formatTime
    const formatTime = (dateTime: string): string => {
      const time = dateTime.split("T")[1].split(":");
      return time[0] + ":" + time[1];
    };

    // Format day of week (e.g., "Fri") - same logic as cart formatDay
    const formatDay = (dateTime: string): string => {
      const date = new Date(dateTime);
      const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      return days[date.getDay()];
    };

    // Combine all parts using BoundCard.tsx format logic
    const dayMonth = formatDayMonth(dateTimeString);
    const time = formatTime(dateTimeString);
    const day = formatDay(dateTimeString);

    return `${dayMonth}, ${time} ${day}`;
  } catch (error) {
    console.warn("Error formatting date-time with day:", error);
    return "N/A";
  }
};

/**
 * Formats order header date-time as "Mon, 01 Jul, 10:59"
 * @param dateTime - ISO date-time string
 * @returns Formatted date-time string or empty string for invalid input
 */
export const formatOrderHeaderDateTime = (
  dateTime: string | null | undefined
): string => {
  if (!dateTime) {
    return "";
  }

  try {
    const parsedDate = new Date(dateTime);

    if (isNaN(parsedDate.getTime())) {
      return "";
    }

    const weekday = parsedDate.toLocaleString("en-GB", { weekday: "short" });
    const dayMonth = parsedDate.toLocaleString("en-GB", { day: "2-digit", month: "short" });
    const time = parsedDate.toLocaleString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false });
    return `${weekday}, ${dayMonth}, ${time}`;
  } catch {
    return "";
  }
};

/**
 * Gets display city name from location object or locations lookup
 * @param location - Location object with cityName or cityCode
 * @param locations - Lookup object for city codes
 * @returns City name string or empty string if not found
 */
export const getDisplayCityName = (location: any, locations: any): string => {
  if (location?.cityName) return location.cityName;
  if (location?.cityCode && locations?.[location.cityCode]?.cityName) {
    return locations[location.cityCode].cityName;
  }
  return "";
};

/**
 * Formats passenger title for display with dot suffix (PassengerDetails specific)
 * @param title - Raw title string
 * @returns Formatted title with proper capitalization and dot
 */
export const formatTitleDisplayWithDot = (title: string): string => {
  if (!title) return "";
  return title.charAt(0).toUpperCase() + title.slice(1).toLowerCase() + ".";
};

/**
 * Converts text to proper case (first letter capital, rest lowercase)
 * @param text - Text to convert
 * @returns Properly formatted text
 */
export const toProperCase = (text: string): string => {
  if (!text) return text;
  return text.toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());
};

/**
 * Formats text to proper title case (same as toProperCase but with clearer name)
 * @param text - Text to format
 * @returns Title case formatted text
 */
export const toTitleCase = (text: string): string => {
  if (!text) return text;
  return text
    .toLowerCase()
    .replace(/\b\w/g, (letter: string) => letter.toUpperCase());
};

/**
 * Gets services for a specific passenger by traveler ID and flight connection
 * @param flights - Array of flights in the connection
 * @param travelerId - Traveler ID to filter services
 * @param servicesData - All services data
 * @returns Object with services grouped by category
 */
export const getServicesForPassenger = (
  flights: any[],
  travelerId: string,
  servicesData: any[]
) => {
  // Get flight IDs from this connection
  const connectionFlightIds = flights.map((flight) => flight.id);

  // Filter services that apply to this traveler and any flight in this connection
  const passengerServices = servicesData.filter((service: any) => {
    const hasMatchingTraveler = service.travelerId === travelerId;
    const hasMatchingFlights =
      service.flightIds &&
      Array.isArray(service.flightIds) &&
      service.flightIds.some((serviceFlightId: string) =>
        connectionFlightIds.includes(serviceFlightId)
      );

    return hasMatchingTraveler && hasMatchingFlights;
  });

  // Group services by category (excluding seats)
  const allServices = [...passengerServices];

  // Group services dynamically by their categoryType
  const servicesByCategory: { [key: string]: any[] } = {};

  allServices.forEach((service) => {
    let categoryKey = service.categoryType;

    // Handle meal services
    if (service.categoryType === "Meal" || service.categoryType === "Meals") {
      categoryKey = "Meals";
    }
    // Handle null/undefined categoryType - put them in Extras
    else if (!service.categoryType) {
      categoryKey = "Extras";
    }

    if (!servicesByCategory[categoryKey]) {
      servicesByCategory[categoryKey] = [];
    }
    servicesByCategory[categoryKey].push(service);
  });

  return servicesByCategory;
};

type SearchPanelCountry = {
  countryname?: string | null;
  extension?: string | null;
};

function normalizePhoneCode(code?: string | null): string {
  if (!code) return "";

  const compact = String(code).replace(/\s+/g, "").trim();
  if (!compact) return "";

  const withoutPlus = compact.startsWith("+") ? compact.slice(1) : compact;
  return `+${withoutPlus}`;
}

export function getCountryNameByPhoneCode(
  phoneCode: string | undefined,
  countries: Array<SearchPanelCountry | null | undefined>
): string {
  const normalizedPhoneCode = normalizePhoneCode(phoneCode);
  if (!normalizedPhoneCode || !Array.isArray(countries)) {
    return "";
  }

  const matchedCountry = countries.find((country) => {
    const normalizedExtension = normalizePhoneCode(country?.extension);
    return normalizedExtension === normalizedPhoneCode;
  });

  return matchedCountry?.countryname?.trim() || "";
}

export function formatPhoneWithCountryName(
  phoneCode: string | undefined,
  phoneNumber: string | undefined,
  countries: Array<SearchPanelCountry | null | undefined>
): string {
  const number = String(phoneNumber || "").trim();
  const code = String(phoneCode || "").trim();

  if (!number) {
    return "";
  }

  if (!code) {
    return number;
  }

  const countryName = getCountryNameByPhoneCode(code, countries);

  if (!countryName) {
    return `${code} ${number}`;
  }

  return `${countryName} (${code}) ${number}`;
}
// =============================================================================
// FLIGHT DETAILS UTILITIES (from FlightDetailsSection)
// =============================================================================
/**
 * Gets airport name with fallback to city name
 * @param location - Location data object
 * @param dataLists - Data lists for lookups
 * @returns Formatted airport name
 */
export const getAirportDisplayNameFromLocation = (
  location: any,
  dataLists: any
): string => {
  if (location?.airportName) {
    return toTitleCase(location.airportName);
  }

  // Fallback to city name
  let cityName = location?.cityName;
  if (!cityName && location?.cityCode) {
    cityName = dataLists?.location?.[location.cityCode]?.cityName;
  }

  return cityName
    ? toTitleCase(cityName) + " Airport"
    : location?.locationCode || "Unknown Airport";
};

/**
 * Gets city display name with proper formatting
 * @param location - Location data object
 * @param dataLists - Data lists for lookups
 * @returns Formatted city name
 */
export const getCityDisplayName = (location: any, dataLists: any): string => {
  const cityNameRaw = getDisplayCityName(location, dataLists?.location);
  return cityNameRaw ? toTitleCase(cityNameRaw) : "";
};

/**
 * Calculates layover time between flights
 * @param currentFlight - Current flight segment data
 * @param nextFlight - Next flight segment data
 * @returns Layover time in minutes or null if cannot calculate
 */
export const calculateLayoverMinutes = (
  currentFlight: any,
  nextFlight: any
): number | null => {
  if (!currentFlight?.arrival?.dateTime || !nextFlight?.departure?.dateTime) {
    return null;
  }

  const arrivalTime = new Date(currentFlight.arrival.dateTime);
  const nextDepartureTime = new Date(nextFlight.departure.dateTime);

  return Math.floor(
    (nextDepartureTime.getTime() - arrivalTime.getTime()) / (1000 * 60)
  );
};

/**
 * Formats layover duration for display
 * @param layoverMinutes - Layover time in minutes
 * @param airportName - Airport name for layover
 * @returns Formatted layover display string
 */
export const formatLayoverDisplay = (
  layoverMinutes: number,
  airportName: string
): string => {
  const hours = Math.floor(layoverMinutes / 60);
  return `${hours} hrs Layover in ${airportName}`;
};

// =============================================================================
// PASSENGER UTILITIES (from PassengerDetails utils)
// =============================================================================

/**
 * Generates passenger initials from first and last name only.
 * No fallback logic is applied.
 */
export const generatePassengerInitials = (firstName: string, lastName: string): string => {
  const normalizedFirstName = firstName?.trim() || "";
  const normalizedLastName = lastName?.trim() || "";

  if (!normalizedFirstName || !normalizedLastName) {
    return "";
  }

  return `${normalizedFirstName.charAt(0)}${normalizedLastName.charAt(0)}`.toUpperCase();
};

/**
 * Transforms API passenger data for component display
 * @param passenger - Raw passenger data from API
 * @returns Formatted passenger object
 */
export const transformPassengerData = (passenger: any): any => {
  if (!passenger) {
    return {
      id: "",
      name: "",
      type: "",
      initials: "",
      details: null,
    };
  }

  return {
    id: passenger.id || "",
    name: `${formatPassengerTitle(passenger.identityDetails?.title || "")} ${
      passenger.identityDetails?.firstName || ""
    } ${passenger.identityDetails?.lastName || ""}`.trim(),
    type: passenger.type || "",
    initials: generatePassengerInitials(
      passenger.identityDetails?.firstName || "",
      passenger.identityDetails?.lastName || ""
    ),
    details: passenger,
  };
};
// Export as a single object for easier importing - Only functions that are actually used
export const orderConfirmationUtils = {
  // Passenger Name Utilities
  formatPassengerTitle,
  // Date and Time Utilities
  formatDuration,
  formatDateTimeWithDay,
  formatOrderHeaderDateTime,
  // Text Formatting Utilities
  formatTitleDisplayWithDot,
  toProperCase,
  // Location and Display Utilities
  getDisplayCityName,
  getCityDisplayName,
  getAirportDisplayNameFromLocation,
  // Passenger and Order Utilities
  getServicesForPassenger,
  // Flight Utilities
  calculateLayoverMinutes,
  formatLayoverDisplay,
  // Passenger Utilities
  generatePassengerInitials,
};
