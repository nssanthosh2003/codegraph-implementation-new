import { useGlobalStore } from "@/common/store/store/globalStore";
import {
    AddServiceComboResponse,
    BundleProduct,
    ServiceBundles,
    ServicePrices,
} from "@/shared/services/addServiceCombo/api.models";
import { Bundle, ServicePrice } from "../models/service-catalogue.model";
import { addBundles } from "../service/bundles.add.service";
import { useAncillaryStore } from "../store/ancillary.store";
import { addServiceComboToRegistry } from "./serviceRegistry.utils";

export async function handleAddBundle(checkoutId: string, bundles: Bundle[]) {
    try {
        const result = await addBundles(checkoutId, bundles);

        useAncillaryStore.setState((state) => ({
            addedBundles: [...state.addedBundles, ...bundles],
        }));

        addServiceComboToRegistry(bundles)

        const addedBundles = transformBundleResponse(result, bundles);

        useGlobalStore.setState((state) => {
            const cartBundleData = state.cartBundleData ?? {};
            const nextCartBundleData = { ...cartBundleData };

            addedBundles.forEach((bundle) => {
                const key = bundle.code;
                nextCartBundleData[key] = [
                    ...(nextCartBundleData[key] ?? []),
                    bundle,
                ];
            });

            return {
                cartBundleData: nextCartBundleData,
            };
        });
    }
    catch (error) {
        throw error;
    }
}

function transformBundleResponse(
    input: AddServiceComboResponse,
    sourceBundles: Bundle[],
): Bundle[] {
    const bundleLookup = new Map<string | null | undefined, ServiceBundles>(
        input.data.ProductCombinations.map((productCombination) => [productCombination.tid, productCombination]),
    );

    const addedBundles = sourceBundles.map((bundle) => {
        const responseBundle = bundleLookup.get(String(bundle.id));

        if (!responseBundle) {
            return bundle;
        }

        return {
            ...bundle,
            apiId: responseBundle.id,
            code: bundle.code,
            products: mapBundleProducts(responseBundle.products) ?? bundle.products,
            price: bundle.price,
            // price: buildBundlePrice(responseBundle.Prices) ?? bundle.price,
        };
    });

    return addedBundles;
}

function buildBundlePrice(price: ServicePrices | null | undefined): ServicePrice | undefined {
    const priceDetail = price?.totalPrices?.at(0);
    const discount = priceDetail?.discount;

    if (!priceDetail) {
        return undefined;
    }

    return {
        totalAmount: priceDetail.total ?? 0,
        baseAmount: priceDetail.base ?? 0,
        discount: discount
            ? {
                discountCode: discount.discountCode ?? null,
                discountCodes: discount.discountCode ? [discount.discountCode] : [],
                originalTotal: discount.originalTotal ?? null,
                originalBase: null,
                originalTotalTaxes: priceDetail.totalTaxes ?? null,
            }
            : null,
    };
}

function mapBundleProducts(products: BundleProduct[] | null | undefined) {
    if (!products?.length) {
        return undefined;
    }

    return products.map((product) => ({
        code: product.bundleSku?.code ?? product.id,
        serviceCategory: product.bundleSku?.serviceCategory ?? product.productType,
        unitType: product.bundleSku?.unitType ?? product.productType,
        name: product.bundleSku?.name ?? product.descriptions[0]?.content ?? product.id,
    }));
}

function extractBundleCode(bundle: ServiceBundles) {
    return bundle.products?.find((product) => product.bundleSku?.code)?.bundleSku?.code;
}