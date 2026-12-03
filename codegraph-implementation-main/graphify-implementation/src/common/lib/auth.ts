import crypto from "crypto"
import { NextAuthOptions } from "next-auth"
import { JWT } from "next-auth/jwt"
import CredentialsProvider from "next-auth/providers/credentials"
import type { TenantServerContext } from "@/common/types/tenant"
import { getAuthMode, isSimpleAuthMode } from "@/common/types/auth"
import { fetchSimpleToken, createSimpleAuthSession } from "@/common/lib/simpleAuth"

/**
 * NextAuth Configuration with Dual Auth Mode Support
 * 
 * Supports two authentication modes (controlled by AUTH_MODE env):
 * 1. 'oidc' (default) - Full OIDC flow with Amadeus, then BFF token exchange for Microsoft JWT
 * 2. 'simple' - Direct token endpoint call for Microsoft JWT (no OIDC)
 * 
 * Both modes produce a microsoftJWT in the session for API calls.
 */


/** Cache for OIDC well-known configuration to avoid repeated fetches */
const wellKnownCache = new Map<string, { tokenEndpoint: string; endSessionEndpoint: string | null; expiresAt: number }>()

/**
 * Fetches and caches endpoints from OIDC well-known configuration
 * @param wellKnownUrl - The well-known URL for the OIDC provider
 * @returns The cached well-known endpoints
 */
async function getWellKnownEndpoints(wellKnownUrl: string) {
  const cached = wellKnownCache.get(wellKnownUrl)
  const now = Date.now()
  
  // Return cached value if still valid (cache for 1 hour)
  if (cached && cached.expiresAt > now) {
    return cached
  }
  
  console.log("🔍 Fetching OIDC well-known configuration...")
  const response = await fetch(wellKnownUrl)
  
  if (!response.ok) {
    throw new Error(`Failed to fetch well-known config: ${response.status}`)
  }
  
  const config = await response.json()
  const tokenEndpoint = config.token_endpoint
  const endSessionEndpoint = config.end_session_endpoint || null
  
  if (!tokenEndpoint) {
    throw new Error('token_endpoint not found in well-known configuration')
  }
  
  // Cache for 1 hour
  const endpoints = {
    tokenEndpoint,
    endSessionEndpoint,
    expiresAt: now + 60 * 60 * 1000
  }
  wellKnownCache.set(wellKnownUrl, endpoints)
  
  console.log("✅ Token endpoint discovered:", tokenEndpoint)
  console.log("✅ End session endpoint discovered:", endSessionEndpoint)
  return endpoints
}

/**
 * Fetches and caches the token endpoint from OIDC well-known configuration
 * @param wellKnownUrl - The well-known URL for the OIDC provider
 * @returns The token endpoint URL
 */
async function getTokenEndpoint(wellKnownUrl: string): Promise<string> {
  const endpoints = await getWellKnownEndpoints(wellKnownUrl)
  return endpoints.tokenEndpoint
}

/**
 * Gets the end_session_endpoint from OIDC well-known configuration
 * @param wellKnownUrl - The well-known URL for the OIDC provider
 * @returns The end session endpoint URL or null if not available
 */
export async function getEndSessionEndpoint(wellKnownUrl: string): Promise<string | null> {
  const endpoints = await getWellKnownEndpoints(wellKnownUrl)
  return endpoints.endSessionEndpoint
}

/**
 * Exchange OIDC tokens for Microsoft JWT via BFF during initial authentication
 * Microsoft JWT is used to bypass Azure APIM for flight-search and other APIs
 */
