import { formatCurrency } from "@/common/lib/currency-formatting";
import { AddedSeat } from "../components/AncillarySeats/types/seatMapping.types";
import { Bundle, Service, ServiceDisplayOption, ServiceRegistryItem, ServiceRegistrySource } from "../models/service-catalogue.model";
import { useAncillaryStore } from "../store/ancillary.store";

export function addServiceToRegistry(services: Service[]) {
    services.forEach(service => {
        const key = createRegistryKey(service.boundIndex, service.flightId, service.passengerId);
        useAncillaryStore.setState((state) => {
            const typeGroup = (state.serviceRegistry[service.type] ??= {});
            const passengerGroup = (typeGroup[key] ??= {});

            if ((passengerGroup[service.code] ?? []).map(service => service.service?.id).includes(service.id)) return;

            passengerGroup[service.code] = [
                ...(passengerGroup[service.code] ?? []),
                { source: ServiceRegistrySource.service, service }
            ];
        });
    });
}

export function addServiceComboToRegistry(serviceCombos: Bundle[]) {
    serviceCombos.forEach(combo => {
        combo.products.forEach(product => {
            const key = createRegistryKey(combo.boundIndex, combo.flightId, combo.passengerId);
            useAncillaryStore.setState((state) => {
                const typeGroup = (state.serviceRegistry[product.unitType] ??= {});
                const passengerGroup = (typeGroup[key] ??= {});

                if ((passengerGroup[product.code] ?? []).map(combo => combo.serviceCombo?.id).includes(combo.id)) return;

                passengerGroup[product.code] = [
                    ...(passengerGroup[product.code] ?? []),
                    { source: ServiceRegistrySource.serviceCombo, serviceCombo: combo }
                ];
            });
        });
    });
}

export function addSeatComboToRegistry(seatCombos: AddedSeat[]) {
    seatCombos.forEach(seat => {
        seat.seat.forEach(singleSeat => {
            if (singleSeat.bundleType && singleSeat.bundleCode) {
                const key = createRegistryKey(0, seat.flightID, singleSeat.travelerId);
                useAncillaryStore.setState((state) => {
                    const typeGroup = (state.serviceRegistry[singleSeat.bundleType!] ??= {});
                    const passengerGroup = (typeGroup[key] ??= {});

                    if ((passengerGroup[singleSeat.bundleCode!] ?? []).map(combo => combo.seatCombo?.seat?.[0]?.bundleId).includes(singleSeat?.bundleId)) return;

                    passengerGroup[singleSeat.bundleCode!] = [
                        ...(passengerGroup[singleSeat.bundleCode!] ?? []),
                        { source: ServiceRegistrySource.seatCombo, seatCombo: {...seat, seat: [singleSeat]} }
                    ];
                });
            }
        });
    });
}

export function removeServiceFromRegistry(services: Service[]) {
    services.forEach(service => {
        const key = createRegistryKey(service.boundIndex, service.flightId, service.passengerId);
        useAncillaryStore.setState((state) => {
            state.serviceRegistry[service.type][key][service.code] = state.serviceRegistry[service.type][key][service.code].filter(s => s.source !== ServiceRegistrySource.service);
        });
    });
}

export function removeServiceComboFromRegistry(serviceCombos: Bundle[]) {
    serviceCombos.forEach(combo => {
        combo.products.forEach(product => {
            const key = createRegistryKey(combo.boundIndex, combo.flightId, combo.passengerId);
            useAncillaryStore.setState((state) => {
                state.serviceRegistry[product.unitType][key][product.code] = state.serviceRegistry[product.unitType][key][product.code].filter(s => s.source !== ServiceRegistrySource.serviceCombo);
            });
        });
    });
}

export function removeSeatComboFromRegistry(seatCombos: AddedSeat[]) {
    seatCombos.forEach(seat => {
        seat.seat.forEach(singleSeat => {
            if (singleSeat.bundleCode && singleSeat.bundleType) {
                const key = createRegistryKey(0, seat.flightID, singleSeat.travelerId);
                useAncillaryStore.setState((state) => {
                    state.serviceRegistry[singleSeat.bundleType!][key][singleSeat.bundleCode!] = state.serviceRegistry[singleSeat.bundleType!][key][singleSeat.bundleCode!].filter(s => s.source !== ServiceRegistrySource.seatCombo);
                });
            }
        });
    });
}

function createRegistryKey(boundIndex: number, flightId: string, passengerId: string) {
    return `${boundIndex}_${flightId}_${passengerId}`;
}

export function checkServiceInRegistry(
    service: { code: string, serviceType: string, boundIndex: number, flightId: string, passengerId: string }
) {
    const key = createRegistryKey(service.boundIndex, service.flightId, service.passengerId);
    const registryType = useAncillaryStore.getState().serviceRegistry[service.serviceType]?.[key] || {};
    const registryItem = registryType?.[service.code] || [];
    const cappings = getCappings(service.code);
    if (registryItem.length >= cappings.serviceCapping) {
        return registryItem;
    }
    if (Object.entries(registryType).reduce((acc, [_, s]) => acc + s.length, 0) >= cappings.unitCapping) {
        return Object.values(registryType).flat();
    }
}

function getCappings(serviceCode: string) {
    const service = useAncillaryStore.getState().serviceCatalogue.serviceInventory.find(s => s.code === serviceCode);
    return {
        serviceCapping: service?.serviceCapping || 0,
        unitCapping: service?.unitCapping || 0
    }
}

export function getConflictsFromServiceOptions(serviceOptions: ServiceDisplayOption[]): Record<string, ServiceRegistryItem[]> {
    const { serviceCatalogue } = useAncillaryStore.getState();
    const services: Service[] = serviceOptions
        .flatMap((serviceOption) => serviceOption.serviceInventoryIndex)
        .map((serviceIndex) => serviceCatalogue.serviceInventory.at(serviceIndex)!);

    return getConflictsFromServices(services);
}

export function getConflictsFromServices(services: Service[]): Record<string, ServiceRegistryItem[]> {
    const { storedServices } = useAncillaryStore.getState();
    const confirmedServicesIds = new Set(...storedServices.map(s => s.id));
    return services.filter(s => !confirmedServicesIds.has(s.id)).reduce<Record<string, ServiceRegistryItem[]>>((acc, service) => {
        const conflictServices = checkServiceInRegistry({
            code: service.code,
            serviceType: service.type,
            boundIndex: service.boundIndex,
            passengerId: service.passengerId,
            flightId: service.flightId
        });

        if (conflictServices) {
            acc[`${service.id}`] = conflictServices;
        }

        return acc;
    }, {});
}

export function getConflictLabel(items: ServiceRegistryItem[]) {

    const { serviceCatalogue } = useAncillaryStore.getState();
    const currencyCode = serviceCatalogue.currencyDetails?.code ?? '';

    let labels: string[] = [];
    let label: string;
    let price: string;

    items.forEach(item => {
        switch (item.source) {
            case ServiceRegistrySource.service:
                label = item.service?.type!;
                price = formatCurrency(item.service?.price.totalAmount!, currencyCode)
                break
            case ServiceRegistrySource.serviceCombo:
                label = item.serviceCombo?.products.map(p => p.unitType).join(" + ")!;
                price = formatCurrency(item.serviceCombo?.price.totalAmount!, currencyCode)
                break
            case ServiceRegistrySource.seatCombo:
                label = `Seat + ${item.seatCombo?.seat?.[0]?.bundleType}`
                price = formatCurrency(item.seatCombo?.seat?.[0]?.price!, currencyCode)
                break
        }
        labels.push(`${label!} (${price})`);
    })

    return labels
}