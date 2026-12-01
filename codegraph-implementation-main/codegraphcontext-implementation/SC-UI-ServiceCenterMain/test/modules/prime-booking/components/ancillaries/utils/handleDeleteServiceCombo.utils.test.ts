import {
    getApiIdsFromBundleIds,
    handleDeleteServiceCombo,
} from '@/modules/prime-booking/components/ancillaries/utils/handleDeleteServiceCombo.utils';
import { deleteServiceCombo } from '@/shared/services/deleteServiceCombo/deleteServiceCombo';
import { useGlobalStore } from '@/common/store/store/globalStore';
import { useAncillaryStore } from '@/modules/prime-booking/components/ancillaries/store/ancillary.store';

jest.mock('@/common/utils/traceUtils', () => ({
    getOrCreateTraceId: () => 'test-trace-id',
}));

jest.mock('@/shared/services/deleteServiceCombo/deleteServiceCombo', () => ({
    deleteServiceCombo: { deleteServiceCombo: jest.fn() },
}));

jest.mock('@/common/store/store/globalStore', () => ({
    useGlobalStore: { getState: jest.fn(), setState: jest.fn() },
}));

jest.mock('@/modules/prime-booking/components/ancillaries/store/ancillary.store', () => ({
    useAncillaryStore: { setState: jest.fn() },
}));

const mockDeleteFn = deleteServiceCombo.deleteServiceCombo as jest.Mock;

const cartBundleData = {
    BAGGAGE: [
        { id: 1, apiId: 'API_1' },
        { id: 2, apiId: 'API_2' },
    ],
    MEALS: [
        { id: 3, apiId: 'API_3' },
    ],
};

beforeEach(() => {
    (useGlobalStore.getState as jest.Mock).mockReturnValue({
        checkoutId: 'CKO123',
        cartBundleData,
    });
    (useGlobalStore.setState as jest.Mock).mockImplementation(() => {});
    (useAncillaryStore.setState as jest.Mock).mockImplementation(() => {});
});

afterEach(() => jest.clearAllMocks());

describe('getApiIdsFromBundleIds', () => {

    it('returns apiIds matching the given bundleIds', () => {
        const result = getApiIdsFromBundleIds(['1', '3'], cartBundleData as any);
        expect(result).toEqual(['API_1', 'API_3']);
    });

    it('returns bundle id as fallback when apiId is not present', () => {
        const data = { CAT: [{ id: 5 }] };
        const result = getApiIdsFromBundleIds(['5'], data as any);
        expect(result).toEqual(['5']);
    });

    it('returns empty array when no bundleIds match', () => {
        const result = getApiIdsFromBundleIds(['99'], cartBundleData as any);
        expect(result).toEqual([]);
    });

    it('returns empty array when cartBundleData is empty', () => {
        const result = getApiIdsFromBundleIds(['1'], {});
        expect(result).toEqual([]);
    });

    it('deduplicates apiIds when same bundle appears in multiple categories', () => {
        const data = {
            CAT1: [{ id: 1, apiId: 'API_1' }],
            CAT2: [{ id: 1, apiId: 'API_1' }],
        };
        const result = getApiIdsFromBundleIds(['1'], data as any);
        expect(result).toEqual(['API_1']);
    });
});

describe('handleDeleteServiceCombo', () => {

    it('calls deleteServiceCombo with checkoutId and resolved productCombinationsIds', async () => {
        mockDeleteFn.mockResolvedValue({ success: true, code: 200 });

        await handleDeleteServiceCombo(['1', '2']);

        expect(mockDeleteFn).toHaveBeenCalledWith({
            checkoutId: 'CKO123',
            productCombinationsIds: ['API_1', 'API_2'],
        });
    });

    it('throws when checkoutId is missing', async () => {
        (useGlobalStore.getState as jest.Mock).mockReturnValue({ checkoutId: null, cartBundleData });

        await expect(handleDeleteServiceCombo(['1'])).rejects.toThrow('Checkout ID not found!');
        expect(mockDeleteFn).not.toHaveBeenCalled();
    });

    it('throws when no matching productCombinationsIds are found', async () => {
        await expect(handleDeleteServiceCombo(['99'])).rejects.toThrow('Product Combination Id not found!');
        expect(mockDeleteFn).not.toHaveBeenCalled();
    });

    it('updates ancillary store to remove deleted bundles', async () => {
        mockDeleteFn.mockResolvedValue({ success: true, code: 200 });

        await handleDeleteServiceCombo(['1']);

        expect(useAncillaryStore.setState).toHaveBeenCalled();
    });

    it('updates global store cartBundleData to remove deleted bundles', async () => {
        mockDeleteFn.mockResolvedValue({ success: true, code: 200 });

        await handleDeleteServiceCombo(['1']);

        expect(useGlobalStore.setState).toHaveBeenCalled();
    });

    it('rethrows error when deleteServiceCombo fails', async () => {
        mockDeleteFn.mockRejectedValue(new Error('upstream error'));

        await expect(handleDeleteServiceCombo(['1'])).rejects.toThrow('upstream error');
    });
});
