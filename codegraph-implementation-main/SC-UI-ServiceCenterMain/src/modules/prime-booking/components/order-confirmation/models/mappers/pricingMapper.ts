/**
 * Pricing Mapper
 * 
 * Handles mapping of pricing data, fare calculations, and financial summaries.
 * Centralizes all pricing-related transformations.
 */

import type { FareSummary } from '../orderConfirmation-model';

/**
 * Maps fare summary information with comprehensive price breakdown
 * @param response - API response containing price information
 * @returns Structured fare summary object
 */
export function mapFareSummary(response: any): FareSummary {
  const price = response.price;
  
  if (!price?.totalPrices?.[0]) {
    return createEmptyFareSummary();
  }

  const totalPrice = price.totalPrices[0];
  const seatsTotal = calculateSeatsTotal(response.seats);
  const servicesTotal = calculateServicesTotal(response.services);
  
  const flightFare = parseFloat(totalPrice.base?.value || 0);
  const flightTaxes = parseFloat(totalPrice.totalTaxes?.value || 0);
  // totalFees is in unitPrices, not totalPrices - sum fees from all unit prices
  const flightFees = calculateTotalFees(price.unitPrices);
  
  // Calculate the actual total by adding all components
  const calculatedTotal = flightFare + seatsTotal.amount + servicesTotal.amount + 
                         flightTaxes + seatsTotal.taxes + servicesTotal.taxes + flightFees;
  
    
  return {
    total: calculatedTotal, // Use calculated total for consistency
    flightFare: flightFare,
    seats: seatsTotal.amount,
    services: servicesTotal.amount,
    fareTaxes: flightTaxes,
    servicesTaxes: servicesTotal.taxes,
    seatsTaxes: seatsTotal.taxes,
    additionalCharges: flightFees,
    currencyCode: totalPrice.total?.currencyCode || totalPrice.base?.currencyCode 
  };
}

/**
 * Creates an empty fare summary with default values
 * @returns Empty fare summary object
 */
function createEmptyFareSummary(): FareSummary {
  return {
    total: 0,
    flightFare: 0,
    seats: 0,
    services: 0,
    fareTaxes: 0,
    servicesTaxes: 0,
    seatsTaxes: 0,
    additionalCharges: 0,
    currencyCode: ''
  };
}

/**
 * Calculates total amount and taxes for seats
 * @param seats - Array of seat data from API
 * @returns Object with amount and taxes for seats
 */
export function calculateSeatsTotal(seats: any[]): { amount: number; taxes: number } {
  if (!Array.isArray(seats) || seats.length === 0) {
    return { amount: 0, taxes: 0 };
  }

  let totalAmount = 0;
  let totalTaxes = 0;

  seats.forEach((seatGroup: any) => {
    // Handle nested price structure from API response
    if (seatGroup.price?.totalPrices?.[0]) {
      const priceData = seatGroup.price.totalPrices[0];
      totalAmount += parseFloat(priceData.baseAmount || 0);
      totalTaxes += parseFloat(priceData.totalTaxes || 0);
    } else if (seatGroup.price?.unitPrices) {
      // Handle unitPrices structure - sum all unit prices
      seatGroup.price.unitPrices.forEach((unitPrice: any) => {
        if (unitPrice.prices?.[0]) {
          totalAmount += parseFloat(unitPrice.prices[0].baseAmount || 0);
          totalTaxes += parseFloat(unitPrice.prices[0].totalTaxes || 0);
        }
      });
    }
  });

  return {
    amount: totalAmount,
    taxes: totalTaxes
  };
}

/**
 * Calculates total fees from unit prices
 * Fees are stored in unitPrices[].prices[].totalFees, not in totalPrices
 * @param unitPrices - Array of unit price data from API
 * @returns Total fees amount
 */
