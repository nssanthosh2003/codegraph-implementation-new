import "next-auth"
import { JWT } from "next-auth/jwt"
import type { AuthMode } from "./auth"

/**
 * BFF Token Exchange Response Data
 */
interface BFFTokenData {
  microsoftJWT?: string
  expiresIn?: number
  issuedAt?: number
  tokenType?: string
  scope?: string
  officeId?: string
  username?: string
  roles?: string | string[]
}

/**
 * Extended NextAuth Types for BFF Token Exchange Pattern
 * Includes OIDC tokens from Amadeus and Microsoft JWT from BFF
 * Supports both 'oidc' and 'simple' auth modes
 */
declare module "next-auth" {
  interface Session {
    // OIDC tokens (for NextAuth internal management)
    accessToken?: string
    idToken?: string
    
    // Microsoft JWT (for BFF API calls)
    microsoftJWT?: string
    accessTokenExpires?: number
    microsoftJWTExpires?: number
    
    // BFF token metadata
    bffTokenData?: BFFTokenData
    
    // User context from BFF response
    officeId?: string
    username?: string
    roles?: string | string[]
    permissions?: string[]
    subPermission?: Record<string, { roles: string[]; expiresAt: number }>

    // Lazily-fetched NSCUI sub-permissions per requested scope (Strategy B)
    subPermissions?: Record<string, { roles: string[]; expiresAt: number }>
    
    // Multi-tenant context
    tenantId?: string
    
    // Auth mode ('oidc' or 'simple')
    authMode?: string
    
    // Stable ID for audit logs, minted once per sign-in
    auditSessionId?: string
    
    // Error state
    error?: string
    
    // User data
    user?: {
      id: string
      name?: string | null
      email?: string | null
      image?: string | null
      username?: string
      roles?: string | string[]
      permissions?: string[]
      subPermission?: Record<string, { roles: string[]; expiresAt: number }>
    }
  }

  interface User {
    id: string
    name?: string | null
    email?: string | null
    image?: string | null
    // Simple auth fields
    microsoftJWT?: string
    expiresAt?: number
    officeId?: string
    username?: string
    roles?: string | string[]
    selectedPermissions?: string[]
    authMode?: AuthMode
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    // Stable ID for audit logs, minted once per sign-in
    auditSessionId?: string

    // Auth mode ('oidc' or 'simple')
    authMode?: string
    
    // OIDC tokens from Amadeus
    accessToken?: string
    refreshToken?: string
    idToken?: string
    accessTokenExpires?: number
    
    // Microsoft JWT from BFF
    microsoftJWT?: string
    microsoftJWTExpires?: number
    
    // BFF token exchange data
    bffTokenData?: BFFTokenData
    
    // User context from BFF response
    officeId?: string
    username?: string
    roles?: string | string[]
    selectedPermissions?: string[]

    // Lazily-fetched NSCUI sub-permissions per requested scope (Strategy B)
    subPermissions?: Record<string, { roles: string[]; expiresAt: number }>
    
    // Multi-tenant context
    tenantId?: string
    tenantClientId?: string
    tenantClientSecret?: string
    
    // OIDC well-known URL for token refresh
    wellKnownUrl?: string
    
    // User information
    user?: {
      id: string
      name?: string | null
      email?: string | null
      image?: string | null
      username?: string
      roles?: string | string[]
      selectedPermissions?: string[]
    }
    
    // Error state
    error?: string
  }
}