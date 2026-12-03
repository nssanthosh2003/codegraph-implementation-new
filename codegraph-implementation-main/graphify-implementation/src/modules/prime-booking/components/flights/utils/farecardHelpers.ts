import { Connection } from '../models/FlightResultLists/flightData.models';
import { formatCurrency } from '@/common/lib/currency-formatting';

/**
 * Check if connection is replacing an existing selection
 */
export const isReplacingSelection = (
  connection: Connection,
  connections: Connection[] | undefined,
  connectionIndex: number,
  getConnections: () => Connection[]
): boolean => {
  const currentConnection = connections?.[connectionIndex] || connection;
  const globalConnections = getConnections();
  const globalConnection = globalConnections.find(
    conn => conn.origin === currentConnection.origin &&
      conn.destination === currentConnection.destination
  );

  const hasLocalSelection = currentConnection.selectedFlightId && currentConnection.selectedFlightId.length > 0;
  const hasGlobalSelection = globalConnection && (globalConnection as any).farecard;

  return hasLocalSelection || hasGlobalSelection;
};

/**
 * Format SKU price with currency symbol and amount
 */
export const formatSkuPrice = (sku: any) => {
  const totalPrice = sku?.prices?.totalPrices?.[0];
  const currencyCode = totalPrice?.curCode || '';
  const total = totalPrice?.totalFare || 0;
  const original = totalPrice?.originalPrice;

  if (!currencyCode) return { symbol: '', amount: '', hasDiscount: false };

  const getCurrencySymbolAndAmount = (amount: number, code: string) => {
    const formatted = formatCurrency(amount, code);
    const symbol = formatted.replace(/[\d\s,\.]/g, '');
    const amountStr = formatted.replace(symbol, '').trim();
    return { symbol, amount: amountStr };
  };

  const totalFormatted = getCurrencySymbolAndAmount(total, currencyCode);
  const hasDiscount = original && original > total;
  const originalFormatted = hasDiscount ? getCurrencySymbolAndAmount(original, currencyCode) : null;

  return {
    totalFormatted,
    originalFormatted,
    hasDiscount,
    currencyCode
  };
};

/**
 * Update connection with selected SKU
 */
export const updateConnectionWithSelection = (
  connection: Connection,
  flightIndex: number,
  selectedSKU: any
): Connection => {
  const updatedResponse = connection.response
    ? connection.response.map((flightOption, fi) => {
      if (fi !== flightIndex) return flightOption;
      return {
        ...flightOption,
        isSlectedCabin: selectedSKU.cabinClass,
        cabins: flightOption.cabins.map(cabin => ({
          ...cabin,
          flightSKUs: cabin.flightSKUs.map(sku => ({
            ...sku,
            isSelected: sku.SKUId === selectedSKU.SKUId
          }))
        }))
      };
    })
    : [];

  return {
    ...connection,
    response: updatedResponse,
    selectedFlightId: [{ FlightIdSlected: selectedSKU.SKUId }]
  };
};

/**
 * Prepare connections array for cart
 */
export const prepareConnectionsForCart = (
  baseConnections: Connection[],
  connectionIndex: number,
  updatedConnection: Connection
): Connection[] => {
  return baseConnections.map((conn, i) => {
    if (i === connectionIndex) {
      return updatedConnection;
    }
    return conn;
  });
};
