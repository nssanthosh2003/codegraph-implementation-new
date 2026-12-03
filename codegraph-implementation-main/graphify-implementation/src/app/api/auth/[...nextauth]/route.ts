import { NextRequest } from "next/server"
import NextAuth from "next-auth"
import { authOptions, createAuthOptions } from "@/common/lib/auth"
import type { TenantServerContext } from "@/common/types/tenant"
import { getTenantConfig } from "@/common/utils/tenantConfig"

/**
 * NextAuth.js API Route Handler - Multi-Tenant Support
 * 
 * CRITICAL: Tenant API is ONLY called for OAuth flow routes (signin, callback)
 * All other routes (session, refresh, signout) use cached config from JWT
 * 
 * Architecture:
 * - signin/callback: Fetch tenant config → Create tenant-specific auth → Store wellKnownUrl in JWT
 * - session/refresh/signout: Use stored JWT, NO tenant API call
 * 
 * This prevents cascading failures and performance issues from calling tenant API on every request
 */

/**
 * Gets tenant context for OAuth flow initialization
 * Only called during signin/callback routes
 * Validates all required fields before returning
 */
async function getTenantContext(): Promise<TenantServerContext | null> {
  try {
    // Environment validation
    if (!process.env.ORGANIZATION || !process.env.TENANT_ENV) {
      console.error("❌ Missing required env vars: ORGANIZATION, TENANT_ENV")
      return null
    }

    if (process.env.AUTH_MODE === "simple") {
      console.log("🔓 Simple auth mode enabled, skipping tenant config")
      return null
    }

    const tenantConfigResponse = await getTenantConfig(process.env.ORGANIZATION, process.env.TENANT_ENV)
    
    if (!tenantConfigResponse?.data) {
      console.error("❌ Tenant config API returned no data")
      return null
    }

    // Validate all required fields exist - fail fast if any are missing
    const { tenantId, displayName, oidc } = tenantConfigResponse.data
    if (!tenantId || !oidc?.clientId || !oidc?.clientSecret || !oidc?.wellKnown) {
      console.error("❌ Tenant config missing required fields", {
        hasTenantId: !!tenantId,
        hasClientId: !!oidc?.clientId,
        hasClientSecret: !!oidc?.clientSecret,
        hasWellKnown: !!oidc?.wellKnown
      })
      return null
    }

    const tenantContext: TenantServerContext = {
      tenantId,
      organizationId: displayName ?? "",
      oidc: {
        clientId: oidc.clientId,
        clientSecret: oidc.clientSecret,
        scope: oidc.scope ?? "",
        service: oidc.service ?? "",
        wellKnown: oidc.wellKnown
      }
    }

    console.log(`✅ Tenant config loaded for: ${tenantContext.tenantId}`)
    return tenantContext
    
  } catch (error) {
    console.error("❌ Error fetching tenant context:", error)
    return null
  }
}

/**
 * Routes that need tenant OIDC config.
 * - providers: signIn() fetches this to discover "amadeus-oidc"
 * - signin/callback: actual OAuth flow
 * - csrf: signIn() POSTs csrf token during OIDC redirect
 * Session/refresh/signout reuse the JWT — no tenant API call needed.
 */
function needsTenantConfig(nextauthRoute: string[]): boolean {
  if (!nextauthRoute || nextauthRoute.length === 0) return false
  const tenantRoutes = ["providers", "signin", "callback", "csrf", "session", "signout"]
  return nextauthRoute.some((r) => tenantRoutes.includes(r))
}

/**
 * Creates NextAuth handler with appropriate auth options
 * 
 * Logic:
 * 1. Simple mode → Always use default authOptions
 * 2. OAuth flow route → Fetch tenant config, create tenant-specific options
 * 3. Other routes → Use default authOptions (JWT already established)
 */
async function createHandler(nextauthRoute: string[]) {
  // Simple auth mode - no tenant config needed
  if (process.env.AUTH_MODE === "simple") {
    console.log("🔓 Simple auth mode - using default auth options")
    return NextAuth(authOptions)
  }

  // OAuth flow routes need tenant configuration
  if (needsTenantConfig(nextauthRoute)) {
   
    
    const tenantContext = await getTenantContext()
    if (!tenantContext) {
      console.error("⚠️ Failed to load tenant config for OAuth flow")
      throw new Error("Tenant configuration not available for authentication")
    }

    const tenantAuthOptions = createAuthOptions(tenantContext)
    return NextAuth(tenantAuthOptions)
  }

  // OIDC mode but route not in tenantRoutes — fail loud, don't fall back to simple auth
  throw new Error(`Unhandled OIDC route [${nextauthRoute.join(", ")}] — add it to tenantRoutes or handle explicitly`)
}

/**
 * GET handler for NextAuth routes (signin, callback, signout, etc.)
 * Handles errors gracefully and returns HTTP error responses
 */
export async function GET(request: NextRequest, context: { params: { nextauth: string[] } }) {
  try {
    const handler = await createHandler(context.params.nextauth)
    return handler(request, context)
  } catch (error) {
    console.error("❌ NextAuth GET handler error:", error)
    return new Response(
      JSON.stringify({ 
        error: "Authentication configuration failed",
        details: error instanceof Error ? error.message : "Unknown error"
      }),
      { 
        status: 500, 
        headers: { "Content-Type": "application/json" } 
      }
    )
  }
}

/**
 * POST handler for NextAuth routes (signin, callback, etc.)
 * Handles errors gracefully and returns HTTP error responses
 */
export async function POST(request: NextRequest, context: { params: { nextauth: string[] } }) {
  try {
    const handler = await createHandler(context.params.nextauth)
    return handler(request, context)
  } catch (error) {
    console.error("❌ NextAuth POST handler error:", error)
    return new Response(
      JSON.stringify({ 
        error: "Authentication configuration failed",
        details: error instanceof Error ? error.message : "Unknown error"
      }),
      { 
        status: 500, 
        headers: { "Content-Type": "application/json" } 
      }
    )
  }
}