import { CombinedPassengerData } from "../../passengers-details";
import {
  AncillaryFilters,
  BoundSegment,
  Option,
  ServiceAvailabilityMap,
  ServiceTypeCategoryMap,
} from "../models/service-catalogue.model";

/**
 * Transform API response passengers to dropdown options for UI
 * @param passengers - CombinedPassengerData[] from Global store
 * @returns Option[] - Formatted options for passenger dropdown
 */
export function GetPassengersFieldProps(
  passengers: CombinedPassengerData[],
): Option[] {
  const options: Option[] = passengers
    .filter((pax) => pax.passengerType !== "INF")
    .map((pax) => ({
      label: `${pax.personalDetails.firstName} ${pax.personalDetails.lastName}`,
      value: pax.id,
    }));
  return options;
}

/**
 * Transform API response service types to dropdown options for UI
 * @param serviceTypes - string[] from service catalogue API response
 * @returns Option[] - Formatted options for service type dropdown
 */
export function GetServicesFieldProps(serviceTypes: string[]): Option[] {
  const options: Option[] = serviceTypes.map((service) => ({
    label: service,
    value: service,
  }));
  return options;
}

/**
 * Helper function to get value from label in options array
 * Used for dropdown value conversions in UI components
 * @param options - Array of label-value option pairs
 * @param label - Display label to find value for
 * @returns string - Corresponding value or empty string if not found
 */
export function getValueFromLabel(options: Option[], label: string): string {
  return options.find((option) => option.label === label)?.value ?? "";
}

/**
 * Helper function to convert array of labels to array of values
 * @param options - Array of label-value option pairs
 * @param labels - Array of display labels to convert
 * @returns string[] - Array of corresponding values
 */
export function getValuesFromLabels(
  options: { label: string; value: string }[],
  labels: string[],
): string[] {
  return labels.map((label) => getValueFromLabel(options, label));
}

/**
 * Helper function to get label from value in options array
 * Used for displaying selected values in UI components
 * @param options - Array of label-value option pairs
 * @param value - Value to find display label for
 * @returns string - Corresponding label or empty string if not found
 */
export function getLabelFromValue(
  options: { label: string; value: string }[],
  value: string,
): string {
  return options.find((option) => option.value === value)?.label ?? "";
}

export function getScopeKeyForServiceLevel(
  serviceLevel: string | undefined,
  flightDetail: Pick<BoundSegment, "flightId" | "boundIndex">,
): string {
  return serviceLevel === "Bound"
    ? String(flightDetail.boundIndex)
    : String(flightDetail.flightId);
}

export function getScopedCategoriesForFilters(
  serviceTypeCategoryMap: ServiceTypeCategoryMap,
  filters: Pick<AncillaryFilters, "serviceType" | "flightDetails">,
  serviceLevel: string | undefined,
): string[] {
  if (!filters.serviceType || !serviceLevel || filters.flightDetails.length === 0) {
    return [];
  }

  const scopeKeys = Array.from(
    new Set(
      filters.flightDetails.map((flightDetail) =>
        getScopeKeyForServiceLevel(serviceLevel, flightDetail),
      ),
    ),
  );

  const categoriesByScope = scopeKeys.map(
    (scopeKey) => serviceTypeCategoryMap[scopeKey]?.[filters.serviceType] ?? [],
  );

  if (categoriesByScope.length === 0 || categoriesByScope.some((categories) => categories.length === 0)) {
    return [];
  }

  return categoriesByScope.slice(1).reduce(
    (commonCategories, scopedCategories) =>
      commonCategories.filter((category) => scopedCategories.includes(category)),
    [...categoriesByScope[0]],
  );
}

export function checkServiceAvailabilityForTheFlight(
  serviceType: string,
  level: string,
  flightObj: BoundSegment,
  serviceAvailabilityMap: ServiceAvailabilityMap,
): boolean {
  const boundSegementId =
    level == "Bound" ? flightObj.boundIndex : flightObj.flightId;

  const availabilityForFlight = serviceAvailabilityMap[boundSegementId];
  if (!availabilityForFlight) {
    console.warn(
      `No availability data for ${level} ${boundSegementId} (serviceType: ${serviceType})`
    );
    return false;
  }

  const isAvailable: boolean = availabilityForFlight[serviceType];
  return isAvailable ?? false;
}

export function getZeroedNumbers(num: number): string {
  return num < 10 ? `0${num}` : `${num}`;
}
