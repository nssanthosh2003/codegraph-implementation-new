import { addServiceCombo } from "@/shared/services/addServiceCombo/addServiceCombo";
import { Bundle } from "../models/service-catalogue.model";
import { AddServiceComboInput } from "@/shared/services/addServiceCombo/api.models";

export async function addBundles(checkoutId: string, bundles: Bundle[]) {
    try {
        const input = transformInput(checkoutId, bundles);
        return await addServiceCombo.addServiceCombo(input);
    }
    catch {
        throw new Error('Add Service Combo failed');
    }
}

function transformInput(checkoutId: string, bundles: Bundle[]): AddServiceComboInput {
    return {
        checkoutId,
        productCombinations: bundles.map((bundle) => ({
            id: String(bundle.id),
            products: bundle.products.map((product) => ({
                id: product.code,
                productType: 'ProductService',
            })),
        })),
    };
}