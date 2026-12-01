import { ApolloLink, Observable, execute, gql } from '@apollo/client'
import { createSupportLogLink } from '@/common/lib/support-log-link'

const mockSetSupportLogs = jest.fn()

jest.mock('@/common/store/globalStore', () => ({
  useGlobalStore: {
    getState: () => ({ setSupportLogs: mockSetSupportLogs }),
  },
}))

jest.mock('@/common/utils/traceUtils', () => ({
  getOrCreateTraceId: () => 'fallback-trace-id',
}))

const TEST_QUERY = gql`query TestOp { testField }`

function createMockTerminalLink(
  responseData: Record<string, unknown>,
  responseHeaders: Record<string, string>
): ApolloLink {
  return new ApolloLink((operation) => {
    operation.setContext({
      response: {
        headers: { get: (key: string) => responseHeaders[key] || '' },
      },
    })
    return Observable.of({ data: responseData })
  })
}

function createErrorTerminalLink(
  error: Error,
  responseHeaders?: Record<string, string>
): ApolloLink {
  return new ApolloLink(() => {
    return new Observable((observer) => {
      const networkError = Object.assign(error, {
        networkError: {
          response: responseHeaders
            ? { headers: { get: (key: string) => responseHeaders[key] || '' } }
            : undefined,
        },
      })
      observer.error(networkError)
    })
  })
}

function createContextLink(traceId?: string): ApolloLink {
  return new ApolloLink((operation, forward) => {
    if (traceId) {
      operation.setContext({ traceId })
    }
    return forward(operation)
  })
}

function executeLink(
  link: ApolloLink,
  traceId?: string
): Promise<{ data?: unknown; error?: unknown }> {
  const chain = ApolloLink.from([
    createContextLink(traceId),
    link,
  ])

  return new Promise((resolve) => {
    execute(chain, { query: TEST_QUERY }).subscribe({
      next: (result) => resolve({ data: result.data }),
      error: (err) => resolve({ error: err }),
    })
  })
}