async function exchangeTokensOnInitialAuth(oidcAccessToken: string, oidcIdToken: string, oidcRefreshToken: string, userInfo: any) {
  try {
    console.log("🔗 Exchanging OIDC tokens for Microsoft JWT on initial auth...")
    
    const tokenEndpoint = `${process.env.API_BASE_URL}${process.env.TOKEN_API_URL}`
    // const tokenEndpoint = `http://localhost:7070/token`
    const organization = process.env.ORGANIZATION;
    const env = process.env.TENANT_ENV;
    
    const response = await fetch(tokenEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'X-Client-Type': 'web-portal',
        'X-Token-Exchange': 'oidc-to-microsoft',
      },
      body: JSON.stringify({
        access_token: oidcAccessToken,
        id_token: oidcIdToken,
        refresh_token: oidcRefreshToken,
        grant_type: 'initial',
        user_id: userInfo.id,
        organization: organization || '',
        environment: env || ''
      })
    })
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => null)
      console.error('❌ BFF token exchange failed:', {
        status: response.status,
        statusText: response.statusText,
        error: errorData
      })
      return null
    }
    
    // Extract JWT from cookies instead of response body
    const cookies = response.headers.get('set-cookie')
    console.log("🍪 Response cookies:", cookies)
    
    let microsoftJWT = null
    if (cookies) {
      // Parse cookies to find AuthToken
      const cookieMatches = cookies.match(/AuthToken=([^;]+)/)
      if (cookieMatches && cookieMatches[1]) {
        microsoftJWT = cookieMatches[1]
        console.log("✅ Found Microsoft JWT in AuthToken cookie:", microsoftJWT.substring(0, 50) + "...")
      }
    }
    
    const responseBody = await response.json().catch(() => ({}))
    
    console.log("✅ BFF token exchange successful:", {
      hasCookies: !!cookies,
      hasMicrosoftJWT: !!microsoftJWT,
      responseBody: responseBody
    })
    
    return {
      microsoftJWT: microsoftJWT,
      expiresIn: responseBody.expires_in, // Default from cookie maxAge
      issuedAt: Math.floor(Date.now() / 1000),
      tokenType: 'Bearer',
      scope: 'api',
      officeId: responseBody.officeId,
      username: responseBody.username,
      roles: responseBody.roles
    }
  } catch (error) {
    console.error("❌ Initial auth BFF token exchange error:", error)
    return null
  }
}

/**
 * Exchange refreshed OIDC tokens for new Microsoft JWT via BFF during token refresh
 * Ensures Microsoft JWT stays current for Azure APIM bypass
 */
async function exchangeTokensOnRefresh(oidcAccessToken: string, oidcIdToken: string, oidcRefreshToken: string, userId: string) {
  try {
    console.log("🔄 Exchanging refreshed OIDC tokens for new Microsoft JWT...")
    
    const tokenEndpoint = `${process.env.API_BASE_URL}${process.env.TOKEN_API_URL}`
    // const tokenEndpoint = `http://localhost:7070/token`
    const organization = process.env.ORGANIZATION || "";
    const env = process.env.TENANT_ENV || "";
    
    const response = await fetch(tokenEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'X-Client-Type': 'web-portal',
        'X-Token-Exchange': 'oidc-to-microsoft',
      },
      body: JSON.stringify({
        access_token: oidcAccessToken,
        id_token: oidcIdToken,
        refresh_token: oidcRefreshToken,
        user_id: userId,
        organization: organization,
        environment: env
      })
    })
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => null)
      console.error('❌ BFF token refresh exchange failed:', {
        status: response.status,
        statusText: response.statusText,
        error: errorData
      })
      return null
    }
    
    // Extract JWT from cookies instead of response body
    const cookies = response.headers.get('set-cookie')
    console.log("🍪 Refresh response cookies:", cookies)
    
    let microsoftJWT = null
    if (cookies) {
      // Parse cookies to find AuthToken
      const cookieMatches = cookies.match(/AuthToken=([^;]+)/)
      if (cookieMatches && cookieMatches[1]) {
        microsoftJWT = cookieMatches[1]
        console.log("✅ Found refreshed Microsoft JWT in AuthToken cookie:", microsoftJWT.substring(0, 50) + "...")
      }
    }
    
    const responseBody = await response.json().catch(() => ({}))
    
    console.log("✅ BFF token refresh exchange successful:", {
      hasCookies: !!cookies,
      hasMicrosoftJWT: !!microsoftJWT,
      responseBody: responseBody
    })
    
    return {
      microsoftJWT: microsoftJWT,
      expiresIn: responseBody.expires_in, // Default from cookie maxAge
      issuedAt: Math.floor(Date.now() / 1000),
      tokenType: 'Bearer',
      scope: 'api',
      officeId: responseBody.officeId,
      username: responseBody.username,
      roles: responseBody.roles
    }
  } catch (error) {
    console.error("❌ Token refresh BFF exchange error:", error)
    return null
  }
}

