import type { Service, ServiceDisplayOption } from '../models/service-catalogue.model';

export function getServiceLockStatus({
  serviceOption,
  inventory,
  storedServices,
  pendingAdditionServices,
  isManageOrder = false,
}: {
  serviceOption: ServiceDisplayOption;
  inventory: Service[];
  storedServices: Service[];
  pendingAdditionServices: Service[];
  isManageOrder?: boolean;
}): boolean {
  if (!isManageOrder) {
    // In create-order flow, the current selection is local state and must remain editable.
    // Only the persisted order services from manage-order should be treated as locked.
    return false;
  }

  const hasStoredMatch = serviceOption.serviceInventoryIndex.some((index) => {
    const service = inventory[index];
    if (!service) return false;

    const key = `${service.id}__${service.passengerId}__${service.flightId}`;
    return storedServices.some(
      (stored) =>
        `${stored.id}__${stored.passengerId}__${stored.flightId}` === key,
    );
  });

  if (hasStoredMatch) {
    return true;
  }

  // Local pending additions are editable/deselectable in both flows.
  return false;
}
