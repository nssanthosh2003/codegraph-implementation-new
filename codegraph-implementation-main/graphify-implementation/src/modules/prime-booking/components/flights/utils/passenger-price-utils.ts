import {
  Connection,
  FlightOption,
  FlightSKU,
  SKUUnitPrice,
} from "../models/FlightResultLists/flightData.models";
import { formatCurrency } from "@/common/lib/currency-formatting";
import { FLIGHT_CONSTANTS } from "../constants/flightResultConstants";

export interface PassengerPriceRange {
  passengerId: string;
  displayName: string;
  count: number;
  minPrice: number;
  maxPrice: number;
  currencyCode: string;
  formattedPriceRange: string;
}

/**
 * Calculate price ranges for passengers based on cabin class and flight data from unitPrices
 */
export function calculatePassengerPriceRangesFromUnitPrices(
  connection: Connection,
  flightIndex: number,
  cabinIndex: number,
): PassengerPriceRange[] {
  if (!connection?.response?.[flightIndex]?.cabins?.[cabinIndex]) {
    return [];
  }

  const flight = connection.response[flightIndex];
  const cabin = flight.cabins[cabinIndex];
  const priceRanges: PassengerPriceRange[] = [];
  const passengerPriceMap: { [passengerId: string]: number[] } = {};

  // Extract all unit prices for this cabin and group by passenger ID
  cabin.flightSKUs?.forEach((sku: FlightSKU) => {
    if (sku?.prices?.unitPrices) {
      sku.prices.unitPrices.forEach((unitPrice: SKUUnitPrice) => {
        if (unitPrice?.passengers) {
          unitPrice.passengers.forEach((pax: any) => {
            const passengerId = pax?.passengersTypes;
            if (passengerId && unitPrice.totalFare) {
              if (!passengerPriceMap[passengerId]) {
                passengerPriceMap[passengerId] = [];
              }
              passengerPriceMap[passengerId].push(unitPrice.totalFare);
            }
          });
        }
      });
    }
  });

  // Calculate min/max for each passenger type
  Object.keys(passengerPriceMap).forEach((passengerId) => {
    const prices = passengerPriceMap[passengerId];
    if (prices.length > 0) {
      const minPrice = Math.min(...prices);
      const maxPrice = Math.max(...prices);

      // Get currency from first available unit price for this passenger
      let currencyCode = "USD"; // default fallback
      cabin.flightSKUs?.forEach((sku: FlightSKU) => {
        if (sku?.prices?.unitPrices) {
          const unitPriceWithCurrency = sku.prices.unitPrices.find(
            (up: SKUUnitPrice) =>
              up?.passengers?.some(
                (pax: any) => pax?.passengersTypes === passengerId,
              ) && up.curCode,
          );
          if (unitPriceWithCurrency?.curCode) {
            currencyCode = unitPriceWithCurrency.curCode;
          }
        }
      });

      const formatWithSymbol = (amount: number) => formatCurrency(amount, currencyCode);

      const formattedMin = formatWithSymbol(minPrice);
      const formattedMax = formatWithSymbol(maxPrice);
      const formattedRange =
        minPrice === maxPrice
          ? formattedMin
          : `${formattedMin} - ${formattedMax}`;

      priceRanges.push({
        passengerId,
        displayName: formatPassengerDisplayName(passengerId),
        count: 1, // Always show as 1x for unique passenger types
        minPrice,
        maxPrice,
        currencyCode,
        formattedPriceRange: formattedRange,
      });
    }
  });
  return priceRanges;
}

/**
 * Format passenger code for display (e.g., 'ADT' -> 'Adult', 'CHD' -> 'Child')
 */
function formatPassengerDisplayName(passengerCode: string): string {
  return FLIGHT_CONSTANTS.PASSENGER_TYPE_LABELS[passengerCode as keyof typeof FLIGHT_CONSTANTS.PASSENGER_TYPE_LABELS] || passengerCode;
}

/**
 * Get all passenger price ranges for a specific flight and cabin combination from unitPrices
 */
export function getPassengerPriceRangesFromUnitPrices(
  connection: Connection,
  flightIndex: number,
  cabinIndex: number,
): PassengerPriceRange[] {
  return calculatePassengerPriceRangesFromUnitPrices(
    connection,
    flightIndex,
    cabinIndex,
  );
}
