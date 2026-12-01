import { NextResponse } from 'next/server'
import {
  AMA_CLIENT_FACTS_HEADER,
  AMA_CLIENT_FACTS_HEADER_ALIAS,
  AMA_CLIENT_FACTS_HEADER_LEGACY_ALIAS,
  readAmaClientFactsTokenFromHeaders,
} from '@/common/lib/amaClientFactsToken'

const TRACE_HEADER = 'x-trace-id'

const PROXY_RESPONSE_HEADERS = [
  'ama-request-date',
  'ama-request-id',
  TRACE_HEADER,
  AMA_CLIENT_FACTS_HEADER,
] as const

type RequestWithHeaders = {
  headers: Headers
}

export function buildProxyRequestHeaders(
  request: RequestWithHeaders,
  authToken: string,
  additionalHeaders: Record<string, string> = {}
): Record<string, string> {
  const proxyHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    Authorization: authToken,
    ...additionalHeaders,
  }

  const traceId = request.headers.get(TRACE_HEADER)?.trim()
  if (traceId) {
    proxyHeaders['X-Trace-Id'] = traceId
  }

  const amaClientFactsToken = readAmaClientFactsTokenFromHeaders(request.headers)

  if (amaClientFactsToken) {
    proxyHeaders[AMA_CLIENT_FACTS_HEADER] = amaClientFactsToken
  }

  return proxyHeaders
}

export function extractProxyResponseHeaders(response: Pick<Response, 'headers'>): Record<string, string> {
  const headers: Record<string, string> = {}
  const amaClientFactsToken = readAmaClientFactsTokenFromHeaders(response.headers)

  for (const headerName of PROXY_RESPONSE_HEADERS) {
    const headerValue = response.headers.get(headerName)
    if (headerValue) {
      headers[headerName] = headerValue
    }
  }

  if (amaClientFactsToken) {
    headers[AMA_CLIENT_FACTS_HEADER] = amaClientFactsToken
  }

  return headers
}

export function createProxyJsonResponse(
  body: unknown,
  upstreamResponse: Pick<Response, 'headers'>,
  status = 200
) {
  return NextResponse.json(body, {
    status,
    headers: extractProxyResponseHeaders(upstreamResponse),
  })
}