/** RFC 8693 identifiers — token-type namespace (not grant-type) for the exchanged artifact */
const TOKEN_TYPE_ID_TOKEN = 'urn:ietf:params:oauth:token-type:id_token'
const GRANT_TYPE_TOKEN_EXCHANGE = 'urn:ietf:params:oauth:grant-type:token-exchange'

/** Decodes a JWT payload without verifying it — safe here since it comes directly from CLP's token_endpoint over an authenticated TLS connection, not from an untrusted client */
function decodeJwtPayload(jwtString: string): Record<string, any> {
  const parts = jwtString.split('.')
  if (parts.length < 2) throw new Error('Invalid JWT format')
  return JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'))
}

/** CLP's `roles` claim may arrive as an array or a delimited string */
function normalizeRoles(rawRoles: unknown): string[] {
  if (Array.isArray(rawRoles)) return rawRoles.map(String)
  if (typeof rawRoles === 'string') {
    const value = rawRoles.trim()
    if (value.startsWith('[')) {
      try {
        const parsed = JSON.parse(value)
        if (Array.isArray(parsed)) return parsed.map(String)
      } catch {
        // Fall back to the delimited format used by the token endpoint.
      }
    }
    return value.split(/[,\s]+/).filter(Boolean)
  }
  return []
}

/**
 * Exchanges the current id_token for a new one scoped to the requested NSCUI sub-application(s) (RFC 8693 Token Exchange).
 * Returns the sub-permission roles granted for those scopes, or null on failure.
 */
async function exchangeSubPermissions(token: JWT, scopes: string): Promise<{ roles: string[]; expiresAt: number } | null> {
  try {
    if (!token.idToken) {
      if (token.authMode === 'simple') {
        const selectedPermissions = normalizeRoles(token.selectedPermissions)
        const requestedScopes = scopes.split(/\s+/)
        const roles = selectedPermissions.filter((role) =>
          requestedScopes.some((scope) => role.toUpperCase().endsWith(`@${scope.toUpperCase()}`)),
        )
        return { roles, expiresAt: Date.now() + 5 * 60 * 1000 }
      }

      
      return null
    }

    const clientId = token.tenantClientId as string
    const clientSecret = token.tenantClientSecret as string
    const wellKnownUrl = token.wellKnownUrl as string
    if (!clientId || !clientSecret || !wellKnownUrl) {
     
      return null
    }
    const tokenEndpoint = await getTokenEndpoint(wellKnownUrl)

    // CLP expects each scope suffixed with ".claims" (e.g. "NSCUI_PRME.claims")
    const clpScopes = scopes.split(/\s+/).map((s) => s.endsWith('.claims') ? s : `${s}.claims`).join(' ')
   

    const response = await fetch(tokenEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: (new URLSearchParams({
        grant_type: GRANT_TYPE_TOKEN_EXCHANGE,
        subject_token: token.idToken as string,
        subject_token_type: TOKEN_TYPE_ID_TOKEN,
        requested_token_type: TOKEN_TYPE_ID_TOKEN,
        audience: clientId,
        scope: clpScopes,
        client_id: clientId,
        client_secret: clientSecret,
      })).toString(),
    })

    const body = await response.json().catch(() => null)
    if (!response.ok || !body) {
     
      return null
    }

    // RFC 8693 quirk: the response field is always named `access_token`, even though we requested an id_token
    const newIdToken = body.access_token as string | undefined
    if (!newIdToken) {
     
      return null
    }

    const payload = decodeJwtPayload(newIdToken)
    const roles = normalizeRoles(payload.roles)
    const expiresAt = Date.now() + (body.expires_in ? body.expires_in * 1000 : 5 * 60 * 1000)

    console.log("✅ Sub-permission exchange successful:", { scopes, roleCount: roles.length })
    return { roles, expiresAt }
  } catch (error) {
   
    return null
  }
}

