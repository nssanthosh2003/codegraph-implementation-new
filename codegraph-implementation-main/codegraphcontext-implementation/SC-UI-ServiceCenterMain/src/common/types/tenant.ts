/**
 * Multi-Tenant Configuration Types
 * 
 * Defines the structure for tenant-specific OIDC configuration.
 * Each tenant (Salesforce organization) has its own client credentials.
 */

/**
 * OIDC Configuration for a specific tenant
 */
export interface TenantOIDCConfig {
  /** OIDC Client ID for the tenant */
  clientId: string
  /** OIDC Client Secret for the tenant */
  clientSecret: string
  /** OIDC Scope - tenant-specific permissions */
  scope: string
  /** OIDC Service identifier */
  service: string

  wellKnown: string
}

/**
 * Complete Tenant Configuration
 */
export interface TenantConfig {
  /** Tenant identifier (organization name from Salesforce) */
  tenantId: string
  /** Display name for the tenant */
  displayName: string
  /** OIDC configuration for authentication */
  oidc: TenantOIDCConfig
  /** Optional: API-specific configuration */
  api?: {
    /** Base URL for tenant-specific APIs */
    baseUrl?: string
    /** Tenant-specific API key */
    apiKey?: string
  }
  /** Tenant status */
  isActive: boolean
  /** Tenant creation timestamp */
  createdAt: string
}

/**
 * Response from Tenant Configuration API
 */
export interface TenantConfigResponse {
  success: boolean
  data?: TenantConfig
  error?: {
    code: string
    message: string
  }
}

/**
 * Tenant configuration stored in cookie
 * Contains only non-sensitive configuration needed for auth flow
 */
export interface TenantCookieData {
  /** Tenant identifier */
  tenantId: string
  /** Display name */
  displayName: string
  /** OIDC configuration (without sensitive secrets) */
  oidc: {
    clientId: string
    scope: string
    service: string
    wellKnown: string
  }
  /** Timestamp when config was fetched */
  fetchedAt: number
}

/**
 * Full tenant context stored server-side
 * Includes sensitive credentials
 */
export interface TenantServerContext {
  /** Tenant identifier */
  tenantId: string
  /** Full OIDC configuration including secrets */
  oidc: TenantOIDCConfig
  /** Organization ID from Salesforce */
  organizationId: string
  /** When the context was created */
  createdAt?: number
  /** When the context expires */
  expiresAt?: number
}

/**
 * Known tenant identifiers
 */
export type KnownTenantId = 
  | 'Finnair'
  | 'Lufthansa'
  | 'British Airways'
  | 'Air France'
  | 'KLM'
  | 'Default'
