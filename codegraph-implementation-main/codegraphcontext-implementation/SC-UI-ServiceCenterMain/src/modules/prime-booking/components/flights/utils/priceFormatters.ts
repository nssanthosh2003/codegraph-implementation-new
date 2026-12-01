import { formatCurrency } from '@/common/lib/currency-formatting';
import { Connection } from '../models/FlightResultLists/flightData.models';
import { getCabinColumns } from './index';
import { resolvePromoState } from './promo-utils';

/**
 * Check if a price falls within the selected range
 */
export const isPriceInRange = (price: number, selectedPriceRange?: string): boolean => {
  if (!selectedPriceRange) return true;

  const rangeParts = selectedPriceRange.split('-');
  if (rangeParts.length !== 2) return true;

  const minPrice = parseFloat(rangeParts[0]);
  const maxPrice = parseFloat(rangeParts[1]);

  if (isNaN(minPrice) || isNaN(maxPrice)) return true;

  return price >= minPrice && price <= maxPrice;
};

/**
 * Extract currency symbol and amount from formatted price
 */
export const extractCurrencySymbolAndAmount = (amount: number, code: string) => {
  if (!code) return { symbol: '', amount: '' };
  const formatted = formatCurrency(amount, code);
  const spaceIdx = formatted.indexOf('\u00A0');
  if (spaceIdx === -1) return { symbol: '', amount: formatted };
  return { symbol: formatted.slice(0, spaceIdx), amount: formatted.slice(spaceIdx + 1) };
};

/**
 * Format prices with currency for display
 */
export const formatPricesWithCurrency = (
  connection: Connection,
  flightIndex: number,
  prices: string[],
  selectedPriceRange?: string,
  selectedFareType?: string[]
) => {
  if (!connection?.response?.[flightIndex]) return [];

  const flight = connection.response[flightIndex];
  const allCabinColumns = getCabinColumns(connection);

  return allCabinColumns.map((cabinClass, index) => {
    const cabin = flight?.cabins?.find(c => c.cabinClass === cabinClass);

    if (!cabin?.flightSKUs || cabin.flightSKUs.length === 0) {
      return { symbol: '', amount: '', rawPrice: prices[index] || '', isInRange: true };
    }

    // Filter by fare type first if specified
    let candidateSKUs = (selectedFareType && selectedFareType.length > 0)
      ? cabin.flightSKUs.filter(sku => selectedFareType.includes(sku.SKUName))
      : cabin.flightSKUs;

    // If fare type filter yields no results for this cabin, show '-'
    if (selectedFareType && selectedFareType.length > 0 && candidateSKUs.length === 0) {
      return { symbol: '', amount: '-', rawPrice: '-', isInRange: false };
    }

    let selectedSKU = candidateSKUs.reduce((lowest, current) => {
      const lowestPrice = lowest?.prices?.totalPrices?.[0]?.totalFare ?? Infinity;
      const currentPrice = current?.prices?.totalPrices?.[0]?.totalFare ?? Infinity;
      return currentPrice < lowestPrice ? current : lowest;
    });

    if (selectedPriceRange) {
      const skusInRange = candidateSKUs.filter(sku => {
        const totalPrice = sku?.prices?.totalPrices?.[0];
        if (totalPrice?.totalFare) {
          return isPriceInRange(totalPrice.totalFare, selectedPriceRange);
        }
        return false;
      });

      if (skusInRange.length > 0) {
        selectedSKU = skusInRange.reduce((lowest, current) => {
          const lowestPrice = lowest?.prices?.totalPrices?.[0]?.totalFare || Infinity;
          const currentPrice = current?.prices?.totalPrices?.[0]?.totalFare || Infinity;
          return currentPrice < lowestPrice ? current : lowest;
        });
      } else {
        return { symbol: '', amount: '-', rawPrice: '-', isInRange: false };
      }
    }

    const totalPrice = selectedSKU?.prices?.totalPrices?.[0];

    if (!totalPrice?.totalFare || !totalPrice?.curCode) {
      return { symbol: '', amount: '', rawPrice: prices[index] || '', isInRange: true };
    }

    const promoState = resolvePromoState({
      totalPrice,
      promoCode: connection.searchParams?.promoCode,
      discountCatalog: connection.dataLists?.discount,
    });

    const { symbol, amount } = extractCurrencySymbolAndAmount(totalPrice.totalFare, totalPrice.curCode);
    const originalFare = totalPrice.originalPrice;
    const hasDiscount = originalFare && originalFare > totalPrice.totalFare;
    const originalFormatted = hasDiscount
      ? extractCurrencySymbolAndAmount(originalFare, totalPrice.curCode)
      : null;

    return {
      symbol,
      amount,
      rawPrice: prices[index] || '',
      currencyCode: totalPrice.curCode,
      isInRange: true,
      originalSymbol: originalFormatted?.symbol ?? null,
      originalAmount: originalFormatted?.amount ?? null,
      hasDiscount: !!hasDiscount,
      promoApplied: promoState.promoApplied,
      promoName: promoState.promoName,
      promoReasonCode: promoState.reasonCode,
    };
  });
};

/**
 * Check if cabin has lowest fare indication
 */
export const hasLowestFareIndication = (
  connection: Connection,
  flightIndex: number,
  cabinIndex: number
): { hasLowest: boolean; currencySymbol: string } => {
  if (!connection?.response?.[flightIndex]) return { hasLowest: false, currencySymbol: '' };

  const flight = connection.response[flightIndex];
  const allCabinColumns = getCabinColumns(connection);
  const cabinClass = allCabinColumns[cabinIndex];

  const cabin = flight?.cabins?.find(c => c.cabinClass === cabinClass);

  const hasLowest = cabin?.flightSKUs?.some(sku =>
    sku.lowestFairIndication === true || (sku as any).lowestFareIndication === true
  ) || false;

  const currencyCode = cabin?.flightSKUs?.[0]?.prices?.totalPrices?.[0]?.curCode || '';
  const currencySymbol = currencyCode || '';

  return { hasLowest, currencySymbol };
};
