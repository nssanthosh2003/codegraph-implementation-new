/**
 * Simple Authentication Service
 * 
 * Provides direct token fetching without OIDC.
 * Calls the token endpoint with empty/minimal body to get Microsoft JWT.
 * Used when AUTH_MODE=simple is set.
 */

import type { SimpleTokenResponse, SimpleAuthSession } from '@/common/types/auth'

/** Cookie name for simple auth session */
export const SIMPLE_AUTH_COOKIE = 'simple-auth-session'

/** Default token expiration in seconds (1 hour) */
const DEFAULT_TOKEN_EXPIRY = 1700

/**
 * Parameters for simple auth token request
 */
interface SimpleTokenParams {
  name?: string
  email?: string
  office?: string
  role?: string | string[]
  permissions?: string[]
  organization?: string
  environment?: string
}

/**
 * Fetches a Microsoft JWT token directly from the token endpoint
 * No OIDC tokens required - sends user name and role in request body
 * 
 * @param params - Optional name and role for the anonymous user
 * @returns SimpleTokenResponse with the Microsoft JWT
 * @throws Error if token fetch fails
 */
export async function fetchSimpleToken(params?: SimpleTokenParams): Promise<SimpleTokenResponse> {
  console.log("🔑 Simple Auth: Fetching Microsoft JWT directly...")
  
  const tokenEndpoint = `${process.env.API_BASE_URL}${process.env.TOKEN_API_URL}`
    // const tokenEndpoint = `http://localhost:7070/token`

  const organization = process.env.ORGANIZATION || "";
  const env = process.env.TENANT_ENV || "";
  
  if (!tokenEndpoint) {
    throw new Error('Simple Auth: TOKEN_API_URL or API_BASE_URL not configured')
  }

  const response = await fetch(tokenEndpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'X-Client-Type': 'web-portal',
      'X-Auth-Mode': 'simple',
    },
    body: JSON.stringify({
      name: params?.name || '',
      email: params?.email || '',
      office: params?.office || '',
      role: params?.role || '',
      permissions: params?.permissions || [],
      organization: organization,
      environment: env
    })
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => null)
    console.error('❌ Simple Auth: Token fetch failed:', {
      status: response.status,
      statusText: response.statusText,
      error: errorData
    })
    throw new Error(`Simple Auth: Token fetch failed with status ${response.status}`)
  }

  // Try to extract JWT from cookies first (same pattern as OIDC flow)
  const cookies = response.headers.get('set-cookie')
  let microsoftJWT: string | null = null
  
  if (cookies) {
    const cookieMatches = cookies.match(/AuthToken=([^;]+)/)
    if (cookieMatches && cookieMatches[1]) {
      microsoftJWT = cookieMatches[1]
      console.log("✅ Simple Auth: Found Microsoft JWT in AuthToken cookie")
    }
  }

  // Also try response body
  const responseBody = await response.json().catch(() => ({}))
  
  // Use JWT from cookie or response body
//   if (!microsoftJWT && responseBody.token) {
//     microsoftJWT = responseBody.token
//   }
//   if (!microsoftJWT && responseBody.access_token) {
//     microsoftJWT = responseBody.access_token
//   }

  if (!microsoftJWT) {
    throw new Error('Simple Auth: No token found in response')
  }

  const now = Math.floor(Date.now() / 1000)
  
  console.log("✅ Simple Auth: Token fetched successfully", {
    tokenLength: microsoftJWT.length,
    hasOfficeId: !!responseBody.officeId,
    hasUsername: !!responseBody.username,
    expiry: responseBody.expires_in
  })

  return {
    microsoftJWT,
    expiresIn: responseBody.expires_in || DEFAULT_TOKEN_EXPIRY,
    issuedAt: now,
    tokenType: responseBody.token_type || 'Bearer',
    officeId: responseBody.officeId || "No Office ID",
    username: responseBody.username || "Anonymus",
    email: responseBody.email || "no@email.com",
    roles: responseBody.roles || "Basic User"
  }
}

/**
 * Creates a session object from the token response
 * @param tokenResponse - The token response from fetchSimpleToken
 * @returns SimpleAuthSession object ready for cookie storage
 */
export function createSimpleAuthSession(tokenResponse: SimpleTokenResponse): SimpleAuthSession {
  return {
    microsoftJWT: tokenResponse.microsoftJWT,
    expiresAt: (tokenResponse.issuedAt + tokenResponse.expiresIn) * 1000, // Convert to milliseconds
    officeId: tokenResponse.officeId,
    username: tokenResponse.username,
    roles: tokenResponse.roles,
    authMode: 'simple',
    createdAt: Date.now(),
    email:tokenResponse.email
  }
}

/**
 * Checks if a simple auth session is expired
 * @param session - The session to check
 * @param bufferSeconds - Buffer time before actual expiry (default 60s)
 * @returns true if session is expired or about to expire
 */
export function isSimpleSessionExpired(session: SimpleAuthSession, bufferSeconds = 60): boolean {
  const now = Date.now()
  const expiryWithBuffer = session.expiresAt - (bufferSeconds * 1000)
  return now >= expiryWithBuffer
}

/**
 * Refreshes a simple auth session by fetching a new token
 * In simple mode, "refresh" just means fetching a new token
 * 
 * @param params - Optional name and role to include in refresh request
 * @returns New SimpleAuthSession with fresh token
 */
export async function refreshSimpleSession(params?: SimpleTokenParams): Promise<SimpleAuthSession> {
  console.log("🔄 Simple Auth: Refreshing session with new token...")
  const tokenResponse = await fetchSimpleToken(params)
  return createSimpleAuthSession(tokenResponse)
}

/**
 * Parses the simple auth session from cookie value
 * @param cookieValue - The raw cookie value string
 * @returns Parsed SimpleAuthSession or null if invalid
 */
export function parseSimpleAuthCookie(cookieValue: string): SimpleAuthSession | null {
  try {
    const session = JSON.parse(cookieValue) as SimpleAuthSession
    
    // Validate required fields
    if (!session.microsoftJWT || !session.expiresAt || session.authMode !== 'simple') {
      return null
    }
    
    return session
  } catch {
    return null
  }
}