/** Dedupes concurrent sub-permission exchanges; keyed by id_token so entries never leak across user sessions */
const subPermissionExchangeCache = new Map<string, Promise<{ roles: string[]; expiresAt: number } | null>>()

/**
 * Handles an on-demand sub-permission request from `useSession().update({ requestScope })`.
 * Only exchanges scopes missing or expired on the token; merges results into `token.subPermissions`.
 */
async function handleSubPermissionUpdate(token: JWT, requestedScope: string): Promise<JWT> {
  const requested = Array.from(new Set(requestedScope.split(/\s+/).filter(Boolean)))
  if (requested.length === 0) return token

  const existing = (token.subPermissions as Record<string, { roles: string[]; expiresAt: number }>) || {}
  const now = Date.now()
  const missing = requested.filter((scope) => !existing[scope] || existing[scope].expiresAt <= now)

  if (missing.length === 0) {
    
    return token
  }

  const scopeKey = missing.slice().sort().join(' ')
  const cacheKey = `${token.idToken}::${scopeKey}`

  let exchangePromise = subPermissionExchangeCache.get(cacheKey)
  if (!exchangePromise) {
    exchangePromise = exchangeSubPermissions(token, scopeKey)
    subPermissionExchangeCache.set(cacheKey, exchangePromise)
    exchangePromise.finally(() => subPermissionExchangeCache.delete(cacheKey))
  }

  const result = await exchangePromise
  if (!result) return token // leave token unchanged on failure — client stays "not ready" and can retry

  const updatedSubPermissions = { ...existing }
  for (const scope of missing) updatedSubPermissions[scope] = result

  return { ...token, subPermissions: updatedSubPermissions }
}

/**
 * Auto-refreshes any expired sub-permissions already on the token.
 * Called during normal JWT callback flow — no new scopes are added.
 */
async function refreshExpiredSubPermissions(token: JWT): Promise<JWT> {
  const existing = (token.subPermissions as Record<string, { roles: string[]; expiresAt: number }>) || {}
  const scopes = Object.keys(existing)
  if (scopes.length === 0) return token

  const now = Date.now()
  const expired = scopes.filter((s) => existing[s].expiresAt <= now)
  if (expired.length === 0) return token

  
  const scopeKey = expired.slice().sort().join(' ')
  const result = await exchangeSubPermissions(token, scopeKey)
  if (!result) return token

  const updated = { ...existing }
  for (const scope of expired) updated[scope] = result
  return { ...token, subPermissions: updated }
}

/**
 * Refresh token for simple auth mode
 * Simply fetches a new token from the endpoint (no OIDC refresh flow)
 */
async function refreshSimpleAccessToken(token: JWT): Promise<JWT> {
  try {
   
    
    const tokenResponse = await fetchSimpleToken({
      name: token.username as string,
      email: token.email as string,
      office: token.officeId as string,
      role: (token.roles as string) || '',
    })
    const session = createSimpleAuthSession(tokenResponse)
    
   
    
    return {
      ...token,
      microsoftJWT: session.microsoftJWT,
      microsoftJWTExpires: session.expiresAt,
      accessTokenExpires: session.expiresAt, // Same as Microsoft JWT expiry
      officeId: session.officeId,
      username: session.username,
      roles: token.roles || session.roles,
      selectedPermissions: token.selectedPermissions,
      authMode: 'simple',
    }
  } catch (error) {
    console.error("❌ Simple Auth: Token refresh error:", error)
    
    return {
      ...token,
      error: "RefreshAccessTokenError",
    }
  }
}

/**
 * In-flight refresh promise cache.
 * Keyed by refresh_token to deduplicate concurrent refresh attempts for the same session.
 * Prevents "refresh_token already used" errors from Amadeus CLP.
 */
