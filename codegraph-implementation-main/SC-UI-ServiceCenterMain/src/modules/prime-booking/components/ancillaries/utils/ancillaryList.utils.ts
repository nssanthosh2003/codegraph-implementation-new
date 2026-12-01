import {
  Service,
  ServiceDisplayOption,
} from "../models/service-catalogue.model";
import { useAncillaryStore } from "../store/ancillary.store";
import { degroupDisplayServices } from "./ancillary.utils";

export const ancillaryRules: Record<
  string,
  { sequence: string[]; dependency: Record<string, string[]> }
> = {
  Baggage: {
    sequence: ["ABAG", "BBAG", "CBAG"],
    dependency: {
      BBAG: ["ABAG"],
      CBAG: ["BBAG"],
    },
  },
};

/**
 * Returns true if the service is blocked because its dependencies are not yet selected.
 */
export function isServiceBlockedByDependency(
  serviceOptions: ServiceDisplayOption[],
  serviceCode: string,
  type: string,
  selectedServices: Service[],
): boolean {
  const typeRules = ancillaryRules[type];
  if (!typeRules) return false;

  let dependencies = typeRules.dependency?.[serviceCode];
  if (!dependencies) return false;

  const { serviceCatalogue } = useAncillaryStore.getState();
  const groupedServices: Service[] = degroupDisplayServices(
    serviceOptions,
    serviceCatalogue.serviceInventory,
    selectedServices,
  );

  const availableServiceCode = new Set<string>(
    groupedServices.map((s) => s.code),
  );

  for (const dep of dependencies) {
    //This is the check to determine that the dependency is actually present in the available list
    if (availableServiceCode.has(dep)) {
      const satisfied = selectedServices.some(
        (s) => s.code === dep && s.quantity > 0,
      );

      if (!satisfied) return true;
    } else {
      return false;
    }
  }

  return false;
}

/**
 * Expands cascade services so each unit becomes a separate object with quantity 1.
 * [{code:"CBAG", quantity:3}] -> [{code:"CBAG", quantity:1}, ...x3]
 */
export function expandCascadeServices(services: Service[]): Service[] {
  return services.flatMap((s) =>
    s.quantity > 1
      ? Array.from({ length: s.quantity }, () => ({ ...s, quantity: 1 }))
      : [s],
  );
}

/**
 * Resolves the full set of cascade services to remove when a serviceOption is deselected.
 * Filters selectedServices by dependent codes scoped to the same
 * passengers, segments, and bounds as the triggering serviceOption,
 * then expands each matched service by its quantity into individual unit objects.
 */
export function resolveCascadeServicesToRemove(
  serviceOption: ServiceDisplayOption,
  type: string,
  code: string,
  selectedServices: Service[],
): Service[] {
  const dependentCodes = getDependentCodesToRemove(serviceOption, code, type);
  if (dependentCodes.length === 0) return [];

  const passengerSet = new Set(serviceOption.applicablePassengers);
  const segmentSet = new Set(serviceOption.applicableSegments);
  const boundSet = new Set(serviceOption.applicableBounds.map(String));

  const matched = selectedServices.filter(
    (s) =>
      dependentCodes.includes(s.code) &&
      passengerSet.has(s.passengerId) &&
      segmentSet.has(s.flightId) &&
      boundSet.has(String(s.boundIndex)),
  );

  return expandCascadeServices(matched);
}
export function getDependentCodesToRemove(
  serviceOption: ServiceDisplayOption,
  removedCode: string,
  type: string,
): string[] {
  const typeRules = ancillaryRules[type];
  if (!typeRules) return [];

  const sequence = typeRules.sequence;

  const removedIndex = sequence.indexOf(removedCode);
  if (removedIndex === -1) return [];

  // Everything after the removed code in the sequence must also be removed
  return sequence.slice(removedIndex + 1);
}
