import { ApolloError } from '@apollo/client';
import { deleteServiceCombo } from '@/shared/services/deleteServiceCombo/deleteServiceCombo';
import { DELETE_SERVICE_COMBO } from '@/shared/services/deleteServiceCombo/queries';
import { DeleteServicesComboInput } from '@/shared/services/deleteServiceCombo/api.models';

jest.mock('@/common/utils/traceUtils', () => ({
    getOrCreateTraceId: () => 'test-trace-id',
}));

const mockInput: DeleteServicesComboInput = {
    checkoutId: 'CKO123',
    productCombinationsIds: ['COMBO1', 'COMBO2'],
};

const mockMutateResult = {
    deleteServiceCombo: {
        success: true,
        message: 'Deleted successfully',
        code: 200,
    },
};

let mutateSpy: jest.SpyInstance;

beforeEach(() => {
    mutateSpy = jest.spyOn(deleteServiceCombo as any, 'mutate');
});

afterEach(() => jest.restoreAllMocks());

describe('deleteServiceCombo.deleteServiceCombo', () => {

    it('calls mutate with correct arguments', async () => {
        mutateSpy.mockResolvedValue(mockMutateResult);

        await deleteServiceCombo.deleteServiceCombo(mockInput);

        expect(mutateSpy).toHaveBeenCalledWith(
            DELETE_SERVICE_COMBO,
            { input: mockInput },
            { errorPolicy: 'all' }
        );
    });

    it('returns the deleteServiceCombo data on success', async () => {
        mutateSpy.mockResolvedValue(mockMutateResult);

        const result = await deleteServiceCombo.deleteServiceCombo(mockInput);

        expect(result).toEqual(mockMutateResult.deleteServiceCombo);
    });

    it('rethrows a non-ApolloError as-is', async () => {
        mutateSpy.mockRejectedValue(new Error('network failure'));

        await expect(deleteServiceCombo.deleteServiceCombo(mockInput)).rejects.toThrow('network failure');
    });

    it('throws enriched error with server message from networkError.result.error.message', async () => {
        const apolloError = new ApolloError({
            errorMessage: 'apollo error',
            networkError: { result: { error: { message: 'Server down' } } } as any,
        });
        mutateSpy.mockRejectedValue(apolloError);

        await expect(deleteServiceCombo.deleteServiceCombo(mockInput)).rejects.toThrow('Server down');
    });

    it('uses error[0].message when result.error is an array', async () => {
        const apolloError = new ApolloError({
            errorMessage: 'apollo error',
            networkError: { result: { error: [{ message: 'Array error msg' }] } } as any,
        });
        mutateSpy.mockRejectedValue(apolloError);

        await expect(deleteServiceCombo.deleteServiceCombo(mockInput)).rejects.toThrow('Array error msg');
    });

    it('uses error[0].code when only code is present', async () => {
        const apolloError = new ApolloError({
            errorMessage: 'apollo error',
            networkError: { result: { error: [{ code: 'ERR_404' }] } } as any,
        });
        mutateSpy.mockRejectedValue(apolloError);

        await expect(deleteServiceCombo.deleteServiceCombo(mockInput)).rejects.toThrow('ERR_404');
    });

    it('attaches response headers to the thrown error', async () => {
        const apolloError = new ApolloError({
            errorMessage: 'apollo error',
            networkError: {
                result: { error: { message: 'err' } },
                response: {
                    headers: { get: (key: string) => (key === 'ama-request-id' ? 'req-abc' : null) },
                },
            } as any,
        });
        mutateSpy.mockRejectedValue(apolloError);

        try {
            await deleteServiceCombo.deleteServiceCombo(mockInput);
        } catch (e: any) {
            expect(e.headers).toEqual({ 'ama-request-id': 'req-abc' });
        }
    });

    it('attaches rawResponse to the thrown error', async () => {
        const rawResult = { error: [{ message: 'raw error' }] };
        const apolloError = new ApolloError({
            errorMessage: 'apollo error',
            networkError: { result: rawResult } as any,
        });
        mutateSpy.mockRejectedValue(apolloError);

        try {
            await deleteServiceCombo.deleteServiceCombo(mockInput);
        } catch (e: any) {
            expect(e.rawResponse).toEqual(rawResult);
        }
    });

    it('falls back to error.message when no networkError fields exist', async () => {
        const apolloError = new ApolloError({ errorMessage: 'fallback message' });
        mutateSpy.mockRejectedValue(apolloError);

        await expect(deleteServiceCombo.deleteServiceCombo(mockInput)).rejects.toThrow('fallback message');
    });
});
