import { ServiceEndpoint } from '@/shared/servicesUtils/config/endpoints'

export const AMA_CLIENT_FACTS_HEADER = 'ama-client-facts'
export const AMA_CLIENT_FACTS_HEADER_ALIAS = 'AMA-Client-Facts-Token'
export const AMA_CLIENT_FACTS_HEADER_LEGACY_ALIAS = 'ama-client-fact'

const AMA_CLIENT_FACTS_STORAGE_KEY = 'manage-order-ama-client-facts-token'

let inMemoryAmaClientFactsToken: string | null = null

const MANAGE_ORDER_AMA_ENDPOINTS = new Set<ServiceEndpoint>([
  ServiceEndpoint.POST_SEAT_MAP,
  ServiceEndpoint.POST_ORDER_SEAT,
  ServiceEndpoint.POST_ORDER_SERVICES,
  ServiceEndpoint.POST_ORDER_ADD_SERVICE,
  ServiceEndpoint.REFUND_ELIGIBILITIES,
])

function normalizeAmaClientFactsToken(token?: string | null): string | null {
  if (typeof token !== 'string') {
    return null
  }

  const trimmedToken = token.trim()
  return trimmedToken ? trimmedToken : null
}

export function readAmaClientFactsTokenFromHeaders(headers?: Headers | null): string | null {
  return normalizeAmaClientFactsToken(
    headers?.get(AMA_CLIENT_FACTS_HEADER) ??
      headers?.get(AMA_CLIENT_FACTS_HEADER_ALIAS) ??
      headers?.get(AMA_CLIENT_FACTS_HEADER_LEGACY_ALIAS)
  )
}

export function isManageOrderAmaEndpoint(endpoint?: ServiceEndpoint): boolean {
  return endpoint ? MANAGE_ORDER_AMA_ENDPOINTS.has(endpoint) : false
}

export function getAmaClientFactsToken(): string | null {
  if (inMemoryAmaClientFactsToken) {
    return inMemoryAmaClientFactsToken
  }

  if (typeof window === 'undefined') {
    return null
  }

  const storedToken = normalizeAmaClientFactsToken(
    window.sessionStorage.getItem(AMA_CLIENT_FACTS_STORAGE_KEY)
  )

  if (storedToken) {
    inMemoryAmaClientFactsToken = storedToken
  }

  return storedToken
}

export function setAmaClientFactsToken(token?: string | null): string | null {
  const normalizedToken = normalizeAmaClientFactsToken(token)

  if (!normalizedToken) {
    return inMemoryAmaClientFactsToken
  }

  inMemoryAmaClientFactsToken = normalizedToken

  if (typeof window !== 'undefined') {
    window.sessionStorage.setItem(AMA_CLIENT_FACTS_STORAGE_KEY, normalizedToken)
  }

  return normalizedToken
}

export function clearAmaClientFactsToken(): void {
  inMemoryAmaClientFactsToken = null

  if (typeof window !== 'undefined') {
    window.sessionStorage.removeItem(AMA_CLIENT_FACTS_STORAGE_KEY)
  }
}

export function updateAmaClientFactsTokenFromHeaders(headers?: Headers | null): string | null {
  const nextToken = readAmaClientFactsTokenFromHeaders(headers)

  if (!nextToken) {
    return getAmaClientFactsToken()
  }

  return setAmaClientFactsToken(nextToken)
}

export function mergeAmaClientFactsHeader(headers?: HeadersInit): Headers {
  const mergedHeaders = new Headers(headers)
  const currentToken = getAmaClientFactsToken()

  if (currentToken) {
    mergedHeaders.set(AMA_CLIENT_FACTS_HEADER, currentToken)
  }

  return mergedHeaders
}

export async function fetchWithAmaClientFacts(
  input: RequestInfo | URL,
  init: RequestInit = {}
): Promise<Response> {
  const response = await fetch(input, {
    ...init,
    headers: mergeAmaClientFactsHeader(init.headers),
  })

  updateAmaClientFactsTokenFromHeaders(response.headers)
  return response
}