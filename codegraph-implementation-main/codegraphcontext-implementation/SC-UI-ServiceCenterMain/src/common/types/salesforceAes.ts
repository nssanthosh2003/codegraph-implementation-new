/**
 * Salesforce AES-256-GCM Encrypted Request Types
 * 
 * Used for TCS Order Window integration where sensitive customer data
 * is encrypted with AES-256-GCM before transmission.
 */

import type { DecryptedCustomerData } from '@/common/lib/crypto/aes-decrypt';

/**
 * Request structure for AES-encrypted Salesforce ingest
 * Sent via POST form data from Salesforce LWC
 */
export interface SalesforceAesRequest {
  /** Salesforce Case record ID */
  caseId: string;
  /** Case number for reference */
  caseNumber: string;
  /** Case subject */
  subject: string;
  /** Source identifier - should be "TCSOrderWindow" */
  source: string;
  /** Organization name (e.g., "Finnair") */
  organisation: string;
  /** Environment identifier (e.g., "DEV", "UAT", "PROD") */
  environment: string;
  /** ISO timestamp of request creation */
  timestamp: string;
  /** Base64 encoded 12-byte initialization vector */
  iv: string;
  /** Base64 encoded ciphertext with auth tag */
  encryptedPayload: string;
}

/**
 * Validated sources for AES-encrypted requests
 */
export const VALID_AES_SOURCES = ['TCSOrderWindow'] as const;
export type ValidAesSource = typeof VALID_AES_SOURCES[number];

/**
 * Combined data after decryption
 * Merges non-encrypted request fields with decrypted customer data
 */
export interface SalesforceAesDecryptedData {
  /** Case information */
  caseId: string;
  caseNumber: string;
  subject: string;
  source: ValidAesSource;
  /** Organization/tenant information */
  organisation: string;
  environment: string;
  /** Decrypted customer data */
  customer: DecryptedCustomerData;
  /** Request metadata */
  timestamp: string;
  processedAt: number;
}

/**
 * Type guard to check if a source is valid
 */
export function isValidAesSource(source: string): source is ValidAesSource {
  return VALID_AES_SOURCES.includes(source as ValidAesSource);
}

/**
 * Validates the AES request has all required fields
 * @param formData - Form data from the request
 * @returns Parsed request or null if invalid
 */
export function parseAesRequest(formData: FormData): SalesforceAesRequest | null {
  const caseId = formData.get('caseId') as string;
  const caseNumber = formData.get('caseNumber') as string;
  const subject = formData.get('subject') as string;
  const source = formData.get('source') as string;
  const organisation = formData.get('organisation') as string;
  const environment = formData.get('environment') as string;
  const timestamp = formData.get('timestamp') as string;
  const iv = formData.get('iv') as string;
  const encryptedPayload = formData.get('encryptedPayload') as string;

  // Check required fields
  if (!caseId || !source || !organisation || !environment || !timestamp || !iv || !encryptedPayload) {
    return null;
  }

  return {
    caseId,
    caseNumber: caseNumber || '',
    subject: subject || '',
    source,
    organisation,
    environment,
    timestamp,
    iv,
    encryptedPayload
  };
}
