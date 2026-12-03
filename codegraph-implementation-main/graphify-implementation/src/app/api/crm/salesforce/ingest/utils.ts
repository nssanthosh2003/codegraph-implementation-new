import { decryptPayload } from "@/common/lib/crypto/aes-decrypt";
import { parseAesRequest, isValidAesSource } from "@/common/types/salesforceAes";
import { TenantConfig, TenantCookieData, TenantServerContext } from "@/common/types/tenant";
import { decodeSalesforceSignedRequest, extractSalesforceData } from "@/common/utils/salesforceJwt";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

/** Request type detection */
export type RequestType = 'signed_request' | 'aes_encrypted' | 'unknown';

/** Normalized data structure for both request types */
export interface NormalizedSalesforceData {
  user: {
    id: string;
    userName: string;
    firstName: string;
    lastName: string;
    email: string;
    fullName: string;
    locale?: string;
    language?: string;
    timeZone?: string;
    currencyCode?: string;
  };
  organization: {
    id: string;
    name: string;
    currencyCode?: string;
  };
  application?: {
    name: string;
    id: string;
    developerName?: string;
  };
  parameters: Record<string, unknown> & {
    caseId?: string;
    caseNumber?: string;
    subject?: string;
    source?: string;
    environment?: string;
  };
  issuedAt: number;
  locationUrl?: string;
}

/**
 * Detects the type of Salesforce request based on form fields
 */
export function detectRequestType(formData: FormData): RequestType {
  const signedRequest = formData.get('signed_request');
  const encryptedPayload = formData.get('encryptedPayload');
  const iv = formData.get('iv');

  if (signedRequest) {
    return 'signed_request';
  }
  if (encryptedPayload && iv) {
    return 'aes_encrypted';
  }
  return 'unknown';
}

/**
 * Processes Canvas signed request and returns normalized data
 */
export function processSignedRequest(formData: FormData): NormalizedSalesforceData {
  const signedRequest = formData.get('signed_request') as string;
  const consumerSecret = process.env.SALESFORCE_CONSUMER_SECRET;
  
  const decodedRequest = decodeSalesforceSignedRequest(signedRequest, consumerSecret);
  const extracted = extractSalesforceData(decodedRequest);

  console.log("📋 Salesforce Ingest - Decoded signed request for user:", {
    userId: extracted.user.id,
    userName: extracted.user.userName,
    caseId: extracted.parameters?.caseId,
    source: extracted.parameters?.source
  });

  return {
    user: extracted.user,
    organization: extracted.organization,
    application: extracted.application,
    parameters: extracted.parameters,
    issuedAt: extracted.issuedAt,
    locationUrl: extracted.locationUrl
  };
}

/**
 * Processes AES-256-GCM encrypted request and returns normalized data
 */
export function processAesRequest(formData: FormData): NormalizedSalesforceData {
  const aesRequest = parseAesRequest(formData);
  
  if (!aesRequest) {
    throw new Error('Missing required fields for AES encrypted request');
  }

  // Validate source
  if (!isValidAesSource(aesRequest.source)) {
    throw new Error(`Invalid source: ${aesRequest.source}`);
  }

  // Validate timestamp (5 min window)
  const requestTime = new Date(aesRequest.timestamp).getTime();
  const now = Date.now();
  // if (now - requestTime > 5 * 60 * 1000) {
  //   throw new Error('Request timestamp expired');
  // }

  // Decrypt customer data
  const customerData = decryptPayload(aesRequest.encryptedPayload, aesRequest.iv);

  console.log("🔓 Salesforce Ingest - Decrypted AES payload for:", {
    caseId: aesRequest.caseId,
    caseNumber: aesRequest.caseNumber,
    organisation: aesRequest.organisation,
    source: aesRequest.source,
    firstName: customerData.firstName,
    lastName: customerData.lastName
    // Note: Not logging email/phone for security
  });

  return {
    user: {
      id: '', // Not available in AES flow
      userName: customerData.email,
      firstName: customerData.firstName,
      lastName: customerData.lastName,
      email: customerData.email,
      fullName: `${customerData.firstName} ${customerData.lastName}`
    },
    organization: {
      id: '', // Not available in AES flow
      name: aesRequest.organisation
    },
    parameters: {
      caseId: aesRequest.caseId,
      caseNumber: aesRequest.caseNumber,
      subject: aesRequest.subject,
      source: aesRequest.source,
      environment: aesRequest.environment,
      phone: customerData.phone,
      frequentFlyerNumber: customerData.frequentFlyerNumber
    },
    issuedAt: Math.floor(requestTime / 1000) // Convert to seconds
  };
}