describe('createSupportLogLink', () => {
  let warnSpy: jest.SpyInstance

  beforeEach(() => {
    jest.clearAllMocks()
    warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => undefined)
  })

  afterEach(() => {
    warnSpy.mockRestore()
  })

  it('writes support log with API trace ID on successful response', async () => {
    const link = ApolloLink.from([
      createSupportLogLink(),
      createMockTerminalLink(
        { testField: 'value' },
        {
          'x-trace-id': 'api-trace-1',
          'ama-request-id': 'req-1',
          'ama-request-date': '2026-01-01',
        }
      ),
    ])

    const result = await executeLink(link, 'client-trace-1')

    expect(result.data).toEqual({ testField: 'value' })
    expect(mockSetSupportLogs).toHaveBeenCalledWith({
      traceId: 'api-trace-1',
      errors: [{ requestId: 'req-1', timestamp: '2026-01-01', message: '200 OK' }],
    })
    expect(warnSpy).not.toHaveBeenCalled()
  })

  it('does not mutate response.data shape', async () => {
    const link = ApolloLink.from([
      createSupportLogLink(),
      createMockTerminalLink(
        { nested: { id: 42 } },
        { 'x-trace-id': 't1' }
      ),
    ])

    const result = await executeLink(link)
    expect(result.data).toEqual({ nested: { id: 42 } })
    expect(result.data).not.toHaveProperty('extensions')
  })

  it('falls back to request trace ID and warns when API omits x-trace-id', async () => {
    const link = ApolloLink.from([
      createSupportLogLink(),
      createMockTerminalLink(
        { testField: 'ok' },
        { 'ama-request-id': 'req-2' }
      ),
    ])

    await executeLink(link, 'my-client-trace')

    expect(mockSetSupportLogs).toHaveBeenCalledWith(
      expect.objectContaining({ traceId: 'my-client-trace' })
    )
    expect(mockSetSupportLogs).toHaveBeenCalledWith(
      expect.objectContaining({
        errors: [
          expect.objectContaining({
            message: expect.stringContaining('API response did not include x-trace-id'),
          }),
        ],
      })
    )
    expect(warnSpy).toHaveBeenCalledWith(
      expect.stringContaining('Check API/BFF response-header propagation')
    )
  })

  it('uses getOrCreateTraceId fallback when context has no traceId', async () => {
    const link = ApolloLink.from([
      createSupportLogLink(),
      createMockTerminalLink({ f: 1 }, {}),
    ])

    await executeLink(link) // no traceId in context

    expect(mockSetSupportLogs).toHaveBeenCalledWith(
      expect.objectContaining({ traceId: 'fallback-trace-id' })
    )
  })

  it('writes error support log on network failure', async () => {
    const link = ApolloLink.from([
      createSupportLogLink(),
      createErrorTerminalLink(new Error('Gateway timeout'), {
        'x-trace-id': 'err-trace',
        'ama-request-id': 'err-req-1',
        date: '2026-02-01',
      }),
    ])

    const result = await executeLink(link, 'client-err-trace')

    expect(result.error).toBeDefined()
    expect(mockSetSupportLogs).toHaveBeenCalledWith({
      traceId: 'err-trace',
      errors: [
        expect.objectContaining({
          requestId: 'err-req-1',
          timestamp: '2026-02-01',
        }),
      ],
    })
  })

  it('warns and uses request trace on error when API omits x-trace-id', async () => {
    const link = ApolloLink.from([
      createSupportLogLink(),
      createErrorTerminalLink(new Error('Bad request')),
    ])

    await executeLink(link, 'client-trace-err')

    expect(mockSetSupportLogs).toHaveBeenCalledWith(
      expect.objectContaining({ traceId: 'client-trace-err' })
    )
    expect(warnSpy).toHaveBeenCalledWith(
      expect.stringContaining('API response did not include x-trace-id')
    )
  })

  it('gracefully handles store unavailability on success', async () => {
    mockSetSupportLogs.mockImplementationOnce(() => {
      throw new Error('Store unavailable')
    })

    const link = ApolloLink.from([
      createSupportLogLink(),
      createMockTerminalLink({ ok: true }, { 'x-trace-id': 't1' }),
    ])

    const result = await executeLink(link)
    expect(result.data).toEqual({ ok: true })
  })

  it('gracefully handles store unavailability on error', async () => {
    mockSetSupportLogs.mockImplementationOnce(() => {
      throw new Error('Store unavailable')
    })

    const link = ApolloLink.from([
      createSupportLogLink(),
      createErrorTerminalLink(new Error('fail')),
    ])

    const result = await executeLink(link)
    expect(result.error).toBeDefined()
  })

  it('includes operation name in warning message', async () => {
    const link = ApolloLink.from([
      createSupportLogLink(),
      createMockTerminalLink({ f: 1 }, {}),
    ])

    await executeLink(link)

    expect(warnSpy).toHaveBeenCalledWith(
      expect.stringContaining('TestOp')
    )
  })

  it('passes through date header when ama-request-date is missing', async () => {
    const link = ApolloLink.from([
      createSupportLogLink(),
      createMockTerminalLink(
        { f: 1 },
        { 'x-trace-id': 't1', date: 'Tue, 01 Jan 2026' }
      ),
    ])

    await executeLink(link)

    expect(mockSetSupportLogs).toHaveBeenCalledWith(
      expect.objectContaining({
        errors: [expect.objectContaining({ timestamp: 'Tue, 01 Jan 2026' })],
      })
    )
  })

  it('captures error request ID from context.response (REST link 4xx/5xx)', async () => {
    const link = ApolloLink.from([
      createSupportLogLink(),
      new ApolloLink((operation) => {
        // Simulate REST link storing response headers in context even on error
        operation.setContext({
          response: {
            status: 404,
            statusText: 'Not Found',
            headers: {
              get: (key: string) => {
                const headerMap: Record<string, string> = {
                  'ama-request-id': 'rest-err-req-1',
                  'ama-request-date': '2026-03-01',
                }
                return headerMap[key] || ''
              },
            },
          },
        })
        return new Observable((observer) => {
          observer.error(new Error('REST endpoint returned 404'))
        })
      }),
    ])

    const result = await executeLink(link)

    expect(result.error).toBeDefined()
    expect(mockSetSupportLogs).toHaveBeenCalledWith(
      expect.objectContaining({
        errors: [
          expect.objectContaining({
            requestId: 'rest-err-req-1',
            timestamp: '2026-03-01',
          }),
        ],
      })
    )
  })

  it('logs actual HTTP status (4xx/5xx) instead of always logging 200 OK', async () => {
    const link = ApolloLink.from([
      createSupportLogLink(),
      new ApolloLink((operation) => {
        operation.setContext({
          response: {
            status: 404,
            headers: { get: () => '' },
          },
        })
        return new Observable((observer) => {
          observer.next({ data: { error: 'Not found' } })
          observer.complete()
        })
      }),
    ])

    await executeLink(link)

    expect(mockSetSupportLogs).toHaveBeenCalledWith(
      expect.objectContaining({
        errors: [
          expect.objectContaining({
            message: expect.stringContaining('404'),
          }),
        ],
      })
    )
  })

  it('logs 200 OK for successful responses without embedded error status', async () => {
    const link = ApolloLink.from([
      createSupportLogLink(),
      new ApolloLink((operation) => {
        operation.setContext({
          response: {
            status: 200,
            headers: { get: (key: string) => (key === 'x-trace-id' ? 'api-trace-1' : '') },
          },
        })
        return new Observable((observer) => {
          observer.next({ data: { success: true } })
          observer.complete()
        })
      }),
    ])

    await executeLink(link)

    expect(mockSetSupportLogs).toHaveBeenCalledWith(
      expect.objectContaining({
        errors: [
          expect.objectContaining({
            message: '200 OK',
          }),
        ],
      })
    )
  })
})
