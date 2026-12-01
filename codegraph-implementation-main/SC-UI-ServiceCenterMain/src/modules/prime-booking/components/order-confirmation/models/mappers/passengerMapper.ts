/**
 * Passenger Mapper
 * 
 * Handles mapping of passenger data and contact information.
 * Focuses on passenger-specific transformations.
 */

import type { ContactInfo, Passenger, PassengerId } from '../orderConfirmation-model';
import { formatPassengerTitle, formatContactName, formatContactEmail } from '../resolvers/formatResolver';

/**
 * Maps passengers data to Record<PassengerId, Passenger>
 * @param passengers - Array of raw passenger data from API
 * @returns Passengers indexed by ID
 */
export function mapPassengers(passengers: any[]): Record<PassengerId, Passenger> {
  if (!Array.isArray(passengers)) {
    return {};
  }

  const passengerMap: Record<PassengerId, Passenger> = {};
  
  passengers.forEach((passenger: any) => {
    const passengerId = passenger.id;
    if (passengerId) {
      passengerMap[passengerId] = mapSinglePassenger(passenger);
    }
  });

  return passengerMap;
}

/**
 * Maps single passenger data with title formatting
 * @param passenger - Raw passenger object from API
 * @returns Structured passenger object
 */
export function mapSinglePassenger(passenger: any): Passenger {
  if (!passenger) {
    return {
      title: '',
      firstName: '',
      lastName: '',
      type: '',
      email: '',
      phone: ''
    };
  }

  const identity = passenger.identityDetails;
  const contactDetails = passenger.contactDetails;
  return {
    title: formatPassengerTitle(identity?.title || ''),
    firstName: identity?.firstName || '',
    lastName: identity?.lastName || '',
    type: passenger.passengerTypeCode || '',
    email: extractEmail(contactDetails?.email),
    phone: extractMobile(contactDetails?.mobile),
    phonecode : contactDetails?.mobile?.[0]?.countryPhoneExtension
  };
}

/**
 * Maps primary contact information from passengers
 * @param response - API response containing passenger data
 * @returns Contact information object or null
 */
export function mapPrimaryContact(response: any): ContactInfo | null {
  const passengers = response.passengers;
  
  // Only get the first ADT passenger, no fallback
  const adtPassenger = passengers?.find((p: any) => p.passengerTypeCode === 'ADT');
  
  if (!adtPassenger) {
    return null;
  }

  const contactDetails = adtPassenger.contactDetails;
  
  return {
    name: mapSinglePassenger(adtPassenger),
    address: extractAddress(contactDetails?.address),
    mobile: extractMobile(contactDetails?.mobile),
    mail: extractEmail(contactDetails?.email)
  };
}

/**
 * Extracts primary address from address array
 * @param addresses - Array of address objects
 * @returns Primary address string or empty
 */
function extractAddress(addresses: any[]): string {
  if (!Array.isArray(addresses) || addresses.length === 0) return '';
  
  // Find primary address or use first available
  const primaryAddress = addresses.find(addr => addr.isPrimary || addr.purpose === 'standard') || addresses[0];
  
  if (!primaryAddress) return '';
  
  // Combine address components - handle various possible field names
  const components = [
    primaryAddress.streetAddress || primaryAddress.street || primaryAddress.address1,
    primaryAddress.city,
    primaryAddress.stateProvince || primaryAddress.state,
    primaryAddress.postalCode || primaryAddress.zipCode || primaryAddress.zip,
    primaryAddress.country
  ].filter(Boolean);
  
  return components.join(', ');
}

/**
 * Extracts primary mobile number from mobile array
 * @param mobiles - Array of mobile objects
 * @returns Primary mobile number or empty
 */
function extractMobile(mobiles: any[]): string {
  if (!Array.isArray(mobiles) || mobiles.length === 0) return '';
  
  // Find primary mobile or use first available
  const primaryMobile = mobiles.find(mobile => 
    mobile.isPrimary || mobile.purpose === 'standard'
  ) || mobiles[0];

  const countryCodeRaw = primaryMobile?.countryCallingCode || primaryMobile?.countryCode || '';
  const numberRaw = primaryMobile?.number || primaryMobile?.mobileNumber || '';
  const number = String(numberRaw).trim();

  if (!number) {
    return '';
  }

  if (!countryCodeRaw || number.startsWith('+')) {
    return number;
  }

  const normalizedCountryCode = String(countryCodeRaw).replace(/\s+/g, '').replace(/^\+/, '');
  const normalizedNumber = number.replace(/\s+/g, '');

  if (normalizedNumber.startsWith(normalizedCountryCode)) {
    return `+${normalizedNumber}`;
  }

  return `${number}`;
}

/**
 * Extracts primary email from email array
 * @param emails - Array of email objects
 * @returns Primary email address or empty
 */
function extractEmail(emails: any[]): string {
  if (!Array.isArray(emails) || emails.length === 0) return '';
  
  // Find primary email or use first available
  const primaryEmail = emails.find(email => 
    email.isPrimary || email.purpose === 'standard'
  ) || emails[0];
  
  const emailAddress = primaryEmail?.emailAddress || primaryEmail?.address || '';
  return formatContactEmail(emailAddress);
}