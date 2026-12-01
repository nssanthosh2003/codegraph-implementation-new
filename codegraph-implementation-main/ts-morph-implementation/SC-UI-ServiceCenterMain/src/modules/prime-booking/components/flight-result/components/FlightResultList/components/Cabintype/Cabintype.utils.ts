export const getCurrencySymbol = (currencyCode: string) => {
    try {
      return new Intl.NumberFormat('en', { style: 'currency', currency: currencyCode })
        .formatToParts(0)
        .find(part => part.type === 'currency')?.value || currencyCode
    } catch {
      return currencyCode
    }
  }


  export function formatPriceRange(
    min: number | null,
    max: number | null,
    currencyCode: string,
    locale: string
  ): string {
    if (min === null || max === null) return '';
  
    const getCurrencySymbol = (code: string) => {
      try {
        return new Intl.NumberFormat(locale, { style: 'currency', currency: code })
          .formatToParts(0)
          .find(part => part.type === 'currency')?.value || code;
      } catch {
        return code;
      }
    };
    const minParts = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currencyCode
    }).formatToParts(min);
  
  
    // Check if currency comes before or after the number
    const currencyIndex = minParts.findIndex(part => part.type === 'currency');
    const integerIndex = minParts.findIndex(part => part.type === 'integer');
    const currencyFirst = currencyIndex < integerIndex;
  
    const formatNumber = (value: number) => {
      return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: currencyCode
      }).formatToParts(value)
        .filter(part => part.type !== 'currency')
        .map(part => part.value)
        .join('');
    };
  
    const symbol = getCurrencySymbol(currencyCode);
  
    if (min === max) {
      if (currencyFirst) {
        return `${symbol} ${formatNumber(min)}`;
      } else {
        return `${formatNumber(min)} ${symbol}`;
      }
      // return `${symbol}${formatNumber(min)}`;
    } else {
      if (currencyFirst) {
        return `${symbol} ${formatNumber(min)} - ${formatNumber(max)}`;
      } else {
        return `${formatNumber(min)} - ${formatNumber(max)} ${symbol}`;
      }
      // return `${symbol}${formatNumber(min)} - ${formatNumber(max)}`;
    }
  }

  /**
 * Get passenger type from PAX ID using anonymousTraveler data
 * @param paxId - PAX ID (e.g., "PAX1", "PAX2")
 * @param anonymousTraveler - anonymousTraveler object from dataLists
 * @returns Passenger type code (e.g., "ADT", "CHD", "INF")
 */
export function getPassengerTypeFromPaxId(paxId: string, anonymousTraveler?: any): string {
  if (anonymousTraveler && anonymousTraveler[paxId]) {
    return anonymousTraveler[paxId].passengerTypeCode;
  }
  return paxId; // Fallback to paxId if not found
}


  
/**
 * Extract unique passenger types and their prices from flight SKUs
 * @param flightSKUs - Array of flight SKUs
 * @param cabinClass - Cabin class to filter by
 * @param anonymousTraveler - anonymousTraveler object from dataLists
 * @returns Map of passenger types to their prices
 */
export function extractPassengerTypePricing(
  flightSKUs: any[],
  cabinClass: string,
  anonymousTraveler?: any
): Map<string, number[]> {
  const passengerTypeGroups = new Map<string, number[]>();

  if (flightSKUs) {
    flightSKUs.forEach((sku: any) => {
      const isMatchingCabinClass = cabinClass === 'first' 
        ? (sku.cabinClass === "first" || sku.SKUCode === "FIRSTMERC")
        : sku.cabinClass === cabinClass;
      
      if (isMatchingCabinClass && sku.prices?.unitPrices) {
        sku.prices.unitPrices.forEach((unitPrice: any) => {
          const paxIDs = Array.isArray(unitPrice.paxID) ? unitPrice.paxID : [unitPrice.paxID];
          const totalAmount = unitPrice.prices?.totalAmount || unitPrice.prices?.baseAmount || unitPrice.prices?.totalFair;
          
          if (totalAmount && !isNaN(totalAmount)) {
            paxIDs.forEach((paxId: string) => {
              const passengerType = getPassengerTypeFromPaxId(paxId, anonymousTraveler);
              if (!passengerTypeGroups.has(passengerType)) {
                passengerTypeGroups.set(passengerType, []);
              }
              if (!passengerTypeGroups.get(passengerType)!.includes(totalAmount)) {
                passengerTypeGroups.get(passengerType)!.push(Number(totalAmount));
              }
            });
          }
        });
      }
    });
  }

  return passengerTypeGroups;
}

export function shouldShowSeatCount(seatCount: number): boolean {
	return seatCount < 9 && seatCount > 0;
}