const refreshPromiseCache = new Map<string, Promise<JWT>>()

// Enhanced token refresh function with BFF token exchange
// Supports both OIDC and simple auth modes
// Uses promise deduplication to prevent concurrent refresh_token usage
async function refreshAccessToken(token: JWT): Promise<JWT> {
  // Check if this is a simple auth session
  if (token.authMode === 'simple') {
    return refreshSimpleAccessToken(token)
  }

  const refreshToken = token.refreshToken as string
  if (!refreshToken) {
    return { ...token, error: "RefreshAccessTokenError" }
  }

  // If a refresh is already in-flight for this refresh_token, return the same promise
  const existingPromise = refreshPromiseCache.get(refreshToken)
  if (existingPromise) {
   
    return existingPromise
  }

  // Start the refresh and cache the promise
  const refreshPromise = performOIDCRefresh(token, refreshToken)
  refreshPromiseCache.set(refreshToken, refreshPromise)

  try {
    const result = await refreshPromise
    return result
  } finally {
    // Clear the cached promise once resolved/rejected
    refreshPromiseCache.delete(refreshToken)
  }
}

/**
 * Performs the actual OIDC token refresh and BFF exchange.
 * Separated from refreshAccessToken to support promise deduplication.
 */
async function performOIDCRefresh(token: JWT, refreshToken: string): Promise<JWT> {
  // OIDC refresh flow
  try {
    const clientId = token.tenantClientId as string
    const clientSecret = token.tenantClientSecret as string
    const wellKnownUrl = token.wellKnownUrl as string
    if (!clientId || !clientSecret || !wellKnownUrl) {
      throw new Error('Missing tenant OIDC credentials on token — cannot refresh access token')
    }
    
    
    
    // Get token endpoint from well-known configuration (cached)
    const tokenEndpoint = await getTokenEndpoint(wellKnownUrl)

    const response = await fetch(tokenEndpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: (new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        grant_type: "refresh_token",
        refresh_token: refreshToken,
      })).toString(),
    })

    const refreshedTokens = await response.json()
    if (!response.ok) {
      
      throw refreshedTokens
    }

   
    
    // 🔗 EXCHANGE REFRESHED OIDC TOKENS FOR NEW MICROSOFT JWT VIA BFF
    const bffTokenExchange = await exchangeTokensOnRefresh(
      refreshedTokens.access_token,
      refreshedTokens.id_token,
      refreshedTokens.refresh_token,
      token.user?.id as string
    )

    // Extract fresh roles from the refreshed id_token (CLP is the authoritative source)
    const freshRoles = refreshedTokens.id_token
      ? normalizeRoles(decodeJwtPayload(refreshedTokens.id_token).roles)
      : token.roles
    
    return {
      ...token,
      // Keep OIDC tokens for internal NextAuth management
      accessToken: refreshedTokens.access_token,
      accessTokenExpires: Date.now() + refreshedTokens.expires_in * 1000,
      refreshToken: refreshedTokens.refresh_token ?? token.refreshToken,
      idToken: refreshedTokens.id_token ?? token.idToken,
      
      // Add Microsoft JWT from BFF for API calls
      microsoftJWT: bffTokenExchange?.microsoftJWT ?? token.microsoftJWT,
      microsoftJWTExpires: bffTokenExchange?.issuedAt ? 
        (bffTokenExchange.issuedAt * 1000) + (bffTokenExchange.expiresIn * 1000) : 
        token.microsoftJWTExpires,
      bffTokenData: bffTokenExchange ? {
        ...bffTokenExchange,
        microsoftJWT: bffTokenExchange.microsoftJWT ?? undefined
      } : undefined,
      roles: freshRoles,
    }
  } catch (error) {
    console.error("❌ Error refreshing access token:", error)
    
    return {
      ...token,
      error: "RefreshAccessTokenError",
    }
  }
}

/**
 * Simple Auth Credentials Provider
 * Used when AUTH_MODE=simple - fetches Microsoft JWT directly without OIDC
 * Accepts name and role from the sign-in form
 */
