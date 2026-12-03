import { ApolloLink, FetchResult, Observable } from '@apollo/client'
import { getOrCreateTraceId } from '../utils/traceUtils'
import { extractErrorMessage } from './error-formatting'

interface ResponseHeaders {
  'x-trace-id': string
  'ama-request-id': string
  'ama-request-date': string
  date: string
}

function extractResponseHeaders(context: Record<string, any>): ResponseHeaders {
  const fetchResponse = context.response || {}
  const get = (key: string): string =>
    fetchResponse?.headers?.get?.(key) || ''

  return {
    'x-trace-id': get('x-trace-id'),
    'ama-request-id': get('ama-request-id'),
    'ama-request-date': get('ama-request-date'),
    date: get('date'),
  }
}

function extractErrorResponseHeaders(error: any, context?: Record<string, any>): ResponseHeaders {
  let headers: any = null

  // First, try to get headers from the context (set by downstream links)
  if (context?.response?.headers) {
    headers = context.response.headers
  }
  // Then try multiple error object paths (different link types throw errors differently)
  else if (error?.networkError?.response?.headers) {
    headers = error.networkError.response.headers
  } else if (error?.response?.headers) {
    headers = error.response.headers
  } else if (error?.extensions?.response?.headers) {
    headers = error.extensions.response.headers
  }

  const get = (key: string): string => {
    if (!headers) return ''
    if (typeof headers.get === 'function') {
      return headers.get(key) || ''
    }
    return headers[key] || ''
  }

  return {
    'x-trace-id': get('x-trace-id'),
    'ama-request-id': get('ama-request-id'),
    'ama-request-date': get('ama-request-date'),
    date: get('date'),
  }
}

function getMissingTraceIdWarning(fallbackTraceId: string): string {
  return `WARNING: API response did not include x-trace-id. Using request trace ID ${fallbackTraceId}. Check API/BFF response-header propagation.`
}

function writeSupportLog(
  traceId: string,
  requestId: string,
  timestamp: string,
  message: string
): void {
  try {
    const { useGlobalStore } = require('@/common/store/globalStore')
    const { setSupportLogs } = useGlobalStore.getState()
    setSupportLogs({
      traceId,
      errors: [{ requestId, timestamp, message }],
    })
  } catch {
    // Store unavailable during SSR/tests — console.warn already fired
  }
}

/**
 * Apollo link that writes support logs once per network operation.
 * Runs at the outermost position in the link chain so Apollo
 * deduplication has already collapsed identical in-flight requests
 * into a single network call before this link observes the result.
 */
export function createSupportLogLink(): ApolloLink {
  return new ApolloLink((operation, forward) => {
    const requestTraceId: string =
      operation.getContext().traceId || getOrCreateTraceId()

    return new Observable<FetchResult>((observer) => {
      const sub = forward(operation).subscribe({
        next(response) {
          const context = operation.getContext()
          const headers = extractResponseHeaders(context)
          const apiTraceId = headers['x-trace-id']
          const traceId = apiTraceId || requestTraceId
          const warning = apiTraceId
            ? ''
            : getMissingTraceIdWarning(requestTraceId)

          if (!apiTraceId) {
            console.warn(
              `[SupportLogLink] ${operation.operationName || 'operation'}: ${warning}`
            )
          }

          // Extract HTTP status from context if available
          const httpStatus = context.response?.status || 200
          const statusMessage = httpStatus >= 400 ? `${httpStatus}` : '200 OK'

          writeSupportLog(
            traceId,
            headers['ama-request-id'],
            headers['ama-request-date'] || headers.date,
            warning ? `${statusMessage}\n${warning}` : statusMessage
          )

          observer.next(response)
        },
        error(error) {
          const context = operation.getContext()
          const headers = extractErrorResponseHeaders(error, context)
          const apiTraceId = headers['x-trace-id']
          const traceId = apiTraceId || requestTraceId
          const warning = apiTraceId
            ? ''
            : getMissingTraceIdWarning(requestTraceId)

          if (!apiTraceId) {
            console.warn(
              `[SupportLogLink] ${operation.operationName || 'operation'}: ${warning}`
            )
          }

          const backendMessage = extractErrorMessage(error)

          writeSupportLog(
            traceId,
            headers['ama-request-id'],
            headers['ama-request-date'] || headers.date,
            warning ? `${backendMessage}\n${warning}` : backendMessage
          )

          observer.error(error)
        },
        complete() {
          observer.complete()
        },
      })

      return () => sub.unsubscribe()
    })
  })
}
