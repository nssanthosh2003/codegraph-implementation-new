/**
 * Tenant Configuration Service
 *
 * Provides tenant-specific OIDC configuration for multi-tenant authentication.
 * Fetches configuration from the tenant configuration API.
 */

import type { TenantConfig, TenantConfigResponse } from '@/common/types/tenant'

/**
 * Tenant API endpoint
 * TODO: Move to environment variable in production
 */
const TENANT_API_URL = process.env.API_BASE_URL! + process.env.TENANT_API_URL! || 'http://localhost:7070/tenant'

/**
 * Default environment fallback
 */
const DEFAULT_ENVIRONMENT = 'DEV'

/**
 * Fetches tenant configuration by organization name and environment
 *
 * @param organisationName - The Salesforce organization name (tenant identifier)
 * @param environment - The environment (DEV, TEST, PROD). Defaults to 'DEV'
 * @returns Promise<TenantConfigResponse> - Tenant configuration or error
 *
 * @example
 * const response = await getTenantConfig('Finnair', 'DEV')
 * if (response.success && response.data) {
 *   console.log('Client ID:', response.data.oidc.clientId)
 * }
 */
export async function getTenantConfig(
  organisationName: string,
  environment?: string
): Promise<TenantConfigResponse> {
  const env = environment || DEFAULT_ENVIRONMENT

  try {
    console.log(`🏢 Fetching tenant config for organization: ${organisationName}, environment: ${env}`)
    console.log(`📡 Calling tenant API: ${TENANT_API_URL}`)

    const response = await fetch(TENANT_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify({
        organisation: organisationName,
        environment: env
      })
    })

    if (!response.ok) {
      const errorText = await response.text().catch(() => 'Unknown error')
      console.error(`❌ Tenant API returned ${response.status}:`, errorText)
      throw new Error(`Tenant config API returned ${response.status}: ${errorText}`)
    }

    const apiResponse = await response.json()

    console.log(`✅ Tenant API response received:`, {
      tenantId: apiResponse.tenantId,
      displayName: apiResponse.displayName,
      hasClientId: !!apiResponse.oidc?.clientId,
      isActive: apiResponse.isActive
    })

    // Map API response to TenantConfig format
    const tenantConfig: TenantConfig = {
      tenantId: apiResponse.tenantId,
      displayName: apiResponse.displayName,
      oidc: {
        clientId: apiResponse.oidc.clientId,
        clientSecret: apiResponse.oidc.clientSecret,
        scope: apiResponse.oidc.scope,
        service: apiResponse.oidc.service,
        wellKnown: apiResponse.oidc.wellKnown
      },
      isActive: apiResponse.isActive,
      createdAt: apiResponse.createdAt || new Date().toISOString()
    }

    return {
      success: true,
      data: tenantConfig
    }
  } catch (error) {
    

    return {
      success: false,
      error: {
        code: 'TENANT_CONFIG_FETCH_FAILED',
        message: error instanceof Error ? error.message : 'Failed to fetch tenant configuration'
      }
    }
  }
}

/**
 * Validates if a tenant is active and properly configured
 * 
 * @param tenantConfig - The tenant configuration to validate
 * @returns boolean - True if tenant is valid and active
 */
export function validateTenantConfig(tenantConfig: TenantConfig): boolean {
  if (!tenantConfig.isActive) {
   
    return false
  }

  if (!tenantConfig.oidc.clientId || !tenantConfig.oidc.clientSecret) {
    
    return false
  }

  if (!tenantConfig.oidc.scope || !tenantConfig.oidc.service) {
    
    return false
  }

  return true
}