const simpleAuthProvider = CredentialsProvider({
  id: "simple-auth",
  name: "Simple Auth",
  credentials: {
    name: { label: "Name", type: "text" },
    email: { label: "Email", type: "text" },
    office: { label: "Office", type: "text" },
    role: { label: "Role", type: "text" },
    permissions: { label: "Permissions", type: "text" },
  },
  async authorize(credentials) {
    try {
      const userName = credentials?.name || ''
      const userEmail = credentials?.email || ''
      const userOffice = credentials?.office || ''
      const selectedPermissions = normalizeRoles(credentials?.permissions)
      const userRole = credentials?.role || selectedPermissions.join(',')
      const mainPermissions = selectedPermissions.filter((permission) =>
        permission.endsWith('@NSCUI') || !permission.includes('@'),
      )

      
      
      const tokenResponse = await fetchSimpleToken({
        name: userName,
        email: userEmail,
        office: userOffice,
        role: userRole,
        permissions: selectedPermissions,
      })
      const session = createSimpleAuthSession(tokenResponse)
      
      
      // Return user object that will be passed to jwt callback
      return {
        id: session.username || 'simple-user',
        name: session.username,
        email: session.email,
        microsoftJWT: session.microsoftJWT,
        expiresAt: session.expiresAt,
        officeId: session.officeId,
        username: session.username,
        roles: mainPermissions.length > 0 ? mainPermissions : session.roles,
        selectedPermissions,
        authMode: 'simple' as const,
      }
    } catch (error) {
      console.error("❌ Simple Auth: Authorization failed:", error)
      return null
    }
  }
})

export const authOptions: NextAuthOptions = {
  // AUTH_MODE=oidc always builds tenant-specific options via createAuthOptions(); this object only ever serves AUTH_MODE=simple
  providers: [simpleAuthProvider],
  callbacks: {
    async jwt({ token, user, account, trigger, session }) {

      // A fresh sign-in starts from a new token, so this is minted once per login
      if (!token.auditSessionId) token.auditSessionId = `session_${crypto.randomUUID()}`

      // On-demand NSCUI sub-permission exchange, triggered via useSession().update({ requestScope })
      if (trigger === 'update' && (session as any)?.requestScope) {
        const REFRESH_BUFFER_MS = 3 * 60 * 1000
        const baseToken = Date.now() < ((token.accessTokenExpires as number) - REFRESH_BUFFER_MS)
          ? token
          : await refreshAccessToken(token)
        return handleSubPermissionUpdate(baseToken, (session as any).requestScope as string)
      }

      // Initial sign in
      if (user) {
        // Check if this is simple auth (user object has authMode)
        const simpleUser = user as any
        if (simpleUser.authMode === 'simple') {
         
          
          return {
            ...token,
            user,
            authMode: 'simple',
            microsoftJWT: simpleUser.microsoftJWT,
            microsoftJWTExpires: simpleUser.expiresAt,
            accessTokenExpires: simpleUser.expiresAt,
            officeId: simpleUser.officeId,
            username: simpleUser.username,
            roles: simpleUser.roles,
            selectedPermissions: simpleUser.selectedPermissions,
            subPermissions: {},
            email:simpleUser.email
          }
        }
        // authOptions only ever provisions simpleAuthProvider, so simpleUser.authMode === 'simple' above always returns first
      }

      // Return previous token if the access token has not expired yet
      // Refresh 2 minutes before expiry to avoid mid-request token expiration
      const REFRESH_BUFFER_MS = 3 * 60 * 1000
      if (Date.now() < ((token.accessTokenExpires as number) - REFRESH_BUFFER_MS)) {
        
        return refreshExpiredSubPermissions(token)
      }

      // Access token is expiring soon or already expired, try to refresh
      
      const refreshedToken = await refreshAccessToken(token)
      return refreshExpiredSubPermissions(refreshedToken)
    },
    
    async session({ session, token }) {
      console.log("🏛️ Session Callback:", {
        hasToken: !!token,
        hasError: !!token.error,
        hasMicrosoftJWT: !!token.microsoftJWT,
        authMode: token.authMode,
        tokenExpires: token.accessTokenExpires ? new Date(token.accessTokenExpires as number).toISOString() : 'N/A',
        microsoftJWTExpires: token.microsoftJWTExpires ? new Date(token.microsoftJWTExpires as number).toISOString() : 'N/A'
      })

      if (token.error) {
       
        // Force re-authentication by returning null or clearing session
        session.error = token.error as string
      }

      // Send properties to the client
      // session.accessToken = token.accessToken as string  // OIDC access token (for NextAuth internal use)
      // session.idToken = token.idToken as string  // Include ID token for office ID extraction
      // session.microsoftJWT = token.microsoftJWT as string  // Microsoft JWT for BFF API calls
      const user = {
        name: token.user?.name,
        id: token.user?.id,
        username: token.user?.username,
        email:token.user?.email,
        permissions: normalizeRoles(token.user?.roles),
        subPermission: token.subPermissions || {}
      }
      session.user = user as any
      // session.bffTokenData = token.bffTokenData as any  // BFF token metadata
      
      if (!token.authMode) {
        throw new Error("token.authMode is missing — session routed to wrong auth handler")
      }
      session.authMode = token.authMode as string
      session.auditSessionId = token.auditSessionId

      
      // Expose expiry metadata so client gate can avoid unnecessary refresh calls
      session.accessTokenExpires = token.accessTokenExpires as number
      session.microsoftJWTExpires = token.microsoftJWTExpires as number
      
      // Add user context from BFF
      
      // Add user context from BFF
      session.officeId = token.officeId as string
      session.username = token.username as string  

      return session
    },
  },
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  pages: {
    signIn: "/auth/signin", // Custom sign-in page
    error: "/auth/error", // Error code passed in query string as ?error=
  },
  debug: process.env.NODE_ENV === "development",
}

