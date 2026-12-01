// Validation for flight search form
// Ensures departure and arrival locations are valid options from search panel data

import { type Country } from "@/shared/services/searchPanel/SearchPanelService";
import { FlightSearchFormData } from "../models/flight-search.model";

export interface ValidationError {
  field: string;
  message: string;
}

// Get all valid airport codes from search panel data
const getValidAirportCodes = (countries: Country[]): string[] => {
  const codes: string[] = [];

  countries.forEach((country) => {
    country.cities.forEach((city) => {
      city.airports.forEach((airport) => {
        codes.push(airport.airportcode.toUpperCase());
      });
    });
  });

  return codes;
};

// Get all valid city codes from search panel data
const getValidCityCodes = (countries: Country[]): string[] => {
  const codes: string[] = [];

  countries.forEach((country) => {
    country.cities.forEach((city) => {
      codes.push(city.citycode.toUpperCase());
    });
  });

  return codes;
};

// Common airport codes that should be considered valid even if not in API data
// This is a fallback for cases where the API data might be incomplete
const COMMON_AIRPORT_CODES = [
  "CDG",
  "LHR",
  "JFK",
  "LAX",
  "DXB",
  "FRA",
  "AMS",
  "NRT",
  "ICN",
  "SIN",
  "BOM",
  "DEL",
  "MAA",
  "BLR",
  "HYD",
  "CCU",
  "GOI",
  "COK",
  "TRV",
];

// Check if input partially matches any city or airport name
const isPartialNameMatch = (input: string, countries: Country[]): boolean => {
  if (!input || input.trim().length < 3) return false;

  const searchTerm = input.trim().toLowerCase();

  for (const country of countries) {
    for (const city of country.cities) {
      // Check city name match
      if (city.cityname.toLowerCase().includes(searchTerm)) {
        return true;
      }

      // Check airport name match
      for (const airport of city.airports) {
        if (airport.airportname.toLowerCase().includes(searchTerm)) {
          return true;
        }
      }
    }
  }

  return false;
};

// Validate if a location code exists in the available options
const isValidLocationCode = (
  locationCode: string,
  countries: Country[],
): boolean => {
  if (!locationCode || !locationCode.trim()) return false;

  const trimmedCode = locationCode.trim();
  const upperCode = trimmedCode.toUpperCase();

  const validAirportCodes = getValidAirportCodes(countries);
  const validCityCodes = getValidCityCodes(countries);

  
  // Check if it's a direct airport or city code match (handles any code length)
  if (
    validAirportCodes.includes(upperCode) ||
    validCityCodes.includes(upperCode)
  ) {
    return true;
  }

  // Check if the input contains a valid code in parentheses format like "(XXX)"
  const codeMatch = trimmedCode.match(/\(([A-Z0-9]+)\)$/);
  if (codeMatch) {
    const extractedCode = codeMatch[1].toUpperCase();
    return (
      validAirportCodes.includes(extractedCode) ||
      validCityCodes.includes(extractedCode)
    );
  }

  // Check if it's a display format like "City - Airport (XXX)"
  for (const code of validAirportCodes) {
    if (trimmedCode.includes(`(${code})`)) {
      return true;
    }
  }

  for (const code of validCityCodes) {
    if (trimmedCode.includes(`(${code})`)) {
      return true;
    }
  }

  return false;
};

// Get location name for display in error messages
const getLocationName = (
  locationCode: string,
  countries: Country[],
): string => {
  if (!locationCode || !locationCode.trim()) return "";

  const upperCode = locationCode.trim().toUpperCase();

  // Search in airports first
  for (const country of countries) {
    for (const city of country.cities) {
      for (const airport of city.airports) {
        if (airport.airportcode.toUpperCase() === upperCode) {
          return `${city.cityname} - ${airport.airportname} (${airport.airportcode})`;
        }
      }
    }
  }

  // Search in cities
  for (const country of countries) {
    for (const city of country.cities) {
      if (city.citycode.toUpperCase() === upperCode) {
        return `${city.cityname} (${city.citycode})`;
      }
    }
  }

  return locationCode;
};

