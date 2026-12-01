import type { Service } from "../models/service-catalogue.model";

type ScopeCheck = (service: Service) => boolean;

export const serviceKey = (s: Service) =>
  `${s.id}__${s.passengerId}__${s.flightId}__${s.boundIndex}__${s.type}`;

const pendingServiceKey = (s: Service) => `${s.id}__${s.passengerId}__${s.flightId}`;

// "Add Service" in manage order stages services as pending instead of calling the API.
// Only pending services inside the current edit scope are replaced.
export function planAddPending({
  servicesToBeAdded,
  pendingAdditionServices,
  storedServices,
  isInScope,
}: {
  servicesToBeAdded: Service[];
  pendingAdditionServices: Service[];
  storedServices: Service[];
  isInScope: ScopeCheck;
}) {
  const scopedPending = pendingAdditionServices.filter(isInScope);
  const preservedPending = pendingAdditionServices.filter((s) => !isInScope(s));

  // Services already on the order must not be added again.
  const storedKeys = new Set(storedServices.map(serviceKey));
  const newlyAdded = Array.from(
    new Map(
      servicesToBeAdded
        .filter((s) => !storedKeys.has(serviceKey(s)))
        .map((s) => [serviceKey(s), s]),
    ).values(),
  );

  return { scopedPending, preservedPending, newlyAdded };
}

// "Clear all" in manage order drops unsaved selections in the current scope only.
export function planCancelPending({
  pendingAdditionServices,
  storedServices,
  selectedServices,
  isInScope,
}: {
  pendingAdditionServices: Service[];
  storedServices: Service[];
  selectedServices: Service[];
  isInScope: ScopeCheck;
}) {
  const scopedPending = pendingAdditionServices.filter(isInScope);
  const preservedPending = pendingAdditionServices.filter((s) => !isInScope(s));

  const storedKeys = new Set(storedServices.map(serviceKey));
  const preservedSelections = selectedServices.filter(
    (s) => !isInScope(s) || storedKeys.has(serviceKey(s)),
  );

  return {
    scopedPending,
    preservedPending,
    preservedSelections,
    nextPendingKeys: new Set(preservedPending.map(pendingServiceKey)),
  };
}