/**
 * Creates dynamic NextAuth options based on tenant configuration
 * Uses tenant-specific OIDC credentials while keeping shared well-known URL
 * 
 * @param tenantContext - Tenant server context with OIDC credentials
 * @returns NextAuthOptions configured for the specific tenant
 */
export function createAuthOptions(tenantContext: TenantServerContext): NextAuthOptions {
  const { tenantId, oidc } = tenantContext
  
  

  return {
    providers: [
      {
        id: "amadeus-oidc",
        name: "Amadeus OIDC",
        type: "oauth",
        // Well-Known URL is shared across all tenants
        wellKnown: oidc.wellKnown,
        // Tenant-specific credentials
        clientId: oidc.clientId,
        clientSecret: oidc.clientSecret,
        authorization: {
          params: {
            // Tenant-specific scope and service
            scope: (oidc.scope =="null" || oidc.scope == "") ? "": oidc.scope,
            // scope: "",
            response_type: "code",
            service: oidc.service,
            nonce: crypto.randomBytes(16).toString("hex")
          }
        },
        idToken: true,
        checks: ["pkce", "state", "nonce"],
        profile(profile) {
         
          
          return {
            id: profile.sub,
            name: profile.name ?? profile.preferred_username ?? profile.email,
            email: profile.email,
            image: profile.picture,
            roles: normalizeRoles(profile.roles),
          }
        },
      }
    ],
    callbacks: {
      async jwt({ token, user, account, trigger, session }) {
        
        // A fresh sign-in starts from a new token, so this is minted once per login
        if (!token.auditSessionId) token.auditSessionId = `session_${crypto.randomUUID()}`

        // On-demand NSCUI sub-permission exchange, triggered via useSession().update({ requestScope })
        if (trigger === 'update' && (session as any)?.requestScope) {
          const REFRESH_BUFFER_MS = 3 * 60 * 1000
          const baseToken = Date.now() < ((token.accessTokenExpires as number) - REFRESH_BUFFER_MS)
            ? token
            : await refreshAccessToken(token)
          return handleSubPermissionUpdate(baseToken, (session as any).requestScope as string)
        }

        // Initial sign in
        if (account && user) {
          
          
          // 🔗 EXCHANGE OIDC TOKENS FOR MICROSOFT JWT VIA BFF
          const bffTokenExchange = await exchangeTokensOnInitialAuth(
            account.access_token!,
            account.id_token!,
            account.refresh_token!,
            user
          )
          
          return {
            ...token,
            // Keep OIDC tokens for NextAuth management
            accessToken: account.access_token,
            refreshToken: account.refresh_token,
            idToken: account.id_token,
            accessTokenExpires: account.expires_at ? account.expires_at * 1000 : Date.now() + 3600 * 1000,
            user,
            
            // Store tenant info for token refresh
            tenantId: tenantId,
            tenantClientId: oidc.clientId,
            tenantClientSecret: oidc.clientSecret,
            wellKnownUrl: oidc.wellKnown,
            
            // Add Microsoft JWT from BFF for API calls
            microsoftJWT: bffTokenExchange?.microsoftJWT ?? undefined,
            microsoftJWTExpires: bffTokenExchange?.issuedAt ? 
              (bffTokenExchange.issuedAt * 1000) + (bffTokenExchange.expiresIn * 1000) : 
              Date.now() + 3600 * 1000,
            bffTokenData: bffTokenExchange ? {
              ...bffTokenExchange,
              microsoftJWT: bffTokenExchange.microsoftJWT ?? undefined
            } : undefined,
            
            // Add user context from BFF response
            officeId: bffTokenExchange?.officeId,
            username: bffTokenExchange?.username,
            // Roles sourced from CLP id_token (via profile callback), not BFF
            roles: user.roles ?? [],
            authMode: 'oidc' as const,
          }
        }

        const REFRESH_BUFFER_MS = 3 * 60 * 1000

        // Return previous token if the access token has not expired yet
        if (Date.now() < ((token.accessTokenExpires as number) - REFRESH_BUFFER_MS)) {
         
          return refreshExpiredSubPermissions(token)
        }

        // Access token has expired, try to update it
        
        const refreshedToken = await refreshAccessToken(token)
        return refreshExpiredSubPermissions(refreshedToken)
      },
      
      async session({ session, token }) {
        

        if (token.error) {
         
          session.error = token.error as string
        }

        // Send properties to the client
        // session.accessToken = token.accessToken as string
        // session.idToken = token.idToken as string
        // session.microsoftJWT = token.microsoftJWT as string
        const user = {
          name: token.user?.name,
          id: token.user?.id,
          username: token.user?.username,
          permissions: normalizeRoles(token.user?.roles),
          subPermission: token.subPermissions,
          email:token.user?.email
        }
      
      session.user = user as any
      if (!token.authMode) {
        throw new Error("token.authMode is missing — session routed to wrong auth handler")
      }
      session.authMode = token.authMode as string
  
      // Expose expiry metadata so client gate can avoid unnecessary refresh calls
      session.accessTokenExpires = token.accessTokenExpires as number
      session.microsoftJWTExpires = token.microsoftJWTExpires as number
      
      // Add user context from BFF        // session.bffTokenData = token.bffTokenData as any
        
        // Add tenant context to session
        // session.tenantId = token.tenantId as string
        session.auditSessionId = token.auditSessionId
        
        // Add user context from BFF
        session.officeId = token.officeId as string
        session.username = token.username as string  

        // Lazily-fetched NSCUI sub-permissions, keyed by requested scope (Strategy B)
        // session.subPermissions = token.subPermissions as any
        
        return session
      },
    },
    session: {
      strategy: "jwt",
      maxAge: (process.env.SESSION_MAX_AGE_IN_DAYS ? Number.parseInt(process.env.SESSION_MAX_AGE_IN_DAYS) : 30) * 24 * 60 * 60, // 30 days
    },
    pages: {
      signIn: "/auth/signin",
      error: "/auth/error",
    },
    debug: process.env.NODE_ENV === "development",
  }
}
