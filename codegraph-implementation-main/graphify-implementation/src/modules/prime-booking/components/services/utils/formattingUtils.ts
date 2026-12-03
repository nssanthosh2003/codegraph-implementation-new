/**
 * Formatting utility functions
 */

/**
 * Format currency with a non-breaking space after the symbol
 */
export function formatCurrency(amount: number, currencyCode: string): string {
  const formatted = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currencyCode,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);
  // Insert non-breaking space after the currency symbol (e.g., $ 1,234.56)
  return formatted.replace(/^(\D+)/, '$1\u00A0');
}

/**
 * Capitalize the first letter of a string and make the rest lowercase
 */
export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}