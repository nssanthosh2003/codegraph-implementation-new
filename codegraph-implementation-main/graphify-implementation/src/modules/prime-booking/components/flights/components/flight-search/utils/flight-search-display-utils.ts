import {
  BoundData,
  AdditionalPassengerData,
  FlightSearchFormData,
} from "../models/flight-search.model";

// Helper function to normalize passenger type codes (child/children -> child, adult/adults -> adult)
const normalizePassengerType = (guestType: string): string => {
  const normalized = guestType.toLowerCase();
  if (normalized === "children") return "child";
  if (normalized === "adults") return "adult";
  if (normalized === "infants") return "infant";
  return normalized;
};

export const getTotalPassengerCount = (
  flightSearchCount: number,
  additionalPassengers: AdditionalPassengerData[],
) => {
  // Calculate total passengers across all types
  return (
    flightSearchCount +
    additionalPassengers.reduce((sum, p) => sum + p.count, 0)
  );
};

export const formatCollapsedText = (
  flightSearch: FlightSearchFormData,
  additionalPassengers: AdditionalPassengerData[],
  secondBoundData?: BoundData,
) => {
  if (!flightSearch.from || !flightSearch.to || !flightSearch.departureDate)
    return null;

  // Helper function to convert DD/MM/YYYY to Date object
  const parseDate = (dateString: string): Date => {
    if (dateString.includes("/")) {
      // Handle DD/MM/YYYY format
      const [day, month, year] = dateString.split("/");
      return new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    } else {
      // Handle other formats (ISO, etc.)
      return new Date(dateString);
    }
  };

  const date = parseDate(flightSearch.departureDate);
  const dayName = date.toLocaleDateString("en-US", { weekday: "long" });
  const day = date.getDate().toString().padStart(2, "0");
  const month = date.toLocaleDateString("en-US", { month: "long" });
  const tripDate = `${dayName}, ${day} ${month}`;

  let returnDate = "";
  if (flightSearch.isRoundTrip && flightSearch.returnDate) {
    const date = parseDate(flightSearch.returnDate);
    const dayName = date.toLocaleDateString("en-US", { weekday: "long" });
    const day = date.getDate().toString().padStart(2, "0");
    const month = date.toLocaleDateString("en-US", { month: "long" });
    returnDate = `${dayName}, ${day} ${month}`;
  }

  let secondTripDate = "";
  if (flightSearch.isMulticity && secondBoundData?.departureDate) {
    const date = parseDate(secondBoundData.departureDate);
    const dayName = date.toLocaleDateString("en-US", { weekday: "long" });
    const day = date.getDate().toString().padStart(2, "0");
    const month = date.toLocaleDateString("en-US", { month: "long" });
    secondTripDate = `${dayName}, ${day} ${month}`;
  }
  // Group passengers by normalized type, preserving original guestType for display
  const passengerGroups: Record<string, { count: number; originalType: string }> = {};

  const addToGroup = (guestType: string, count: number) => {
    const key = normalizePassengerType(guestType);
    if (passengerGroups[key]) {
      passengerGroups[key].count += count;
    } else {
      passengerGroups[key] = { count, originalType: guestType };
    }
  };

  addToGroup(flightSearch.guestType, flightSearch.count);
  additionalPassengers.forEach((p) => addToGroup(p.guestType, p.count));

  // Format passenger list with proper pluralization, preserving the (CODE) suffix in uppercase
  const passengers = Object.entries(passengerGroups).map(([type, { count, originalType }]) => {
    const match = originalType.match(/^(.+?)\s*(\([^)]+\))?$/);
    const word = match?.[1]?.trim() ?? originalType;
    const code = match?.[2] ? ` ${match[2].toUpperCase()}` : "";

    let pluralWord: string;
    if (count <= 1) {
      pluralWord = word;
    } else if (type.startsWith("child")) {
      pluralWord = word.replace(/^Child/i, "Children");
    } else if (type.includes("infant with seat")) {
      pluralWord = "Infant With Seats";
    } else {
      pluralWord = `${word}s`;
    }

    return `${count} ${pluralWord}${code}`;
  });

  const passengerList = passengers.join(", ");

  return {
    from: flightSearch.from.toUpperCase(),
    to: flightSearch.to.toUpperCase(),
    isRoundTrip: flightSearch.isRoundTrip,
    isMulticity: flightSearch.isMulticity,
    secondFrom: secondBoundData?.from?.toUpperCase() || "",
    secondTo: secondBoundData?.to?.toUpperCase() || "",
    tripDate,
    returnDate,
    secondTripDate,
    passengerList,
  };
};
