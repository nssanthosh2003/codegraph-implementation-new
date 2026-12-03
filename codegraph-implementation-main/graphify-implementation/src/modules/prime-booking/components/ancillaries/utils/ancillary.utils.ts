import { serviceActions } from "../../order-confirmation/components/Services/Services.css";
import {
  Service,
  AncillaryFilters,
  BoundSegment,
  ServiceDisplayOption,
  ServicePrice,
} from "../models/service-catalogue.model";

export interface CategoryMinPrice {
  minActual: string | undefined;
  minDiscounted: string | undefined;
}

export function getMinPriceByCategory(
  services: Service[],
  flightDetails?: BoundSegment,
): Record<string, CategoryMinPrice> {
  const map: Record<string, CategoryMinPrice> = {};

  const filteredServices = flightDetails
    ? services.filter((service) => {
      if (flightDetails.flightId === "*") {
        return service.boundIndex === flightDetails.boundIndex;
      }
      return (
        service.flightId === flightDetails.flightId &&
        service.boundIndex === flightDetails.boundIndex
      );
    })
    : services;

  const allCategories = [
    ...new Set(services.map((service) => service.serviceCategory)),
  ];

  const servicesByCategory: Record<string, Service[]> = {};
  filteredServices.forEach((service) => {
    if (!servicesByCategory[service.serviceCategory]) {
      servicesByCategory[service.serviceCategory] = [];
    }
    servicesByCategory[service.serviceCategory].push(service);
  });

  allCategories.forEach((category) => {
    const categoryServices = servicesByCategory[category];
    if (categoryServices && categoryServices.length > 0) {
      const actualPrices = categoryServices.map((s) =>
        s.price.discount
          ? (s.price.discount.originalTotal ?? s.price.totalAmount)
          : s.price.totalAmount,
      );
      const discountedPrices = categoryServices
        .filter((s) => s.price.discount !== null)
        .map((s) => s.price.totalAmount);

      const minActualPrice = Math.min(...actualPrices);
      const minDiscountedPrice =
        discountedPrices.length > 0 ? Math.min(...discountedPrices) : undefined;

      map[category] = {
        minActual: minActualPrice.toFixed(2),
        minDiscounted:
          minDiscountedPrice !== undefined
            ? minDiscountedPrice.toFixed(2)
            : undefined,
      };
    } else {
      map[category] = { minActual: undefined, minDiscounted: undefined };
    }
  });

  return map;
}

export function getFilteredServiceList(
  serviceInventory: Service[],
  filters: AncillaryFilters,
): Service[] {
  if (!serviceInventory || serviceInventory.length === 0) {
    return [];
  }

  const passengerIds = new Set(filters.passengers.map((p) => p.id));
  const flightKeys = new Set(
    filters.flightDetails.map((f) => `${f.flightId}__${f.boundIndex}`),
  );

  const requiredCombinations = passengerIds.size * flightKeys.size;

  // Step 1: Filter by type/category only
  const baseFiltered = serviceInventory.filter(
    (e) =>
      e.serviceCategory === filters.serviceCategory &&
      e.type === filters.serviceType &&
      passengerIds.has(e.passengerId) &&
      flightKeys.has(`${e.flightId}__${e.boundIndex}`),
  );

  // Step 2: Group by service (use `code` or another logical key)
  const grouped = new Map<string, Service[]>();

  for (const service of baseFiltered) {
    const key = service.code; // or service.id if that's the common identifier
    if (!grouped.has(key)) {
      grouped.set(key, []);
    }
    grouped.get(key)!.push(service);
  }

  // Step 3: Keep only groups that cover ALL combinations
  const result: Service[] = [];

  for (const [, services] of grouped) {
    const uniquePairs = new Set(
      services.map((s) => `${s.passengerId}__${s.flightId}__${s.boundIndex}`),
    );

    if (uniquePairs.size === requiredCombinations) {
      result.push(...services);
    }
  }

  // no common services
  return result.length > 0 ? result : [];
}
export function groupServicesByCode(
  serviceInventory: Service[],
  services: Service[],
  selectedServices: Service[],
): ServiceDisplayOption[] {
  if(services.length==0)return[];
  
  const selectedCompositeKeys = new Set(
    selectedServices.map((s) => `${s.id}__${s.passengerId}__${s.flightId}`)
  );

  const groupedByCode = new Map<string, number[]>();

  services.forEach((service) => {
    if (!groupedByCode.has(service.code)) {
      groupedByCode.set(service.code, []);
    }
    let inventoryIndex = serviceInventory.findIndex(
      (e) => e.id === service.id && e.passengerId === service.passengerId && e.flightId === service.flightId
    );
    if (inventoryIndex === -1) {
      inventoryIndex = serviceInventory.findIndex((e) => e.id === service.id);
    }
    groupedByCode.get(service.code)!.push(inventoryIndex);
  });
  let groupedResult = Array.from(groupedByCode.entries()).map(
    ([code, indices]) => {
      const selectedMap = new Map(
        selectedServices.map((s) => [`${s.id}__${s.passengerId}__${s.flightId}`, s])
      );

      const groupedServices: Service[] = indices.map((i) => {
        const base = serviceInventory[i];
        const compositeKey = `${base.id}__${base.passengerId}__${base.flightId}`;
        return (
          selectedMap.get(compositeKey) ?? ({ ...base, quantity: 0 } as Service)
        );
      });

      const applicablePassengers = [
        ...new Set(groupedServices.map((s) => s.passengerId)),
      ];
      const applicableSegments = [
        ...new Set(groupedServices.map((s) => s.flightId)),
      ];
      const applicableBounds = [
        ...new Set(groupedServices.map((s) => String(s.boundIndex))),
      ];

      const isSelected = groupedServices.every((s) =>
        selectedCompositeKeys.has(`${s.id}__${s.passengerId}__${s.flightId}`)
      );

      const serviceInventoryIndex = indices;

      let { quantity, hasConflict } = getGroupedServiceQuantity(
        groupedServices,
        selectedServices,
      );

      const { name, unitCapping, serviceCapping, boundIndex, type } =
        groupedServices.find((service) =>
          !selectedCompositeKeys.has(`${service.id}__${service.passengerId}__${service.flightId}`)
        ) ?? groupedServices[0];
      const price = groupedServices.reduce<ServicePrice>(
        (acc, curr) =>
          curr.price.totalAmount < acc.totalAmount
            ? curr.price
            : acc,
        services[0].price
      );
      const quotaValues = groupedServices
        .map((service) => service.quota)
        .filter((quota): quota is number => quota != null && quota !== 9);

      const quota = quotaValues.length > 0 ? Math.min(...quotaValues) : null;

      return {
        applicablePassengers,
        applicableSegments,
        applicableBounds,
        isSelected,
        serviceInventoryIndex,
        quantity,
        name,
        unitCapping,
        serviceCapping,
        quota,
        price,
        baseBound: boundIndex,
        hasConflict,
        code: code,
        type,
      } as ServiceDisplayOption;
    },
  );
  return groupedResult;
}

