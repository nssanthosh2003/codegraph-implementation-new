import * as crypto from 'crypto';

/**
 * AES-256-GCM Decryption Utility
 * 
 * Used to decrypt sensitive customer data sent from Salesforce
 * via the TCS Order Window with AES-256-GCM encryption.
 */

/**
 * Decrypted customer data structure from Salesforce
 */
export interface DecryptedCustomerData {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  frequentFlyerNumber: string;
}

/**
 * Decrypts AES-256-GCM encrypted payload from Salesforce
 * 
 * @param encryptedPayload - Base64 encoded ciphertext with appended auth tag
 * @param ivBase64 - Base64 encoded 12-byte initialization vector
 * @returns Decrypted customer data object
 * @throws Error if decryption fails or key is not configured
 */
export function decryptPayload(encryptedPayload: string, ivBase64: string): DecryptedCustomerData {
  const encryptionKeyHex = process.env.AES_ENCRYPTION_KEY;
  
  if (!encryptionKeyHex) {
    throw new Error('AES_ENCRYPTION_KEY environment variable is not configured');
  }

  // Validate key length (64 hex chars = 32 bytes)
  if (encryptionKeyHex.length !== 64) {
    throw new Error('AES_ENCRYPTION_KEY must be 64 hex characters (256 bits)');
  }

  // Convert key from hex to Buffer (32 bytes for AES-256)
  const key = Buffer.from(encryptionKeyHex, 'hex');
  
  // Convert IV from Base64 to Buffer (12 bytes for GCM)
  const iv = Buffer.from(ivBase64, 'base64');
  
  if (iv.length !== 12) {
    throw new Error('IV must be 12 bytes for AES-256-GCM');
  }
  
  // Convert encrypted data from Base64 to Buffer
  const encryptedData = Buffer.from(encryptedPayload, 'base64');
  
  // AES-GCM appends 16-byte auth tag at the end
  const authTagLength = 16;
  if (encryptedData.length < authTagLength) {
    throw new Error('Encrypted payload too short - missing auth tag');
  }
  
  const authTag = encryptedData.subarray(-authTagLength);
  const ciphertext = encryptedData.subarray(0, -authTagLength);
  
  // Create decipher with AES-256-GCM algorithm
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(authTag);
  
  // Decrypt the data
  let decrypted = decipher.update(ciphertext, undefined, 'utf8');
  decrypted += decipher.final('utf8');
  
  return JSON.parse(decrypted) as DecryptedCustomerData;
}

/**
 * Validates that the AES encryption key is properly configured
 * @returns True if key is configured and valid
 */
export function isAesKeyConfigured(): boolean {
  const key = process.env.AES_ENCRYPTION_KEY;
  return !!key && key.length === 64;
}
