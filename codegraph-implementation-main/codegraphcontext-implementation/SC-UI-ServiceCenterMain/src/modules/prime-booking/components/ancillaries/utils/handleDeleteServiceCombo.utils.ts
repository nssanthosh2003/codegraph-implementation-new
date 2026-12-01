import { useGlobalStore } from "@/common/store/store/globalStore";
import { deleteServiceCombo } from "@/shared/services/deleteServiceCombo/deleteServiceCombo";
import type { Bundle, CartBundleData } from "../models/service-catalogue.model";
import { useAncillaryStore } from "../store/ancillary.store";
import { removeServiceComboFromRegistry } from "./serviceRegistry.utils";

export function getApiIdsFromBundleIds(bundleIds: string[], cartBundleData: CartBundleData = {}): string[] {
    const bundleIdSet = new Set(bundleIds.map((bundleId) => String(bundleId)));

    const apiIds = Object.values(cartBundleData).reduce<string[]>((acc, bundles) => {
        bundles.forEach((bundle: Bundle) => {
            if (bundleIdSet.has(String(bundle.id))) {
                acc.push(bundle.apiId ?? String(bundle.id));
            }
        });

        return acc;
    }, []);

    return [...new Set(apiIds)];
}

export async function handleDeleteServiceCombo(bundleIds: string[]){
    try {
        const checkoutId = useGlobalStore.getState().checkoutId;

        if (!checkoutId) {
            throw new Error('Checkout ID not found!');
        }

        const cartBundleData = useGlobalStore.getState().cartBundleData;
        const productCombinationsIds = getApiIdsFromBundleIds(bundleIds, cartBundleData);

        if (!productCombinationsIds || productCombinationsIds.length <= 0){
            throw new Error('Product Combination Id not found!')
        }
        await deleteServiceCombo.deleteServiceCombo({
            checkoutId,
            productCombinationsIds,
        });
        const deletedBundles = useAncillaryStore.getState().addedBundles.filter(a=>bundleIds.includes(String(a.id)));
        useAncillaryStore.setState((state)=>{
            state.addedBundles = state.addedBundles.filter(a=>!bundleIds.includes(String(a.id)))
        })
        removeServiceComboFromRegistry(deletedBundles)
        useGlobalStore.setState((state)=>({
            cartBundleData: Object.fromEntries(
                Object.entries(state.cartBundleData).map(([key,value])=>{
                    return [key, value.filter(v=>!bundleIds.includes(String(v.id)))]
                })
            )
        }))
    }
    catch(error){
        throw error;
    }
}