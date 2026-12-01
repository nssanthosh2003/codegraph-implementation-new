import {
  isReplacingSelection,
  formatSkuPrice,
  updateConnectionWithSelection,
  prepareConnectionsForCart
} from '@/modules/prime-booking/components/flights/utils/farecardHelpers';

// Mock formatCurrency
jest.mock('@/common/lib/currency-formatting', () => ({
  formatCurrency: (amount: number, code: string) => {
    if (code === 'USD') return `$${amount.toFixed(2)}`;
    if (code === 'EUR') return `€${amount.toFixed(2)}`;
    return `${amount.toFixed(2)}`;
  }
}));

// Mock getConnections function
jest.mock('@/modules/prime-booking/components/flights/models/FlightResultLists/flightData.models', () => ({
  getConnections: jest.fn(() => [])
}));

describe('farecardHelpers', () => {
  describe('isReplacingSelection', () => {
    const mockGetConnections = jest.fn();

    beforeEach(() => {
      mockGetConnections.mockClear();
    });

    it('should return true when local connection has selection', () => {
      const connection = {
        origin: 'DEL',
        destination: 'LHR',
        selectedFlightId: [{ FlightIdSlected: 'SKU123' }]
      };

      mockGetConnections.mockReturnValue([]);

      const result = isReplacingSelection(
        connection as any,
        [connection] as any,
        0,
        mockGetConnections
      );

      expect(result).toBe(true);
    });

    it('should return true when global connection has selection', () => {
      const connection = {
        origin: 'DEL',
        destination: 'LHR',
        selectedFlightId: []
      };

      const globalConnection = {
        origin: 'DEL',
        destination: 'LHR',
        farecard: { selected: true }
      };

      mockGetConnections.mockReturnValue([globalConnection]);

      const result = isReplacingSelection(
        connection as any,
        [connection] as any,
        0,
        mockGetConnections
      );

      expect(result).toBe(true);
    });

    it('should return false when no selection exists', () => {
      const connection = {
        origin: 'DEL',
        destination: 'LHR',
        selectedFlightId: []
      };

      mockGetConnections.mockReturnValue([]);

      const result = isReplacingSelection(
        connection as any,
        [connection] as any,
        0,
        mockGetConnections
      );

      expect(result).toBe(false);
    });

    it('should handle undefined connections', () => {
      const connection = {
        origin: 'DEL',
        destination: 'LHR',
        selectedFlightId: []
      };

      mockGetConnections.mockReturnValue([]);

      const result = isReplacingSelection(
        connection as any,
        undefined,
        0,
        mockGetConnections
      );

      expect(result).toBe(false);
    });
  });

  describe('formatSkuPrice', () => {
    it('should format SKU price with currency', () => {
      const sku = {
        prices: {
          totalPrices: [
            {
              totalFare: 100,
              curCode: 'USD'
            }
          ]
        }
      };

      const result = formatSkuPrice(sku);

      expect(result.totalFormatted.symbol).toBe('$');
      expect(result.totalFormatted.amount).toBe('100.00');
      expect(result.hasDiscount).toBe(false);
      expect(result.currencyCode).toBe('USD');
    });

    it('should handle discount pricing', () => {
      const sku = {
        prices: {
          totalPrices: [
            {
              totalFare: 80,
              curCode: 'USD',
              originalPrice: 100
            }
          ]
        }
      };

      const result = formatSkuPrice(sku);

      expect(result.hasDiscount).toBe(true);
      expect(result.originalFormatted?.symbol).toBe('$');
      expect(result.originalFormatted?.amount).toBe('100.00');
      expect(result.totalFormatted.amount).toBe('80.00');
    });

    it('should handle missing currency code', () => {
      const sku = {
        prices: {
          totalPrices: [
            {
              totalFare: 100,
              curCode: ''
            }
          ]
        }
      };

      const result = formatSkuPrice(sku);

      expect(result.totalFormatted.symbol).toBe('');
      expect(result.totalFormatted.amount).toBe('');
      expect(result.hasDiscount).toBe(false);
    });

    it('should handle missing price data', () => {
      const sku = {};

      const result = formatSkuPrice(sku);

      expect(result.totalFormatted.symbol).toBe('');
      expect(result.totalFormatted.amount).toBe('');
      expect(result.hasDiscount).toBe(false);
    });
  });

  describe('updateConnectionWithSelection', () => {
    it('should update connection with selected SKU', () => {
      const connection = {
        response: [
          {
            cabins: [
              {
                flightSKUs: [
                  { SKUId: 'SKU1', isSelected: false },
                  { SKUId: 'SKU2', isSelected: false }
                ]
              }
            ]
          }
        ]
      };

      const selectedSKU = {
        SKUId: 'SKU2',
        cabinClass: 'Economy'
      };

      const result = updateConnectionWithSelection(
        connection as any,
        0,
        selectedSKU as any
      );

      expect(result.selectedFlightId).toEqual([{ FlightIdSlected: 'SKU2' }]);
      expect(result.response[0].isSlectedCabin).toBe('Economy');
      expect(result.response[0].cabins[0].flightSKUs[1].isSelected).toBe(true);
      expect(result.response[0].cabins[0].flightSKUs[0].isSelected).toBe(false);
    });

    it('should not modify other flights', () => {
      const connection = {
        response: [
          {
            cabins: [
              {
                flightSKUs: [{ SKUId: 'SKU1', isSelected: false }]
              }
            ]
          },
          {
            cabins: [
              {
                flightSKUs: [{ SKUId: 'SKU2', isSelected: false }]
              }
            ]
          }
        ]
      };

      const selectedSKU = {
        SKUId: 'SKU1',
        cabinClass: 'Economy'
      };

      const result = updateConnectionWithSelection(
        connection as any,
        0,
        selectedSKU as any
      );

      expect(result.response[0].cabins[0].flightSKUs[0].isSelected).toBe(true);
      expect(result.response[1].cabins[0].flightSKUs[0].isSelected).toBe(false);
    });

    it('should handle empty response', () => {
      const connection = {
        response: []
      };

      const selectedSKU = {
        SKUId: 'SKU1',
        cabinClass: 'Economy'
      };

      const result = updateConnectionWithSelection(
        connection as any,
        0,
        selectedSKU as any
      );

      expect(result.response).toEqual([]);
      expect(result.selectedFlightId).toEqual([{ FlightIdSlected: 'SKU1' }]);
    });
  });

  describe('prepareConnectionsForCart', () => {
    it('should update connection at specified index', () => {
      const baseConnections = [
        { id: 1, name: 'Connection 1' },
        { id: 2, name: 'Connection 2' },
        { id: 3, name: 'Connection 3' }
      ];

      const updatedConnection = { id: 2, name: 'Updated Connection 2' };

      const result = prepareConnectionsForCart(
        baseConnections as any,
        1,
        updatedConnection as any
      );

      expect(result).toHaveLength(3);
      expect(result[0]).toEqual({ id: 1, name: 'Connection 1' });
      expect(result[1]).toEqual({ id: 2, name: 'Updated Connection 2' });
      expect(result[2]).toEqual({ id: 3, name: 'Connection 3' });
    });

    it('should not modify other connections', () => {
      const baseConnections = [
        { id: 1, selected: false },
        { id: 2, selected: false }
      ];

      const updatedConnection = { id: 1, selected: true };

      const result = prepareConnectionsForCart(
        baseConnections as any,
        0,
        updatedConnection as any
      );

      expect(result[0].selected).toBe(true);
      expect(result[1].selected).toBe(false);
    });

    it('should handle single connection', () => {
      const baseConnections = [{ id: 1, name: 'Connection 1' }];
      const updatedConnection = { id: 1, name: 'Updated Connection 1' };

      const result = prepareConnectionsForCart(
        baseConnections as any,
        0,
        updatedConnection as any
      );

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual({ id: 1, name: 'Updated Connection 1' });
    });

    it('should handle out of bounds index', () => {
      const baseConnections = [
        { id: 1, name: 'Connection 1' },
        { id: 2, name: 'Connection 2' }
      ];

      const updatedConnection = { id: 3, name: 'Connection 3' };

      const result = prepareConnectionsForCart(
        baseConnections as any,
        5,
        updatedConnection as any
      );

      expect(result).toHaveLength(2);
      expect(result[0]).toEqual({ id: 1, name: 'Connection 1' });
      expect(result[1]).toEqual({ id: 2, name: 'Connection 2' });
    });

    it('should create new array without mutating original', () => {
      const baseConnections = [
        { id: 1, name: 'Connection 1' },
        { id: 2, name: 'Connection 2' }
      ];

      const updatedConnection = { id: 1, name: 'Updated Connection 1' };

      const result = prepareConnectionsForCart(
        baseConnections as any,
        0,
        updatedConnection as any
      );

      expect(result).not.toBe(baseConnections);
      expect(baseConnections[0]).toEqual({ id: 1, name: 'Connection 1' });
    });
  });

  describe('isReplacingSelection - Additional Cases', () => {
    const mockGetConnections = jest.fn();

    beforeEach(() => {
      mockGetConnections.mockClear();
    });

    it('should match connection by origin and destination', () => {
      const connection = {
        origin: 'JFK',
        destination: 'LAX',
        selectedFlightId: []
      };

      const globalConnections = [
        { origin: 'SFO', destination: 'NYC', farecard: {} },
        { origin: 'JFK', destination: 'LAX', farecard: { selected: true } }
      ];

      mockGetConnections.mockReturnValue(globalConnections);

      const result = isReplacingSelection(
        connection as any,
        [connection] as any,
        0,
        mockGetConnections
      );

      expect(result).toBe(true);
    });

    it('should return false when global connection has no farecard', () => {
      const connection = {
        origin: 'JFK',
        destination: 'LAX',
        selectedFlightId: []
      };

      const globalConnection = {
        origin: 'JFK',
        destination: 'LAX'
      };

      mockGetConnections.mockReturnValue([globalConnection]);

      const result = isReplacingSelection(
        connection as any,
        [connection] as any,
        0,
        mockGetConnections
      );

      expect(result).toBe(false);
    });

    it('should handle empty selectedFlightId array', () => {
      const connection = {
        origin: 'JFK',
        destination: 'LAX',
        selectedFlightId: []
      };

      mockGetConnections.mockReturnValue([]);

      const result = isReplacingSelection(
        connection as any,
        [connection] as any,
        0,
        mockGetConnections
      );

      expect(result).toBe(false);
    });

    it('should prioritize local selection over global', () => {
      const connection = {
        origin: 'JFK',
        destination: 'LAX',
        selectedFlightId: [{ FlightIdSlected: 'SKU123' }]
      };

      const globalConnection = {
        origin: 'JFK',
        destination: 'LAX',
        farecard: null
      };

      mockGetConnections.mockReturnValue([globalConnection]);

      const result = isReplacingSelection(
        connection as any,
        [connection] as any,
        0,
        mockGetConnections
      );

      expect(result).toBe(true);
    });
  });

  describe('formatSkuPrice - Additional Cases', () => {
    it('should handle EUR currency', () => {
      const sku = {
        prices: {
          totalPrices: [
            {
              totalFare: 150,
              curCode: 'EUR'
            }
          ]
        }
      };

      const result = formatSkuPrice(sku);

      expect(result.totalFormatted.symbol).toBe('€');
      expect(result.totalFormatted.amount).toBe('150.00');
      expect(result.currencyCode).toBe('EUR');
    });

    it('should not show discount when original equals total', () => {
      const sku = {
        prices: {
          totalPrices: [
            {
              totalFare: 100,
              curCode: 'USD',
              originalPrice: 100
            }
          ]
        }
      };

      const result = formatSkuPrice(sku);

      expect(result.hasDiscount).toBe(false);
      expect(result.originalFormatted).toBeNull();
    });

    it('should handle zero price', () => {
      const sku = {
        prices: {
          totalPrices: [
            {
              totalFare: 0,
              curCode: 'USD'
            }
          ]
        }
      };

      const result = formatSkuPrice(sku);

      expect(result.totalFormatted.amount).toBe('0.00');
      expect(result.hasDiscount).toBe(false);
    });

    it('should handle null prices', () => {
      const sku = {
        prices: null
      };

      const result = formatSkuPrice(sku);

      expect(result.totalFormatted.symbol).toBe('');
      expect(result.totalFormatted.amount).toBe('');
    });

    it('should handle undefined totalPrices', () => {
      const sku = {
        prices: {
          totalPrices: undefined
        }
      };

      const result = formatSkuPrice(sku);

      expect(result.totalFormatted.symbol).toBe('');
      expect(result.totalFormatted.amount).toBe('');
    });

    it('should handle empty totalPrices array', () => {
      const sku = {
        prices: {
          totalPrices: []
        }
      };

      const result = formatSkuPrice(sku);

      expect(result.totalFormatted.symbol).toBe('');
      expect(result.totalFormatted.amount).toBe('');
    });

    it('should extract currency symbol correctly', () => {
      const sku = {
        prices: {
          totalPrices: [
            {
              totalFare: 200,
              curCode: 'USD'
            }
          ]
        }
      };

      const result = formatSkuPrice(sku);

      expect(result.totalFormatted.symbol).toBe('$');
      expect(result.totalFormatted.amount).toBe('200.00');
    });

    it('should handle large amounts', () => {
      const sku = {
        prices: {
          totalPrices: [
            {
              totalFare: 10000,
              curCode: 'USD'
            }
          ]
        }
      };

      const result = formatSkuPrice(sku);

      expect(result.totalFormatted.amount).toBe('10000.00');
    });

    it('should handle decimal amounts', () => {
      const sku = {
        prices: {
          totalPrices: [
            {
              totalFare: 99.99,
              curCode: 'USD'
            }
          ]
        }
      };

      const result = formatSkuPrice(sku);

      expect(result.totalFormatted.amount).toBe('99.99');
    });
  });

  describe('updateConnectionWithSelection - Additional Cases', () => {
    it('should handle undefined response', () => {
      const connection = {
        response: undefined
      };

      const selectedSKU = {
        SKUId: 'SKU1',
        cabinClass: 'Economy'
      };

      const result = updateConnectionWithSelection(
        connection as any,
        0,
        selectedSKU as any
      );

      expect(result.response).toEqual([]);
      expect(result.selectedFlightId).toEqual([{ FlightIdSlected: 'SKU1' }]);
    });

    it('should preserve other connection properties', () => {
      const connection = {
        origin: 'JFK',
        destination: 'LAX',
        departureDate: '2024-01-01',
        response: [
          {
            cabins: [
              {
                flightSKUs: [{ SKUId: 'SKU1', isSelected: false }]
              }
            ]
          }
        ]
      };

      const selectedSKU = {
        SKUId: 'SKU1',
        cabinClass: 'Economy'
      };

      const result = updateConnectionWithSelection(
        connection as any,
        0,
        selectedSKU as any
      );

      expect(result.origin).toBe('JFK');
      expect(result.destination).toBe('LAX');
      expect(result.departureDate).toBe('2024-01-01');
    });

    it('should handle multiple cabins', () => {
      const connection = {
        response: [
          {
            cabins: [
              {
                flightSKUs: [{ SKUId: 'SKU1', isSelected: false }]
              },
              {
                flightSKUs: [{ SKUId: 'SKU2', isSelected: false }]
              }
            ]
          }
        ]
      };

      const selectedSKU = {
        SKUId: 'SKU2',
        cabinClass: 'Business'
      };

      const result = updateConnectionWithSelection(
        connection as any,
        0,
        selectedSKU as any
      );

      expect(result.response[0].cabins[0].flightSKUs[0].isSelected).toBe(false);
      expect(result.response[0].cabins[1].flightSKUs[0].isSelected).toBe(true);
    });

    it('should update isSlectedCabin correctly', () => {
      const connection = {
        response: [
          {
            cabins: [
              {
                flightSKUs: [{ SKUId: 'SKU1', isSelected: false }]
              }
            ]
          }
        ]
      };

      const selectedSKU = {
        SKUId: 'SKU1',
        cabinClass: 'Business'
      };

      const result = updateConnectionWithSelection(
        connection as any,
        0,
        selectedSKU as any
      );

      expect(result.response[0].isSlectedCabin).toBe('Business');
    });

    it('should handle multiple SKUs in same cabin', () => {
      const connection = {
        response: [
          {
            cabins: [
              {
                flightSKUs: [
                  { SKUId: 'SKU1', isSelected: false },
                  { SKUId: 'SKU2', isSelected: false },
                  { SKUId: 'SKU3', isSelected: false }
                ]
              }
            ]
          }
        ]
      };

      const selectedSKU = {
        SKUId: 'SKU2',
        cabinClass: 'Economy'
      };

      const result = updateConnectionWithSelection(
        connection as any,
        0,
        selectedSKU as any
      );

      expect(result.response[0].cabins[0].flightSKUs[0].isSelected).toBe(false);
      expect(result.response[0].cabins[0].flightSKUs[1].isSelected).toBe(true);
      expect(result.response[0].cabins[0].flightSKUs[2].isSelected).toBe(false);
    });
  });

  describe('prepareConnectionsForCart - Additional Cases', () => {
    it('should handle empty connections array', () => {
      const baseConnections: any[] = [];
      const updatedConnection = { id: 1, name: 'Connection 1' };

      const result = prepareConnectionsForCart(
        baseConnections as any,
        0,
        updatedConnection as any
      );

      expect(result).toHaveLength(0);
    });

    it('should handle negative index', () => {
      const baseConnections = [
        { id: 1, name: 'Connection 1' },
        { id: 2, name: 'Connection 2' }
      ];

      const updatedConnection = { id: 3, name: 'Connection 3' };

      const result = prepareConnectionsForCart(
        baseConnections as any,
        -1,
        updatedConnection as any
      );

      expect(result).toHaveLength(2);
      expect(result[0]).toEqual({ id: 1, name: 'Connection 1' });
      expect(result[1]).toEqual({ id: 2, name: 'Connection 2' });
    });

    it('should update first connection', () => {
      const baseConnections = [
        { id: 1, name: 'Connection 1' },
        { id: 2, name: 'Connection 2' }
      ];

      const updatedConnection = { id: 1, name: 'Updated First' };

      const result = prepareConnectionsForCart(
        baseConnections as any,
        0,
        updatedConnection as any
      );

      expect(result[0]).toEqual({ id: 1, name: 'Updated First' });
    });

    it('should update last connection', () => {
      const baseConnections = [
        { id: 1, name: 'Connection 1' },
        { id: 2, name: 'Connection 2' },
        { id: 3, name: 'Connection 3' }
      ];

      const updatedConnection = { id: 3, name: 'Updated Last' };

      const result = prepareConnectionsForCart(
        baseConnections as any,
        2,
        updatedConnection as any
      );

      expect(result[2]).toEqual({ id: 3, name: 'Updated Last' });
    });
  });
});