export function degroupDisplayServices(
  displayOptions: ServiceDisplayOption[],
  servicesInventory: Service[],
  selectedServices: Service[],
): Service[] {
  const selectedIds = new Set(selectedServices.map((s) => s.id));

  return displayOptions.flatMap((option) =>
    option.serviceInventoryIndex.map((index) => {
      let service = servicesInventory[index];
      if (selectedIds.has(service.id)) {
        return {
          ...selectedServices.find((s) => s.id === service.id),
          quantity: option.quantity,
        } as Service;
      } else {
        return {
          ...service,
          quantity: option.quantity,
        } as Service;
      }
    }),
  );
}

export function getGroupedServiceQuantity(
  services: Service[],
  selectedServices: Service[],
): { quantity: number; hasConflict: boolean } {
  const selectedServiceMap = new Map<string, Service>(
    selectedServices.map((s) => [s.id, s]),
  );
  if (selectedServices.length === 0) {
    return { quantity: 1, hasConflict: false };
  }

  const selectedQuantities = services
    .map((service) => selectedServiceMap.get(service.id)?.quantity)
    .filter((quantity): quantity is number => quantity !== undefined);

  if (selectedQuantities.length === 0) {
    return { quantity: 1, hasConflict: false };
  }

  const hasPartialSelection = selectedQuantities.length !== services.length;
  const hasQuantityConflict = new Set(selectedQuantities).size !== 1;

  return {
    quantity: Math.min(...selectedQuantities),
    hasConflict: hasPartialSelection || hasQuantityConflict,
  };
}

export function getValidatedServices(
  degroupedServices: Service[],
  selectedServices: Service[],
): Service[] {
  const degroupedServiceIds = new Set<string>(
    degroupedServices.map((s) => s.id),
  );
  const validatedServices = [
    ...selectedServices.map((service) =>
      degroupedServiceIds.has(service.id)
        ? (degroupedServices.find((s) => s.id == service.id) ?? service)
        : service,
    ),
  ];
  return validatedServices;
}

export function prepareServices(
  groupedDisplayOptions: ServiceDisplayOption[],
  serviceInventory: Service[],
  selectedServices: Service[],
): { haveToDispatch: boolean; servicesToBeAdded: Service[] } {
  const degroupedServices = degroupDisplayServices(
    groupedDisplayOptions.filter((s) => s.hasConflict),
    serviceInventory,
    selectedServices,
  );

  if (degroupedServices.length === 0) {
    return { haveToDispatch: false, servicesToBeAdded: selectedServices };
  }

  return {
    haveToDispatch: true,
    servicesToBeAdded: getValidatedServices(
      degroupedServices,
      selectedServices,
    ),
  };
}

export function hasServiceUpdates(
  confirmedServices: Service[],
  selectedService: Service[],
): boolean {
  if (confirmedServices.length !== selectedService.length) {
    return true;
  }
  const confirmedMap = new Map(
    confirmedServices.map((service) => [service.id, service.quantity]),
  );

  for (const service of selectedService) {
    if (!confirmedMap.has(service.id)) {
      return true;
    }
    if (confirmedMap.get(service.id) !== service.quantity) {
      return true;
    }
  }
  return false;
}

export function getServiceUnitLabel(serviceType: string | undefined): string {
  if (!serviceType) return "";
  return serviceType.toLowerCase() === "baggage"
    ? "bag"
    : serviceType.toLowerCase();
}
