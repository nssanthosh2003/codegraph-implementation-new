import { ApolloError } from '@apollo/client';
import { addServiceCombo } from '@/shared/services/addServiceCombo/addServiceCombo';
import { ADD_SERVICE_COMBO } from '@/shared/services/addServiceCombo/queries';
import { AddServiceComboInput } from '@/shared/services/addServiceCombo/api.models';

jest.mock('@/common/utils/traceUtils', () => ({
    getOrCreateTraceId: () => 'test-trace-id',
}));

const mockInput: AddServiceComboInput = {
    checkoutId: 'CKO123',
    productCombinations: [
        { id: 'COMBO1', products: [{ id: 'PROD1', productType: 'BAGGAGE' }] },
    ],
};

const mockMutateResult = {
    addServiceCombo: {
        data: {
            ProductCombinations: [
                { id: 'COMBO1', travelerId: 'T1', flightIds: ['F1'], products: [], quotaStatus: 'AVAILABLE' },
            ],
        },
    },
};

let mutateSpy: jest.SpyInstance;

beforeEach(() => {
    mutateSpy = jest.spyOn(addServiceCombo as any, 'mutate');
});

afterEach(() => jest.restoreAllMocks());

describe('addServiceCombo.addServiceCombo', () => {

    it('calls mutate with correct arguments', async () => {
        mutateSpy.mockResolvedValue(mockMutateResult);

        await addServiceCombo.addServiceCombo(mockInput);

        expect(mutateSpy).toHaveBeenCalledWith(
            ADD_SERVICE_COMBO,
            { input: mockInput },
            { errorPolicy: 'all' }
        );
    });

    it('returns the addServiceCombo data on success', async () => {
        mutateSpy.mockResolvedValue(mockMutateResult);

        const result = await addServiceCombo.addServiceCombo(mockInput);

        expect(result).toEqual(mockMutateResult.addServiceCombo);
    });

    it('rethrows a non-ApolloError as-is', async () => {
        mutateSpy.mockRejectedValue(new Error('network failure'));

        await expect(addServiceCombo.addServiceCombo(mockInput)).rejects.toThrow('network failure');
    });

    it('throws enriched error with server message from networkError.result.error.message', async () => {
        const apolloError = new ApolloError({
            errorMessage: 'apollo error',
            networkError: { result: { error: { message: 'Server down' } } } as any,
        });
        mutateSpy.mockRejectedValue(apolloError);

        await expect(addServiceCombo.addServiceCombo(mockInput)).rejects.toThrow('Server down');
    });

    it('uses error[0].message when result.error is an array', async () => {
        const apolloError = new ApolloError({
            errorMessage: 'apollo error',
            networkError: { result: { error: [{ message: 'Array error msg' }] } } as any,
        });
        mutateSpy.mockRejectedValue(apolloError);

        await expect(addServiceCombo.addServiceCombo(mockInput)).rejects.toThrow('Array error msg');
    });

    it('uses error[0].code when only code is present', async () => {
        const apolloError = new ApolloError({
            errorMessage: 'apollo error',
            networkError: { result: { error: [{ code: 'ERR_001' }] } } as any,
        });
        mutateSpy.mockRejectedValue(apolloError);

        await expect(addServiceCombo.addServiceCombo(mockInput)).rejects.toThrow('ERR_001');
    });

    it('attaches response headers to the thrown error', async () => {
        const apolloError = new ApolloError({
            errorMessage: 'apollo error',
            networkError: {
                result: { error: { message: 'err' } },
                response: {
                    headers: { get: (key: string) => (key === 'x-trace-id' ? 'trace-123' : null) },
                },
            } as any,
        });
        mutateSpy.mockRejectedValue(apolloError);

        try {
            await addServiceCombo.addServiceCombo(mockInput);
        } catch (e: any) {
            expect(e.headers).toEqual({ 'x-trace-id': 'trace-123' });
        }
    });

    it('attaches rawResponse to the thrown error', async () => {
        const rawResult = { error: [{ code: 'ERR_001' }] };
        const apolloError = new ApolloError({
            errorMessage: 'apollo error',
            networkError: { result: rawResult } as any,
        });
        mutateSpy.mockRejectedValue(apolloError);

        try {
            await addServiceCombo.addServiceCombo(mockInput);
        } catch (e: any) {
            expect(e.rawResponse).toEqual(rawResult);
        }
    });

    it('falls back to error.message when no networkError fields exist', async () => {
        const apolloError = new ApolloError({ errorMessage: 'fallback message' });
        mutateSpy.mockRejectedValue(apolloError);

        await expect(addServiceCombo.addServiceCombo(mockInput)).rejects.toThrow('fallback message');
    });
});
