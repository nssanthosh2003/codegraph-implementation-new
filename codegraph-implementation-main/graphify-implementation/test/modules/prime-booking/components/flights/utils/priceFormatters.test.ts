// Mock dependencies to avoid Apollo client issues
jest.mock('@/modules/prime-booking/components/flights/utils', () => ({
  getCabinColumns: jest.fn((connection) => {
    if (!connection?.response?.[0]?.cabins) return [];
    return connection.response[0].cabins.map((c: any) => c.cabinClass);
  })
}));

// Mock formatCurrency
jest.mock('@/common/lib/currency-formatting', () => ({
  formatCurrency: (amount: number, code: string) => {
    if (code === 'USD') return `$\u00A0${amount.toFixed(2)}`;
    if (code === 'EUR') return `€\u00A0${amount.toFixed(2)}`;
    if (code === 'GBP') return `£\u00A0${amount.toFixed(2)}`;
    return `${amount.toFixed(2)}`;
  }
}));

import {
  isPriceInRange,
  extractCurrencySymbolAndAmount,
  formatPricesWithCurrency,
  hasLowestFareIndication
} from '@/modules/prime-booking/components/flights/utils/priceFormatters';

describe('priceFormatters', () => {
  describe('isPriceInRange', () => {
    it('should return true when no price range is selected', () => {
      expect(isPriceInRange(100)).toBe(true);
      expect(isPriceInRange(500, undefined)).toBe(true);
    });

    it('should return true when price is within range', () => {
      expect(isPriceInRange(150, '100-200')).toBe(true);
      expect(isPriceInRange(100, '100-200')).toBe(true);
      expect(isPriceInRange(200, '100-200')).toBe(true);
    });

    it('should return false when price is outside range', () => {
      expect(isPriceInRange(50, '100-200')).toBe(false);
      expect(isPriceInRange(250, '100-200')).toBe(false);
    });

    it('should handle invalid range format', () => {
      expect(isPriceInRange(150, 'invalid')).toBe(true);
      expect(isPriceInRange(150, '100')).toBe(true);
      expect(isPriceInRange(150, '')).toBe(true);
    });

    it('should handle NaN values in range', () => {
      expect(isPriceInRange(150, 'abc-def')).toBe(true);
      expect(isPriceInRange(150, '100-xyz')).toBe(true);
    });

    it('should handle decimal prices', () => {
      expect(isPriceInRange(150.50, '100.00-200.00')).toBe(true);
      expect(isPriceInRange(99.99, '100.00-200.00')).toBe(false);
    });
  });

  describe('extractCurrencySymbolAndAmount', () => {
    it('should extract USD currency and amount', () => {
      const result = extractCurrencySymbolAndAmount(100, 'USD');
      expect(result.symbol).toBe('$');
      expect(result.amount).toBe('100.00');
    });

    it('should extract EUR currency and amount', () => {
      const result = extractCurrencySymbolAndAmount(250, 'EUR');
      expect(result.symbol).toBe('€');
      expect(result.amount).toBe('250.00');
    });

    it('should extract GBP currency and amount', () => {
      const result = extractCurrencySymbolAndAmount(500, 'GBP');
      expect(result.symbol).toBe('£');
      expect(result.amount).toBe('500.00');
    });

    it('should handle empty currency code', () => {
      const result = extractCurrencySymbolAndAmount(100, '');
      expect(result.symbol).toBe('');
      expect(result.amount).toBe('');
    });

    it('should handle decimal amounts', () => {
      const result = extractCurrencySymbolAndAmount(99.99, 'USD');
      expect(result.symbol).toBe('$');
      expect(result.amount).toBe('99.99');
    });

    it('should keep the formatted amount when the formatter has no separator', () => {
      expect(extractCurrencySymbolAndAmount(25, 'CAD')).toEqual({
        symbol: '',
        amount: '25.00',
      });
    });
  });

  describe('formatPricesWithCurrency', () => {
    const mockConnection = {
      response: [
        {
          cabins: [
            {
              cabinClass: 'Economy',
              flightSKUs: [
                {
                  prices: {
                    totalPrices: [
                      {
                        totalFare: 100,
                        curCode: 'USD'
                      }
                    ]
                  }
                }
              ]
            }
          ]
        }
      ]
    };

    it('should format prices with currency', () => {
      const result = formatPricesWithCurrency(
        mockConnection as any,
        0,
        ['100'],
        undefined
      );

      expect(result).toHaveLength(1);
      expect(result[0].symbol).toBe('$');
      expect(result[0].amount).toBe('100.00');
      expect(result[0].isInRange).toBe(true);
    });

    it('should return empty array for invalid connection', () => {
      const result = formatPricesWithCurrency(
        null as any,
        0,
        [],
        undefined
      );

      expect(result).toEqual([]);
    });

    it('should handle missing flight index', () => {
      const result = formatPricesWithCurrency(
        mockConnection as any,
        999,
        [],
        undefined
      );

      expect(result).toEqual([]);
    });

    it('should filter by price range', () => {
      const connectionWithRange = {
        response: [
          {
            cabins: [
              {
                cabinClass: 'Economy',
                flightSKUs: [
                  {
                    prices: {
                      totalPrices: [
                        {
                          totalFare: 50,
                          curCode: 'USD'
                        }
                      ]
                    }
                  }
                ]
              }
            ]
          }
        ]
      };

      const result = formatPricesWithCurrency(
        connectionWithRange as any,
        0,
        ['50'],
        '100-200'
      );

      expect(result[0].amount).toBe('-');
      expect(result[0].isInRange).toBe(false);
    });

    it('should return the raw price when a cabin has no SKUs', () => {
      const connection = {
        response: [{ cabins: [{ cabinClass: 'Economy', flightSKUs: [] }] }],
      };

      expect(formatPricesWithCurrency(connection as any, 0, ['N/A']))
        .toEqual([{ symbol: '', amount: '', rawPrice: 'N/A', isInRange: true }]);
    });

    it('should choose the lowest priced SKU', () => {
      const connection = {
        response: [{ cabins: [{ cabinClass: 'Economy', flightSKUs: [
          { SKUName: 'Flex', prices: { totalPrices: [{ totalFare: 300, curCode: 'USD' }] } },
          { SKUName: 'Basic', prices: { totalPrices: [{ totalFare: 125, curCode: 'USD' }] } },
        ] }] }],
      };

      const [result] = formatPricesWithCurrency(connection as any, 0, ['display']);

      expect(result).toMatchObject({ symbol: '$', amount: '125.00', rawPrice: 'display' });
    });

    it('should filter SKUs by fare type', () => {
      const connection = {
        response: [{ cabins: [{ cabinClass: 'Economy', flightSKUs: [
          { SKUName: 'Basic', prices: { totalPrices: [{ totalFare: 100, curCode: 'USD' }] } },
          { SKUName: 'Flex', prices: { totalPrices: [{ totalFare: 250, curCode: 'USD' }] } },
        ] }] }],
      };

      expect(formatPricesWithCurrency(connection as any, 0, [], undefined, 'Flex')[0].amount)
        .toBe('250.00');
      expect(formatPricesWithCurrency(connection as any, 0, [], undefined, 'First')[0])
        .toMatchObject({ amount: '-', rawPrice: '-', isInRange: false });
    });

    it('should choose the lowest SKU inside the selected range', () => {
      const connection = {
        response: [{ cabins: [{ cabinClass: 'Economy', flightSKUs: [
          { SKUName: 'One', prices: { totalPrices: [{ totalFare: 180, curCode: 'USD' }] } },
          { SKUName: 'Two', prices: { totalPrices: [{ totalFare: 140, curCode: 'USD' }] } },
          { SKUName: 'Missing', prices: { totalPrices: [] } },
        ] }] }],
      };

      expect(formatPricesWithCurrency(connection as any, 0, [], '120-200')[0].amount)
        .toBe('140.00');
    });

    it('should use the raw price when total fare or currency is missing', () => {
      const missingFare = {
        response: [{ cabins: [{ cabinClass: 'Economy', flightSKUs: [
          { prices: { totalPrices: [{ curCode: 'USD' }] } },
        ] }] }],
      };
      const missingCurrency = {
        response: [{ cabins: [{ cabinClass: 'Economy', flightSKUs: [
          { prices: { totalPrices: [{ totalFare: 100 }] } },
        ] }] }],
      };

      expect(formatPricesWithCurrency(missingFare as any, 0, ['fallback'])[0].rawPrice)
        .toBe('fallback');
      expect(formatPricesWithCurrency(missingCurrency as any, 0, ['fallback'])[0].amount)
        .toBe('');
    });
  });

  describe('hasLowestFareIndication', () => {
    it('should return true when SKU has lowest fare indication', () => {
      const connection = {
        response: [
          {
            cabins: [
              {
                cabinClass: 'Economy',
                flightSKUs: [
                  {
                    lowestFairIndication: true,
                    prices: {
                      totalPrices: [
                        {
                          curCode: 'USD'
                        }
                      ]
                    }
                  }
                ]
              }
            ]
          }
        ]
      };

      const result = hasLowestFareIndication(connection as any, 0, 0);

      expect(result.hasLowest).toBe(true);
      expect(result.currencySymbol).toBe('USD');
    });

    it('should return false when no lowest fare indication', () => {
      const connection = {
        response: [
          {
            cabins: [
              {
                cabinClass: 'Economy',
                flightSKUs: [
                  {
                    lowestFairIndication: false,
                    prices: {
                      totalPrices: [
                        {
                          curCode: 'USD'
                        }
                      ]
                    }
                  }
                ]
              }
            ]
          }
        ]
      };

      const result = hasLowestFareIndication(connection as any, 0, 0);

      expect(result.hasLowest).toBe(false);
    });

    it('should handle invalid connection', () => {
      const result = hasLowestFareIndication(null as any, 0, 0);

      expect(result.hasLowest).toBe(false);
      expect(result.currencySymbol).toBe('');
    });

    it('should handle missing cabin', () => {
      const connection = {
        response: [
          {
            cabins: []
          }
        ]
      };

      const result = hasLowestFareIndication(connection as any, 0, 0);

      expect(result.hasLowest).toBe(false);
      expect(result.currencySymbol).toBe('');
    });

    it('should support the corrected lowestFareIndication property', () => {
      const connection = {
        response: [{ cabins: [{ cabinClass: 'Economy', flightSKUs: [{
          lowestFareIndication: true,
          prices: { totalPrices: [{ curCode: 'EUR' }] },
        }] }] }],
      };

      expect(hasLowestFareIndication(connection as any, 0, 0)).toEqual({
        hasLowest: true,
        currencySymbol: 'EUR',
      });
    });
  });
});
