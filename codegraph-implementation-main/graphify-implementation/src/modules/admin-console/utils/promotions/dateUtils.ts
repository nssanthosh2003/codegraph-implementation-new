/**
 * Convert timestamp to Date object for date input fields
 */
export function convertTimestampToDate(timestamp: string | number | null | undefined): string {
  if (!timestamp) return '';
  
  const date = new Date(Number(timestamp));
  return date.toISOString().split('T')[0]; // Return YYYY-MM-DD format
}

/**
 * Convert date string to backend format (YYYY-MM-DD)
 */
export function convertDateToBackend(dateString: string | null | undefined): string {
  if (!dateString) return '';
  
  // If it's already in YYYY-MM-DD format, return as is
  if (typeof dateString === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    return dateString;
  }
  
  // Otherwise, parse and format
  const date = new Date(dateString);
  return date.toISOString().split('T')[0];
}
