/**
 * Price Processing Functions
 * All price calculations and transformations
 */
import {
  SKUPrices,
  SKUUnitPrice,
  SKUTotalPrice,
  PriceAmount,
  FlightSKU,
  PaxId,
} from "../models/FlightResultLists/flightData.models";
import {
  SkuPrices,
  SkuUnitPrice,
  SkuTotalPrice,
  TaxSummary,
  Scalars,
} from "../models/services/flights.models";

/**
 * Maps SKU prices with passenger data lookup
 */
export function mapSKUPrices(
  prices: SkuPrices | undefined,
  dataLists: Scalars["DataListsJson"]["output"],
): SKUPrices {
  return {
    unitPrices: prices?.unitPrices
      ? mapUnitPrices(prices.unitPrices, dataLists)
      : [],
    totalPrices: prices?.totalPrices ? mapTotalPrices(prices.totalPrices, dataLists) : [],
  };
}

/**
 * Maps unit prices with passenger type lookup
 */
export function mapUnitPrices(
  unitPrices: SkuUnitPrice[],
  dataLists: Scalars["DataListsJson"]["output"],
): SKUUnitPrice[] {
  if (!unitPrices) return [];

  return unitPrices.map((unitPrice) => {
    const passengers = mapPassengerIds(unitPrice.paxID, dataLists);

    return {
      passengers,
      baseFare: unitPrice.prices?.baseAmount || 0,
      curCode: unitPrice.prices?.curCode || "",
      discount: unitPrice.prices?.discount?.discountCode || "",
      taxes: mapTaxes(unitPrice.prices?.taxSummary),
      totalFare: unitPrice.prices?.totalAmount || 0,
    };
  });
}

/**
 * Maps passenger IDs to passenger types
 */
function mapPassengerIds(
  paxIDs: (string | null)[],
  dataLists: Scalars["DataListsJson"]["output"],
): PaxId[] {
  if (!paxIDs || !dataLists?.anonymousTraveler) return [];

  const uniqueTypes = new Set<string>();

  paxIDs.forEach((paxId) => {
    if (paxId) {
      const passenger = dataLists.anonymousTraveler?.[paxId];
      if (passenger?.passengerTypeCode) {
        uniqueTypes.add(passenger.passengerTypeCode);
      }
    }
  });

  return Array.from(uniqueTypes).map((type) => ({
    passengersTypes: type,
  }));
}

/**
 * Maps total prices with proper totalamount and discount separation
 */
export function mapTotalPrices(totalPrices: SkuTotalPrice[], dataLists?: Scalars["DataListsJson"]["output"]): SKUTotalPrice[] {
  if (!totalPrices) return [];

  return totalPrices.map((totalPrice) => {
    const originalPrice =
      totalPrice.discount?.originalTotal || totalPrice.totalAmount;
    const finalAmount = totalPrice.totalAmount;
    const discountCode = totalPrice.discount?.discountCode || "";
    const discountReasonCode = discountCode && dataLists?.discount?.[discountCode]?.reasonCode
      ? dataLists.discount[discountCode].reasonCode
      : "";

    return {
      baseFare: totalPrice.baseAmount || 0,
      curCode: totalPrice.curCode || "",
      discount: discountCode,
      discountReasonCode,
      originalPrice: originalPrice,
      totalFare: finalAmount,
      taxes: mapTaxes(totalPrice.taxSummary),
    };
  });
}

/**
 * Maps tax summary to price amounts
 */
export function mapTaxes(taxSummary: TaxSummary[] | undefined): PriceAmount[] {
  if (!taxSummary) return [];

  return taxSummary.map((tax) => ({
    amount: tax.amount || 0,
    taxCode: tax.taxCode || "",
    taxName: tax.taxName || "",
  }));
}

/**
 * Calculates price range for cabin from FlightSKU array
 */
export function calculateCabinPriceRange(skus: FlightSKU[]): string {
  if (!skus || skus.length === 0) return "$0 - $0";

  let min = Number.MAX_VALUE;
  let max = 0;

  skus.forEach((sku) => {
    sku.prices?.totalPrices?.forEach((totalPrice) => {
      if (totalPrice.totalFare < min) min = totalPrice.totalFare;
      if (totalPrice.totalFare > max) max = totalPrice.totalFare;
    });

    sku.prices?.unitPrices?.forEach((unitPrice) => {
      if (unitPrice.totalFare < min) min = unitPrice.totalFare;
      if (unitPrice.totalFare > max) max = unitPrice.totalFare;
    });
  });

  if (min === Number.MAX_VALUE) min = 0;
  return `$${min} - $${max}`;
}