export function calculateTotalFees(unitPrices: any[]): number {
  if (!Array.isArray(unitPrices) || unitPrices.length === 0) {
    return 0;
  }

  let totalFees = 0;

  unitPrices.forEach((unitPrice: any) => {
    if (unitPrice.prices && Array.isArray(unitPrice.prices)) {
      unitPrice.prices.forEach((priceItem: any) => {
        if (priceItem.totalFees?.value) {
          totalFees += parseFloat(priceItem.totalFees.value);
        }
      });
    }
  });

  return totalFees;
}

/**
 * Calculates total amount and taxes for services
 * @param services - Array of service data from API
 * @returns Object with amount and taxes for services
 */
export function calculateServicesTotal(services: any[]): { amount: number; taxes: number } {
  if (!Array.isArray(services) || services.length === 0) {
    return { amount: 0, taxes: 0 };
  }

  let totalAmount = 0;
  let totalTaxes = 0;

  services.forEach((service: any) => {
    const quantity = service.quantity || 1;
    
    // Handle nested price structure from API response
    if (service.price?.totalPrices?.[0]) {
      const priceData = service.price.totalPrices[0];
      const serviceAmount = parseFloat(priceData.baseAmount || 0);
      const serviceTaxes = parseFloat(priceData.totalTaxes || 0);
      
      totalAmount += serviceAmount * quantity;
      totalTaxes += serviceTaxes * quantity;
    } else if (service.price?.unitPrices?.[0]?.prices?.[0]) {
      // Handle unitPrices structure - only take first unitPrice to avoid duplicates
      const priceData = service.price.unitPrices[0].prices[0];
      const serviceAmount = parseFloat(priceData.baseAmount || 0);
      const serviceTaxes = parseFloat(priceData.totalTaxes || 0);
      
      totalAmount += serviceAmount * quantity;
      totalTaxes += serviceTaxes * quantity;
    }
  });

  return {
    amount: totalAmount,
    taxes: totalTaxes
  };
}

/**
 * Validates and normalizes price values
 * @param priceValue - Raw price value from API
 * @param fallback - Fallback value if invalid
 * @returns Validated numeric price
 */
export function validatePriceValue(priceValue: any, fallback: number = 0): number {
  if (priceValue === null || priceValue === undefined) {
    return fallback;
  }

  const numericValue = typeof priceValue === 'string' ? 
    parseFloat(priceValue) : 
    Number(priceValue);

  return isNaN(numericValue) ? fallback : numericValue;
}

/**
 * Calculates price breakdown percentages for display
 * @param fareSummary - Fare summary object
 * @returns Percentage breakdown of price components
 */
export function calculatePriceBreakdownPercentages(fareSummary: FareSummary): {
  flightFarePercentage: number;
  seatsPercentage: number;
  servicesPercentage: number;
  taxesPercentage: number;
  feesPercentage: number;
} {
  const total = fareSummary.total || 1; // Avoid division by zero

  return {
    flightFarePercentage: (fareSummary.flightFare / total) * 100,
    seatsPercentage: (fareSummary.seats / total) * 100,
    servicesPercentage: (fareSummary.services / total) * 100,
    taxesPercentage: ((fareSummary.fareTaxes + fareSummary.servicesTaxes + fareSummary.seatsTaxes) / total) * 100,
    feesPercentage: (fareSummary.additionalCharges / total) * 100
  };
}

/**
 * Formats price for display with currency
 * @param amount - Numeric amount
 * @param currencyCode - Currency code
 * @param locale - Locale for formatting
 * @returns Formatted price string
 */
export function formatPriceForDisplay(
  amount: number, 
  currencyCode: string = 'USD', 
  locale: string = 'en-US'
): string {
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currencyCode,
      minimumFractionDigits: currencyCode === 'JPY' ? 0 : 2,
      maximumFractionDigits: currencyCode === 'JPY' ? 0 : 2
    }).format(amount);
  } catch (error) {
    // Fallback formatting if Intl fails
    const decimalPlaces = currencyCode === 'JPY' ? 0 : 2;
    return `${currencyCode} ${amount.toFixed(decimalPlaces)}`;
  }
}