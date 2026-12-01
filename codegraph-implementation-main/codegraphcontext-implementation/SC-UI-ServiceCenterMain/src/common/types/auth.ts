/**
 * Authentication Mode Types
 * 
 * Supports two authentication modes:
 * 1. 'oidc' - Full OIDC flow with Amadeus, then BFF token exchange for Microsoft JWT
 * 2. 'simple' - Direct token endpoint call for Microsoft JWT (no OIDC)
 */

/** Available authentication modes */
export type AuthMode = 'oidc' | 'simple'

/** Default authentication mode */
export const DEFAULT_AUTH_MODE: AuthMode = 'oidc'

/**
 * Simple token response from direct token endpoint
 */
export interface SimpleTokenResponse {
  /** Microsoft JWT for API calls */
  microsoftJWT: string
  /** Token expiration time in seconds */
  expiresIn: number
  /** Timestamp when token was issued (Unix epoch seconds) */
  issuedAt: number
  /** Token type (usually 'Bearer') */
  tokenType: string
  /** Office ID from token response */
  officeId?: string
  /** Username from token response */
  username?: string
  /** User roles from token response */
  roles?: string | string[]
}

/**
 * Simple auth session data stored in cookie
 */
export interface SimpleAuthSession {
  /** Microsoft JWT for API calls */
  microsoftJWT: string
  /** Token expiration timestamp (Unix epoch milliseconds) */
  expiresAt: number
  /** Office ID */
  officeId?: string
  /** Username */
  username?: string
  /** Email */
  email?: string
  /** User roles */
  roles?: string | string[]
  /** Authentication mode */
  authMode: 'simple'
  /** Session creation timestamp */
  createdAt: number
}

/**
 * Gets the current auth mode from environment variable
 * @returns The configured auth mode or default
 */
export function getAuthMode(): AuthMode {
  const mode = process.env.AUTH_MODE?.toLowerCase()
  if (mode === 'simple') {
    return 'simple'
  }
  return DEFAULT_AUTH_MODE
}

/**
 * Checks if the current auth mode is simple (non-OIDC)
 */
export function isSimpleAuthMode(): boolean {
  return getAuthMode() === 'simple'
}
