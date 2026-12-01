import { BundleTableProps } from "../Ancillary.types";
import { AncillaryFilters, Bundle, BundleDisplayOption, BundleProduct, Service, ServicePrice } from "../models/service-catalogue.model";
import { useAncillaryStore } from "../store/ancillary.store";
import { capitalize } from '@/modules/prime-booking/components/cart/utils/capitalize-utils';

export function getServicesFromProducts(products: BundleProduct[], boundIndex: number, flightId: string, paxId: string, serviceInventory: Service[]): Service[] {

    return serviceInventory.filter(
        sku => (sku.boundIndex == boundIndex &&
            sku.flightId == flightId && sku.passengerId == paxId &&
            products.map(product => product.code).includes(sku.code)
        )) ?? [];
}

export function getFilteredBundles(
    bundles: Bundle[],
    filters: AncillaryFilters,
): Bundle[] {
    if (!bundles?.length || !filters.flightDetails.length || !filters.passengers.length) {
        return [];
    }

    const selectedFlightKeys = new Set(
        filters.flightDetails.map((flight) => `${flight.boundIndex}_${flight.flightId}`),
    );
    const selectedPaxIds = new Set(filters.passengers.map((pax) => pax.id));

    const requiredPairs = Array.from(selectedFlightKeys).flatMap((flightKey) =>
        Array.from(selectedPaxIds).map((paxId) => `${flightKey}_${paxId}`),
    );

    const bundlesByCode = new Map<string, Bundle[]>();

    for (const bundle of bundles) {
        const flightKey = `${bundle.boundIndex}_${bundle.flightId}`;
        if (!selectedFlightKeys.has(flightKey) || !selectedPaxIds.has(bundle.passengerId)) {
            continue;
        }

        const bundleGroup = bundlesByCode.get(bundle.code) ?? [];
        bundleGroup.push(bundle);
        bundlesByCode.set(bundle.code, bundleGroup);
    }

    return Array.from(bundlesByCode.values())
        .filter((group) => {
            const presentPairs = new Set(
                group.map((bundle) => `${bundle.boundIndex}_${bundle.flightId}_${bundle.passengerId}`),
            );

            return requiredPairs.every((pair) => {
                const [flightKey, paxId] = pair.split(/_(.+)/);
                return presentPairs.has(`${flightKey}_${paxId}`);
            });
        })
        .flat();
}

export function groupBundlesByCode(bundles: Bundle[]): BundleDisplayOption[] {
    if (!bundles.length) {
        return [];
    }
    const { addedBundles } = useAncillaryStore.getState();
    const addedBundleIds = new Set(addedBundles.map((bundle) => bundle.id));
    const bundlesByCode = new Map<string, { bundle: Bundle; index: number }[]>();

    bundles.forEach((bundle, index) => {
        const groupedBundles = bundlesByCode.get(bundle.code) ?? [];
        groupedBundles.push({ bundle, index });
        bundlesByCode.set(bundle.code, groupedBundles);
    });

    return Array.from(bundlesByCode.entries()).map(([code, groupedBundles]) => {
        const price = groupedBundles.reduce<ServicePrice>((acc,
            { bundle }) =>
            bundle.price.totalAmount < acc.totalAmount ?
                bundle.price : acc
            , groupedBundles[0].bundle.price)
        const isAdded = groupedBundles.every(({ bundle }) => addedBundleIds.has(bundle.id));

        //getting base details from the first bundle
        const unitType = groupedBundles[0].bundle.products.map(p => p.unitType).join(" + ");
        const name = groupedBundles[0].bundle.products.map(p => capitalize(p.name)).join(" + ");
        const id = groupedBundles.map(({ bundle }) => bundle).map(bundle => bundle.id).join("_");

        return {
            bundles: groupedBundles.map(({ bundle }) => bundle),
            code,
            id,
            associatedBundleIds: groupedBundles.map(({ bundle }) => bundle.id),
            bundleLookupIndices: groupedBundles.map(({ index }) => index),

            name,
            unitType,
            price,
            isAdded,
        } as BundleDisplayOption;
    });
}