/**
 * Stores cookies and returns redirect response
 */
export async function storeDataAndRedirect(
  data: NormalizedSalesforceData,
  tenantConfig: TenantConfig,
  req: NextRequest
): Promise<NextResponse> {
  const isProduction = process.env.NODE_ENV === 'production';
  const isHttps = req.nextUrl.protocol === 'https:';
  const cookieStore = cookies();

  // Store salesforce data cookie
  const cookieData = {
    user: data.user,
    organization: data.organization,
    application: data.application,
    parameters: data.parameters,
    issuedAt: data.issuedAt,
    locationUrl: data.locationUrl
  };

  cookieStore.set('salesforce-temp-data', JSON.stringify(cookieData), {
    path: '/',
    httpOnly: false,
    secure: isProduction || isHttps,
    maxAge: 60 * 5,
    sameSite: isProduction ? 'none' : 'lax',
  });

  // Store tenant config cookie
  const tenantCookieData: TenantCookieData = {
    tenantId: tenantConfig.tenantId,
    displayName: tenantConfig.displayName,
    oidc: {
      clientId: tenantConfig.oidc.clientId,
      scope: tenantConfig.oidc.scope,
      service: tenantConfig.oidc.service,
      wellKnown: tenantConfig.oidc.wellKnown
    },
    fetchedAt: Date.now()
  };

  cookieStore.set('tenant-config', JSON.stringify(tenantCookieData), {
    path: '/',
    httpOnly: false,
    secure: isProduction || isHttps,
    maxAge: 60 * 30,
    sameSite: isProduction ? 'none' : 'lax',
  });

  // Store server-side tenant context
  const tenantServerContext: TenantServerContext = {
    tenantId: tenantConfig.tenantId,
    oidc: tenantConfig.oidc,
    organizationId: data.organization.id,
    createdAt: Date.now(),
    expiresAt: Date.now() + (30 * 60 * 1000)
  };

  cookieStore.set('tenant-server-context', JSON.stringify(tenantServerContext), {
    path: '/',
    httpOnly: true,
    secure: isProduction || isHttps,
    maxAge: 60 * 30,
    sameSite: isProduction ? 'none' : 'lax',
  });

  console.log("✅ Salesforce Ingest - Data stored in cookies. Redirecting...");

  const baseUrl = new URL('/en', process.env.NEXTAUTH_URL || req.nextUrl.origin);
  return NextResponse.redirect(baseUrl, 303);
}

/**
 * Stores cookies for simple auth mode and returns redirect response
 * Simple auth doesn't require OIDC tenant configuration
 */
export async function storeDataAndRedirectSimple(
  data: NormalizedSalesforceData,
  req: NextRequest
): Promise<NextResponse> {
  const isProduction = process.env.NODE_ENV === 'production';
  const isHttps = req.nextUrl.protocol === 'https:';
  const cookieStore = cookies();

  // Store salesforce data cookie
  const cookieData = {
    user: data.user,
    organization: data.organization,
    application: data.application,
    parameters: data.parameters,
    issuedAt: data.issuedAt,
    locationUrl: data.locationUrl
  };

  cookieStore.set('salesforce-temp-data', JSON.stringify(cookieData), {
    path: '/',
    httpOnly: false,
    secure: isProduction || isHttps,
    maxAge: 60 * 5,
    sameSite: isProduction ? 'none' : 'lax',
  });

  // Store auth mode indicator for simple auth
  cookieStore.set('auth-mode', 'simple', {
    path: '/',
    httpOnly: false,
    secure: isProduction || isHttps,
    maxAge: 60 * 30,
    sameSite: isProduction ? 'none' : 'lax',
  });

  console.log("✅ Salesforce Ingest (Simple Auth) - Data stored in cookies. Redirecting...");

  const baseUrl = new URL('/en', process.env.NEXTAUTH_URL || req.nextUrl.origin);
  return NextResponse.redirect(baseUrl, 303);
}
