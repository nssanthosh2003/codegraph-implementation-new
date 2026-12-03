import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { decodeSalesforceSignedRequest, extractSalesforceData } from '@/common/utils/salesforceJwt';
import { getTenantConfig, validateTenantConfig } from '@/common/utils/tenantConfig';
import { decryptPayload } from '@/common/lib/crypto/aes-decrypt';
import { parseAesRequest, isValidAesSource } from '@/common/types/salesforceAes';
import { getAuthMode, isSimpleAuthMode } from '@/common/types/auth';
import type { TenantCookieData, TenantServerContext, TenantConfig } from '@/common/types/tenant';
import { detectRequestType, NormalizedSalesforceData, processSignedRequest, processAesRequest, storeDataAndRedirectSimple, storeDataAndRedirect } from './utils';
import { trackApiEvent } from '../../../audit/serverAudit';
import { AuditEventType, EVENT_INTENT } from '@/common/constants/auditEvents';


/**
 * @swagger
 * /api/crm/salesforce/ingest:
 *   post:
 *     summary: Ingests Salesforce Canvas signed request or AES-256-GCM encrypted data
 *     description: >
 *       Handles two types of Salesforce integrations:
 *       1. Canvas signed request (JWT) - Standard Salesforce Canvas flow
 *       2. AES-256-GCM encrypted payload - TCS Order Window flow with encrypted customer data
 *       
 *       Supports two authentication modes (controlled by AUTH_MODE env):
 *       - 'oidc': Fetches tenant config, stores OIDC credentials in cookies, redirects for OIDC auth
 *       - 'simple': Skips tenant config, stores salesforce data only, redirects for simple token auth
 *       
 *       Both flows extract data, store cookies, and redirect to /en.
 *     responses:
 *       303:
 *         description: Redirect to home page after successful processing
 *       400:
 *         description: Bad Request - invalid/missing data, expired token, or decryption failure
 *       500:
 *         description: Internal Server Error
 */
export async function POST(req: NextRequest) {
  try {
    const startTime = Date.now()
    const authMode = getAuthMode();
    console.log(`🚀 Salesforce Ingest API - Received POST request (Auth Mode: ${authMode})`);

    const formData = await req.formData();
    const requestType = detectRequestType(formData);

    console.log(`📌 Salesforce Ingest - Request type: ${requestType}`);

    if (requestType === 'unknown') {
      console.error("Salesforce Ingest - Unknown request type: missing signed_request or encryptedPayload+iv");
      return new NextResponse('Bad Request: Missing required fields', { status: 400 });
    }

    // Process request based on type
    let normalizedData: NormalizedSalesforceData;
    
    try {
      if (requestType === 'signed_request') {
        normalizedData = processSignedRequest(formData);
      } else {
        normalizedData = processAesRequest(formData);
      }
    } catch (error) {
      console.error(`Salesforce Ingest - Failed to process ${requestType}:`, error);
      return new NextResponse('Bad Request: Failed to process request', { status: 400 });
    }

    // For simple auth mode, skip tenant config and use simpler cookie storage
    if (isSimpleAuthMode()) {
      console.log("🔑 Salesforce Ingest - Using Simple Auth Mode (no OIDC tenant config needed)");
      trackApiEvent({
        intent: EVENT_INTENT.CRM_RECORDS,
        eventName: AuditEventType.API_CRM_INGEST,
        userName: '',
        userEmail: session?.user?.email || '',
        userId: (session as any)?.user?.id || '',
        traceId: req.headers.get('x-trace-id') || '',
        success: true,
        durationMs: Date.now() - startTime,
      })
      return storeDataAndRedirectSimple(normalizedData, req);
    }

    // OIDC mode: Fetch tenant configuration
    const organizationName = normalizedData.organization.name;
    const environment = normalizedData.parameters?.environment || 'DEV';

    console.log(`🏢 Salesforce Ingest - Fetching tenant config for: ${organizationName}, env: ${environment}`);

    const tenantConfigResponse = await getTenantConfig(organizationName, environment);

    trackApiEvent({
      intent: EVENT_INTENT.CRM_RECORDS,
      eventName: AuditEventType.API_CRM_INGEST,
      userName: '',
      userEmail: session?.user?.email || '',
      userId: (session as any)?.user?.id || '',
      traceId: req.headers.get('x-trace-id') || '',
      success: tenantConfigResponse.success,
      durationMs: Date.now() - startTime,
    })

    if (!tenantConfigResponse.success || !tenantConfigResponse.data) {
      console.error("Salesforce Ingest - Failed to fetch tenant config:", tenantConfigResponse.error);
      return new NextResponse('Bad Request: Unable to fetch tenant configuration', { status: 400 });
    }

    if (!validateTenantConfig(tenantConfigResponse.data)) {
      console.error("Salesforce Ingest - Invalid tenant configuration for:", organizationName);
      return new NextResponse('Bad Request: Invalid tenant configuration', { status: 400 });
    }

    console.log("✅ Salesforce Ingest - Tenant config loaded:", {
      tenantId: tenantConfigResponse.data.tenantId,
      displayName: tenantConfigResponse.data.displayName
    });

    return storeDataAndRedirect(normalizedData, tenantConfigResponse.data, req);

  } catch (error) {
    console.error("❌ Salesforce Ingest API - Error:", error);
    const errorMessage = error instanceof Error && error.message === 'Unexpected end of JSON input' 
      ? 'Invalid request' 
      : 'Internal Server Error'
    return new NextResponse(errorMessage, { status: 500 });
  }
}