// Validate departure location (real-time for invalid options)
export const validateDepartureLocationRealTime = (
  from: string,
  countries: Country[],
): ValidationError[] => {
  const errors: ValidationError[] = [];

  // Check if countries data is available
  if (!countries || countries.length === 0) {
    return errors;
  }

  // Show error if input is less than 3 characters and not empty
  if (from && from.trim().length > 0 && from.trim().length < 3) {
    errors.push({
      field: "from",
      message: "Please enter at least 3 characters for departure location",
    });
    return errors;
  }

  // For inputs 3 characters or more, validate against airport codes
  if (from && from.trim().length >= 3) {
    if (!isValidLocationCode(from.trim(), countries)) {
      errors.push({ field: "from", message: `No results found for ${from}` });
    }
  }

  return errors;
};

// Validate arrival location (real-time for invalid options)
export const validateArrivalLocationRealTime = (
  to: string,
  countries: Country[],
): ValidationError[] => {
  const errors: ValidationError[] = [];

  // Check if countries data is available
  if (!countries || countries.length === 0) {
    return errors;
  }

  // Show error if input is less than 3 characters and not empty
  if (to && to.trim().length > 0 && to.trim().length < 3) {
    errors.push({
      field: "to",
      message: "Please enter at least 3 characters for arrival location",
    });
    return errors;
  }

  // For inputs 3 characters or more, validate against airport codes
  if (to && to.trim().length >= 3) {
    if (!isValidLocationCode(to.trim(), countries)) {
      errors.push({ field: "to", message: `No results found for ${to}` });
    }
  }

  return errors;
};

// Validate departure location (full validation including required)
export const validateDepartureLocation = (
  from: string,
  countries: Country[],
): ValidationError[] => {
  const errors: ValidationError[] = [];

  // Skip required validation - departure location is now optional
  if (!from || !from.trim()) {
    return errors;
  }

  if (!isValidLocationCode(from, countries)) {
    errors.push({ field: "from", message: `No results found for ${from}` });
  }

  return errors;
};

// Validate arrival location (full validation including required)
export const validateArrivalLocation = (
  to: string,
  countries: Country[],
): ValidationError[] => {
  const errors: ValidationError[] = [];

  // Skip required validation - arrival location is now optional
  if (!to || !to.trim()) {
    return errors;
  }

  if (!isValidLocationCode(to, countries)) {
    errors.push({ field: "to", message: `No results found for ${to}` });
  }

  return errors;
};

// Validate that departure and arrival are different
export const validateDifferentLocations = (
  from: string,
  to: string,
): ValidationError[] => {
  const errors: ValidationError[] = [];

  if (from && to && from.trim().toUpperCase() === to.trim().toUpperCase()) {
    errors.push({
      field: "to",
      message: "Departure and arrival locations must be different",
    });
  }

  return errors;
};

// Validate entire flight search form
export const validateFlightSearchForm = (
  formData: FlightSearchFormData,
  countries: Country[],
): ValidationError[] => {
  const errors: ValidationError[] = [];

  // Validate departure location
  errors.push(...validateDepartureLocation(formData.from, countries));

  // Validate arrival location
  errors.push(...validateArrivalLocation(formData.to, countries));

  // Validate different locations
  errors.push(...validateDifferentLocations(formData.from, formData.to));

  // Validate dates
  if (!formData.departureDate) {
    errors.push({
      field: "departureDate",
      message: "Departure date is required",
    });
  }

  if (formData.isRoundTrip && !formData.returnDate) {
    errors.push({
      field: "returnDate",
      message: "Return date is required for round trip",
    });
  }

  // Validate class types
  if (!formData.classTypes || formData.classTypes.length === 0) {
    errors.push({
      field: "classTypes",
      message: "At least one cabin type is required",
    });
  }

  return errors;
};

// Check if form is valid
export const isFlightSearchFormValid = (
  formData: FlightSearchFormData,
  countries: Country[],
): boolean => {
  const errors = validateFlightSearchForm(formData, countries);
  return errors.length === 0;
};

// Get specific field error
export const getFieldError = (
  errors: ValidationError[],
  fieldName: string,
): string | undefined => {
  const error = errors.find((err) => err.field === fieldName);
  return error?.message;
};

// Helper function to check if a specific location field has validation errors
export const hasLocationError = (
  errors: ValidationError[],
  fieldName: "from" | "to",
): boolean => {
  return errors.some((err) => err.field === fieldName);
};
