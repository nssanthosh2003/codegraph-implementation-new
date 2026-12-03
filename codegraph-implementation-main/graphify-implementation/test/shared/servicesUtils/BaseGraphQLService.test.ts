import {
  BaseGraphQLService,
  createServiceResponse,
  createServiceError,
  executeService,
  ServiceFactory,
} from '@/shared/servicesUtils/base/BaseGraphQLService';
import { ApolloClient, gql } from '@apollo/client';
import { ServiceEndpoint } from '@/shared/servicesUtils/config/endpoints';

jest.mock('@/common/utils/traceUtils', () => ({
  getOrCreateTraceId: () => 'client-request-trace',
}));

class TestGraphQLService extends BaseGraphQLService {
  protected endpoint = ServiceEndpoint.GRAPHQL;
  readonly queryMock = jest.fn();
  readonly mutateMock = jest.fn();

  protected createClient(): ApolloClient<any> {
    return {
      query: this.queryMock,
      mutate: this.mutateMock,
    } as unknown as ApolloClient<any>;
  }

  runQuery(): Promise<{ testValue: string }> {
    return this.query(gql`query TraceHeaderTest { testValue }`);
  }

  runMutation(): Promise<{ testValue: string }> {
    return this.mutate(gql`mutation TraceHeaderTest { testValue }`);
  }
}

// ─── createServiceResponse ────────────────────────────────────────────────────

describe('createServiceResponse', () => {
  it('returns success true with object data', () => {
    const result = createServiceResponse({ id: 1, name: 'test' });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data).toEqual({ id: 1, name: 'test' });
  });

  it('works with primitive data', () => {
    const result = createServiceResponse(42);
    expect(result.success).toBe(true);
    if (result.success) expect(result.data).toBe(42);
  });

  it('works with null data', () => {
    const result = createServiceResponse(null);
    expect(result.success).toBe(true);
  });

  it('works with array data', () => {
    const result = createServiceResponse([1, 2, 3]);
    expect(result.success).toBe(true);
    if (result.success) expect(result.data).toEqual([1, 2, 3]);
  });
});

// ─── createServiceError ───────────────────────────────────────────────────────

describe('createServiceError', () => {
  it('returns success false with error message', () => {
    const result = createServiceError('Something went wrong');
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error).toBe('Something went wrong');
  });

  it('includes details when provided', () => {
    const details = { code: 404 };
    const result = createServiceError('Not found', details);
    if (!result.success) expect(result.details).toEqual(details);
  });

  it('details is undefined when not provided', () => {
    const result = createServiceError('Error');
    if (!result.success) expect(result.details).toBeUndefined();
  });
});

// ─── executeService ───────────────────────────────────────────────────────────

describe('executeService', () => {
  it('returns success result when operation resolves', async () => {
    const result = await executeService(async () => ({ id: 1 }));
    expect(result.success).toBe(true);
    if (result.success) expect(result.data).toEqual({ id: 1 });
  });

  it('returns error result when operation throws Error', async () => {
    const result = await executeService(async () => { throw new Error('DB error'); });
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error).toBe('DB error');
  });

  it('returns Unknown error when operation throws non-Error', async () => {
    const result = await executeService(async () => { throw 'string error'; });
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error).toBe('Unknown error');
  });

  it('returns success with array data', async () => {
    const result = await executeService(async () => [1, 2, 3]);
    expect(result.success).toBe(true);
    if (result.success) expect(result.data).toEqual([1, 2, 3]);
  });
});

// ─── ServiceFactory ───────────────────────────────────────────────────────────

describe('ServiceFactory', () => {
  afterEach(() => ServiceFactory.clearInstances());

  it('clearInstances does not throw', () => {
    expect(() => ServiceFactory.clearInstances()).not.toThrow();
  });
});

describe('BaseGraphQLService query and mutation', () => {
  let errorSpy: jest.SpyInstance;

  beforeEach(() => {
    jest.clearAllMocks();
    errorSpy = jest.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    errorSpy.mockRestore();
  });

  it('passes traceId in Apollo context for queries', async () => {
    const service = new TestGraphQLService();
    service.queryMock.mockResolvedValue({ data: { testValue: 'ok' } });

    await service.runQuery();

    expect(service.queryMock).toHaveBeenCalledWith(
      expect.objectContaining({ context: { traceId: 'client-request-trace' } })
    );
  });

  it('returns result.data directly from queries (no double unwrap)', async () => {
    const service = new TestGraphQLService();
    service.queryMock.mockResolvedValue({ data: { testValue: 'ok' } });

    const result = await service.runQuery();
    expect(result).toEqual({ testValue: 'ok' });
  });

  it('passes traceId in Apollo context for mutations', async () => {
    const service = new TestGraphQLService();
    service.mutateMock.mockResolvedValue({ data: { testValue: 'updated' } });

    await service.runMutation();

    expect(service.mutateMock).toHaveBeenCalledWith(
      expect.objectContaining({ context: { traceId: 'client-request-trace' } })
    );
  });

  it('returns result.data directly from mutations', async () => {
    const service = new TestGraphQLService();
    service.mutateMock.mockResolvedValue({ data: { testValue: 'updated' } });

    const result = await service.runMutation();
    expect(result).toEqual({ testValue: 'updated' });
  });

  it('re-throws query errors after logging to console', async () => {
    const service = new TestGraphQLService();
    service.queryMock.mockRejectedValue(new Error('Upstream unavailable'));

    await expect(service.runQuery()).rejects.toThrow('Upstream unavailable');
    expect(errorSpy).toHaveBeenCalledWith(
      expect.stringContaining('TestGraphQLService query error'),
      expect.any(Error)
    );
  });

  it('re-throws mutation errors after logging to console', async () => {
    const service = new TestGraphQLService();
    service.mutateMock.mockRejectedValue(new Error('Mutation failed'));

    await expect(service.runMutation()).rejects.toThrow('Mutation failed');
    expect(errorSpy).toHaveBeenCalledWith(
      expect.stringContaining('TestGraphQLService mutation error'),
      expect.any(Error)
    );
  });

  it('logs network errors separately', async () => {
    const service = new TestGraphQLService();
    const networkErr = Object.assign(new Error('fail'), {
      networkError: new Error('ECONNREFUSED'),
    });
    service.queryMock.mockRejectedValue(networkErr);

    await expect(service.runQuery()).rejects.toThrow('fail');
    expect(errorSpy).toHaveBeenCalledWith(
      expect.stringContaining('Network error'),
      expect.any(Error)
    );
  });

  it('logs GraphQL errors separately', async () => {
    const service = new TestGraphQLService();
    const gqlErr = Object.assign(new Error('fail'), {
      graphQLErrors: [{ message: 'Field not found' }],
    });
    service.queryMock.mockRejectedValue(gqlErr);

    await expect(service.runQuery()).rejects.toThrow('fail');
    expect(errorSpy).toHaveBeenCalledWith(
      expect.stringContaining('GraphQL errors'),
      expect.arrayContaining([expect.objectContaining({ message: 'Field not found' })])
    );
  });
});
