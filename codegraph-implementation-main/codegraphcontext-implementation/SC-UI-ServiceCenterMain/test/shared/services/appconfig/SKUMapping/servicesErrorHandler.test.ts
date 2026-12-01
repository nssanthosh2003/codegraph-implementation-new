import ServicesErrorHandler, { retryServiceOperation } from '@/shared/services/appconfig/SKUMapping/servicesErrorHandler';
import { ApolloError } from '@apollo/client';

// ─── handleGraphQLError ───────────────────────────────────────────────────────

describe('ServicesErrorHandler.handleGraphQLError', () => {
  it('returns graphQL error message and code when graphQLErrors present', () => {
    const error = new ApolloError({
      graphQLErrors: [{ message: 'Field not found', extensions: { code: 'NOT_FOUND', statusCode: 404 }, locations: [], path: [], nodes: [] }],
    });
    const result = ServicesErrorHandler.handleGraphQLError(error);
    expect(result.message).toBe('Field not found');
    expect(result.code).toBe('NOT_FOUND');
    expect(result.statusCode).toBe(404);
  });

  it('falls back to GRAPHQL_ERROR code when extension code is missing', () => {
    const error = new ApolloError({
      graphQLErrors: [{ message: 'Some error', extensions: {}, locations: [], path: [], nodes: [] }],
    });
    const result = ServicesErrorHandler.handleGraphQLError(error);
    expect(result.code).toBe('GRAPHQL_ERROR');
    expect(result.statusCode).toBe(400);
  });

  it('returns network error info when networkError present', () => {
    const error = new ApolloError({ networkError: new Error('Connection refused') });
    const result = ServicesErrorHandler.handleGraphQLError(error);
    expect(result.message).toBe('Network error: Unable to connect to server');
    expect(result.code).toBe('NETWORK_ERROR');
    expect(result.statusCode).toBe(500);
  });

  it('returns UNKNOWN_ERROR when no graphQL or network error', () => {
    const error = new ApolloError({ errorMessage: 'Generic failure' });
    const result = ServicesErrorHandler.handleGraphQLError(error);
    expect(result.code).toBe('UNKNOWN_ERROR');
    expect(result.statusCode).toBe(500);
  });

  it('attaches originalError to result', () => {
    const error = new ApolloError({ networkError: new Error('net') });
    const result = ServicesErrorHandler.handleGraphQLError(error);
    expect(result.originalError).toBeDefined();
  });
});

// ─── handleServiceError ───────────────────────────────────────────────────────

describe('ServicesErrorHandler.handleServiceError', () => {
  it('returns message from Error instance', () => {
    const result = ServicesErrorHandler.handleServiceError(new Error('Something broke'));
    expect(result.message).toBe('Something broke');
    expect(result.code).toBe('SERVICE_ERROR');
  });

  it('returns string error as message', () => {
    const result = ServicesErrorHandler.handleServiceError('plain string error');
    expect(result.message).toBe('plain string error');
  });

  it('returns fallback message for non-string, non-Error type', () => {
    const result = ServicesErrorHandler.handleServiceError({ weird: true });
    expect(result.message).toBe('Unknown service error');
  });

  it('includes context in console output without throwing', () => {
    expect(() => ServicesErrorHandler.handleServiceError(new Error('ctx'), 'myContext')).not.toThrow();
  });
});

// ─── formatUserError ─────────────────────────────────────────────────────────

describe('ServicesErrorHandler.formatUserError', () => {
  it('formats GRAPHQL_VALIDATION_FAILED with operation', () => {
    const msg = ServicesErrorHandler.formatUserError({ message: '', code: 'GRAPHQL_VALIDATION_FAILED' }, 'create SKU');
    expect(msg).toContain('Invalid data provided for create SKU');
  });

  it('formats NETWORK_ERROR', () => {
    const msg = ServicesErrorHandler.formatUserError({ message: '', code: 'NETWORK_ERROR' });
    expect(msg).toContain('Unable to connect to server');
  });

  it('formats UNAUTHORIZED', () => {
    const msg = ServicesErrorHandler.formatUserError({ message: '', code: 'UNAUTHORIZED' });
    expect(msg).toBe('You are not authorized to perform this action.');
  });

  it('formats NOT_FOUND with operation', () => {
    const msg = ServicesErrorHandler.formatUserError({ message: '', code: 'NOT_FOUND' }, 'delete');
    expect(msg).toContain('not found for delete');
  });

  it('falls back to error message for unknown code', () => {
    const msg = ServicesErrorHandler.formatUserError({ message: 'Custom error', code: 'CUSTOM' });
    expect(msg).toBe('Custom error');
  });

  it('falls back to generic message when no message and unknown code', () => {
    const msg = ServicesErrorHandler.formatUserError({ message: '', code: 'CUSTOM' }, 'save');
    expect(msg).toContain('save');
  });
});

// ─── retryServiceOperation ───────────────────────────────────────────────────

describe('retryServiceOperation', () => {
  it('returns result on first successful attempt', async () => {
    const op = jest.fn().mockResolvedValue('ok');
    await expect(retryServiceOperation(op, { maxAttempts: 3, delay: 1 })).resolves.toBe('ok');
    expect(op).toHaveBeenCalledTimes(1);
  });

  it('retries on failure and succeeds on second attempt', async () => {
    const op = jest.fn()
      .mockRejectedValueOnce(new Error('fail'))
      .mockResolvedValue('success');
    await expect(retryServiceOperation(op, { maxAttempts: 3, delay: 1 })).resolves.toBe('success');
    expect(op).toHaveBeenCalledTimes(2);
  });

  it('throws after exhausting all attempts', async () => {
    const op = jest.fn().mockRejectedValue(new Error('always fails'));
    await expect(retryServiceOperation(op, { maxAttempts: 3, delay: 1 })).rejects.toThrow('always fails');
    expect(op).toHaveBeenCalledTimes(3);
  });

  it('uses default maxAttempts of 3 when options not provided', async () => {
    const op = jest.fn().mockRejectedValue(new Error('fail'));
    await expect(retryServiceOperation(op, { delay: 1 })).rejects.toThrow();
    expect(op).toHaveBeenCalledTimes(3);
  });

  it('does not apply exponential backoff when backoff is false', async () => {
    const op = jest.fn()
      .mockRejectedValueOnce(new Error('fail'))
      .mockResolvedValue('done');
    await expect(retryServiceOperation(op, { maxAttempts: 2, delay: 1, backoff: false })).resolves.toBe('done');
  });
});
