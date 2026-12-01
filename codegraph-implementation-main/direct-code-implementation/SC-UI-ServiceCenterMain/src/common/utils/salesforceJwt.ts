import crypto from 'crypto';

/**
 * Salesforce Canvas User Information
 */
export interface SalesforceUser {
  userId: string;
  userName: string;
  firstName: string;
  lastName: string;
  email: string;
  fullName: string;
  locale: string;
  language: string;
  timeZone: string;
  profileId: string;
  roleId: string;
  userType: string;
  currencyISOCode: string;
  profilePhotoUrl: string;
  profileThumbnailUrl: string;
  siteUrl: string | null;
  siteUrlPrefix: string | null;
  networkId: string | null;
  accessibilityModeEnabled: boolean;
  isDefaultNetwork: boolean;
}

/**
 * Salesforce Canvas Application Information
 */
export interface SalesforceApplication {
  name: string;
  canvasUrl: string;
  applicationId: string;
  version: string | null;
  authType: string;
  referenceId: string;
  options: string[];
  samlInitiationMethod: string;
  isInstalledPersonalApp: boolean;
  namespace: string;
  developerName: string;
}

/**
 * Salesforce Canvas Organization Information
 */
export interface SalesforceOrganization {
  organizationId: string;
  name: string;
  multicurrencyEnabled: boolean;
  namespacePrefix: string | null;
  currencyIsoCode: string;
}

/**
 * Salesforce Canvas Environment Information
 */
export interface SalesforceEnvironment {
  referrer: string | null;
  locationUrl: string;
  displayLocation: string;
  sublocation: string | null;
  uiTheme: string;
  dimensions: {
    width: string;
    height: string;
    maxWidth: string;
    maxHeight: string;
    clientWidth: string;
    clientHeight: string;
  };
  parameters: Record<string, any>;
  record: Record<string, any>;
  version: {
    season: string;
    api: string;
  };
}

/**
 * Salesforce Canvas Client Information
 */
export interface SalesforceClient {
  refreshToken: string;
  instanceId: string;
  targetOrigin: string;
  instanceUrl: string;
  oauthToken: string;
}

/**
 * Salesforce Canvas Context
 */
export interface SalesforceContext {
  user: SalesforceUser;
  links: Record<string, string>;
  application: SalesforceApplication;
  organization: SalesforceOrganization;
  environment: SalesforceEnvironment;
}

/**
 * Complete Salesforce Signed Request Payload
 */
export interface SalesforceSignedRequestPayload {
  algorithm: string;
  issuedAt: number;
  userId: string;
  client: SalesforceClient;
  context: SalesforceContext;
}

/**
 * Decoded Salesforce Signed Request
 */
export interface DecodedSalesforceRequest {
  signature: string;
  payload: SalesforceSignedRequestPayload;
  isValid?: boolean;
}

/**
 * Decodes a Salesforce signed request
 * @param signedRequest - The signed request string from Salesforce
 * @param consumerSecret - Optional consumer secret for signature verification
 * @returns Decoded signed request data
 */
export function decodeSalesforceSignedRequest(
  signedRequest: string,
  consumerSecret?: string
): DecodedSalesforceRequest {
  try {
    // Split the signed request into signature and payload
    const [signature, encodedPayload] = signedRequest.split('.');
    
    if (!signature || !encodedPayload) {
      throw new Error('Invalid signed request format');
    }

    // Decode the base64 payload
    const payloadBuffer = Buffer.from(encodedPayload, 'base64');
    const payload: SalesforceSignedRequestPayload = JSON.parse(payloadBuffer.toString('utf8'));

    // Verify signature if consumer secret is provided
    let isValid = undefined;
    if (consumerSecret) {
      isValid = verifySignature(signature, encodedPayload, consumerSecret);
    }

    return {
      signature,
      payload,
      isValid
    };
  } catch (error) {
    console.error('Error decoding Salesforce signed request:', error);
    throw new Error('Failed to decode signed request');
  }
}

/**
 * Verifies the signature of a Salesforce signed request
 * @param signature - Base64 encoded signature
 * @param payload - Base64 encoded payload
 * @param consumerSecret - Consumer secret for verification
 * @returns True if signature is valid
 */
function verifySignature(signature: string, payload: string, consumerSecret: string): boolean {
  try {
    const expectedSignature = crypto
      .createHmac('sha256', consumerSecret)
      .update(payload, 'utf8')
      .digest('base64');

    return signature === expectedSignature;
  } catch (error) {
    console.error('Error verifying signature:', error);
    return false;
  }
}

/**
 * Extracts relevant case and user information from the decoded request
 * @param decodedRequest - The decoded Salesforce request
 * @returns Simplified data object for application use
 */
export function extractSalesforceData(decodedRequest: DecodedSalesforceRequest) {
  const { payload } = decodedRequest;
  const { context } = payload;

  return {
    // User information
    user: {
      id: context.user.userId,
      userName: context.user.userName,
      firstName: context.user.firstName,
      lastName: context.user.lastName,
      email: context.user.email,
      fullName: context.user.fullName,
      locale: context.user.locale,
      language: context.user.language,
      timeZone: context.user.timeZone,
      currencyCode: context.user.currencyISOCode
    },
    
    // Organization information
    organization: {
      id: context.organization.organizationId,
      name: context.organization.name,
      currencyCode: context.organization.currencyIsoCode
    },
    
    // Application context
    application: {
      name: context.application.name,
      id: context.application.applicationId,
      developerName: context.application.developerName
    },
    
    // Environment parameters (including case information)
    parameters: context.environment.parameters,
    
    // Client information for API calls
    client: {
      instanceUrl: payload.client.instanceUrl,
      oauthToken: payload.client.oauthToken,
      refreshToken: payload.client.refreshToken
    },
    
    // Metadata
    issuedAt: payload.issuedAt,
    locationUrl: context.environment.locationUrl
  };
}