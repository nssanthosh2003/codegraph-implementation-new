/**
 * Format Resolver Utilities
 * 
 * Centralized formatting functions for consistent data display.
 * Handles duration, names, locations, and other formatting needs.
 */

import { PASSENGER_TITLE_CONFIG } from '../config/mappingConfig';
import { formatOrderHeaderDateTime } from '../../utils/orderConfirmationUtils';

/**
 * Formats duration from seconds to readable string
 * @param durationInSeconds - Duration in seconds
 * @returns Formatted string like "2h 30m"
 */
export function formatDuration(durationInSeconds: number): string {
  if (!durationInSeconds) return '';
  
  const hours = Math.floor(durationInSeconds / 3600);
  const minutes = Math.floor((durationInSeconds % 3600) / 60);
  
  return `${hours}h ${minutes}m`;
}

/**
 * Formats city name to proper case (capitalize first letter of each word)
 * @param cityName - Raw city name
 * @returns Properly formatted city name
 */
export function formatCityName(cityName: string): string {
  if (!cityName) return '';
  
  return cityName
    .toLowerCase()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Formats passenger title using configuration
 * @param title - Raw title from API
 * @returns Formatted title with proper punctuation
 */
export function formatPassengerTitle(title: string): string {
  if (!title) return '';
  
  const upperTitle = title.toUpperCase();
  return PASSENGER_TITLE_CONFIG[upperTitle] || title;
}

/**
 * Formats contact name to proper case with title handling
 * @param name - Full contact name
 * @returns Formatted contact name
 */
export function formatContactName(name: string): string {
  if (!name) return '';
  
  const titles = ['mr', 'mrs', 'ms', 'miss', 'dr', 'prof'];
  
  return name
    .toLowerCase()
    .split(' ')
    .map(part => {
      const formattedPart = part.charAt(0).toUpperCase() + part.slice(1).toLowerCase();
      if (titles.includes(part.toLowerCase())) {
        return formattedPart + '.';
      }
      return formattedPart;
    })
    .join(' ');
}

/**
 * Formats email to lowercase
 * @param email - Raw email address
 * @returns Lowercase formatted email
 */
export function formatContactEmail(email: string): string {
  return email.toLowerCase();
}

/**
 * Formats location display: "Airport Name, Country Name, TX" or "Airport Name, Country Name"
 * @param airportName - Airport name
 * @param countryName - Country name
 * @param terminal - Optional terminal number
 * @returns Formatted location string
 */
export function formatLocationDisplay(airportName: string, countryName: string, terminal?: number): string {
  const parts = [airportName, countryName].filter(Boolean);
  const locationStr = parts.join(', ');
  if (terminal) {
    return `${locationStr}, T${terminal}`;
  }
  return locationStr;
}

/**
 * Formats payment deadline for sidebar display
 * @param paymentDeadline - ISO date string or null
 * @returns Formatted deadline or empty string
 */
export function formatPaymentDeadline(paymentDeadline: string | null | undefined): string {
  return formatOrderHeaderDateTime(paymentDeadline);
}

/**
 * Generic text formatter for proper case
 * @param text - Text to format
 * @returns Text in proper case
 */
export function formatProperCase(text: string): string {
  if (!text) return '';
  
  return text
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

/**
 * Formats currency amount with proper decimal places
 * @param amount - Numeric amount
 * @param currencyCode - Currency code (USD, EUR, etc.)
 * @returns Formatted currency string
 */
export function formatCurrencyAmount(amount: number, currencyCode: string): string {
  if (typeof amount !== 'number') return '0.00';
  
  const decimalPlaces = currencyCode === 'JPY' ? 0 : 2;
  return amount.toFixed(decimalPlaces);
}