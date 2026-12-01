/**
 * Price Processor Functions Tests
 * Tests for all price calculations and transformations
 */
import {
  mapSKUPrices,
  mapUnitPrices,
  mapTotalPrices,
  mapTaxes,
  calculateCabinPriceRange,
} from '@/modules/prime-booking/components/flights/utils/price-processor';
import {
  SkuPrices,
  SkuUnitPrice,
  SkuTotalPrice,
  TaxSummary,
} from '@/modules/prime-booking/components/flights/models/services/flights.models';
import { FlightSKU } from '@/modules/prime-booking/components/flights/models/FlightResultLists/flightData.models';

describe('Price Processor Functions', () => {
  describe('mapSKUPrices', () => {
    const mockDataLists = {
      anonymousTraveler: {
        'pax1': { passengerTypeCode: 'ADT' },
        'pax2': { passengerTypeCode: 'CHD' },
      }
    };

    it('should map SKU prices with unit and total prices', () => {
      const mockPrices: SkuPrices = {
        unitPrices: [
          {
            paxID: ['pax1'],
            prices: {
              baseAmount: 100,
              curCode: 'USD',
              totalAmount: 120,
              taxSummary: [
                { amount: 20, taxCode: 'YQ', taxName: 'Fuel Surcharge' }
              ]
            }
          }
        ],
        totalPrices: [
          {
            baseAmount: 200,
            curCode: 'USD',
            totalAmount: 240,
            taxSummary: [
              { amount: 40, taxCode: 'YQ', taxName: 'Fuel Surcharge' }
            ]
          }
        ]
      };

      const result = mapSKUPrices(mockPrices, mockDataLists);

      expect(result.unitPrices).toHaveLength(1);
      expect(result.totalPrices).toHaveLength(1);
      expect(result.unitPrices[0].baseFare).toBe(100);
      expect(result.totalPrices[0].baseFare).toBe(200);
    });

    it('should handle undefined prices', () => {
      const result = mapSKUPrices(undefined, mockDataLists);

      expect(result.unitPrices).toEqual([]);
      expect(result.totalPrices).toEqual([]);
    });

    it('should handle prices with no unit or total prices', () => {
      const mockPrices: SkuPrices = {};
      const result = mapSKUPrices(mockPrices, mockDataLists);

      expect(result.unitPrices).toEqual([]);
      expect(result.totalPrices).toEqual([]);
    });
  });

  describe('mapUnitPrices', () => {
    const mockDataLists = {
      anonymousTraveler: {
        'pax1': { passengerTypeCode: 'ADT' },
        'pax2': { passengerTypeCode: 'CHD' },
        'pax3': { passengerTypeCode: 'INF' }
      }
    };

    it('should map unit prices with passenger types', () => {
      const mockUnitPrices: SkuUnitPrice[] = [
        {
          paxID: ['pax1', 'pax2'],
          prices: {
            baseAmount: 150,
            curCode: 'EUR',
            totalAmount: 180,
            discount: { discountCode: 'SAVE10' },
            taxSummary: [
              { amount: 20, taxCode: 'YQ', taxName: 'Fuel Surcharge' },
              { amount: 10, taxCode: 'YR', taxName: 'Security Fee' }
            ]
          }
        }
      ];

      const result = mapUnitPrices(mockUnitPrices, mockDataLists);

      expect(result).toHaveLength(1);
      expect(result[0].baseFare).toBe(150);
      expect(result[0].curCode).toBe('EUR');
      expect(result[0].discount).toBe('SAVE10');
      expect(result[0].totalFare).toBe(180);
      expect(result[0].taxes).toHaveLength(2);
      expect(result[0].passengers).toHaveLength(2);
      expect(result[0].passengers[0].passengersTypes).toBe('ADT');
      expect(result[0].passengers[1].passengersTypes).toBe('CHD');
    });

    it('should handle undefined unit prices', () => {
      const result = mapUnitPrices(undefined as any, mockDataLists);
      expect(result).toEqual([]);
    });

    it('should handle empty unit prices array', () => {
      const result = mapUnitPrices([], mockDataLists);
      expect(result).toEqual([]);
    });

    it('should handle unit prices without prices property', () => {
      const mockUnitPrices: SkuUnitPrice[] = [
        { paxID: ['pax1'] }
      ];

      const result = mapUnitPrices(mockUnitPrices, mockDataLists);

      expect(result).toHaveLength(1);
      expect(result[0].baseFare).toBe(0);
      expect(result[0].curCode).toBe('');
      expect(result[0].discount).toBe('');
      expect(result[0].totalFare).toBe(0);
      expect(result[0].taxes).toEqual([]);
    });

    it('should handle duplicate passenger types', () => {
      const mockUnitPrices: SkuUnitPrice[] = [
        {
          paxID: ['pax1', 'pax1'], // Duplicate passenger
          prices: {
            baseAmount: 100,
            curCode: 'USD',
            totalAmount: 120
          }
        }
      ];

      const result = mapUnitPrices(mockUnitPrices, mockDataLists);

      expect(result[0].passengers).toHaveLength(1); // Should deduplicate
      expect(result[0].passengers[0].passengersTypes).toBe('ADT');
    });

    it('should handle null passenger IDs', () => {
      const mockUnitPrices: SkuUnitPrice[] = [
        {
          paxID: [null, 'pax1', null],
          prices: {
            baseAmount: 100,
            curCode: 'USD',
            totalAmount: 120
          }
        }
      ];

      const result = mapUnitPrices(mockUnitPrices, mockDataLists);

      expect(result[0].passengers).toHaveLength(1);
      expect(result[0].passengers[0].passengersTypes).toBe('ADT');
    });

    it('should handle missing passengers in data lists', () => {
      const mockUnitPrices: SkuUnitPrice[] = [
        {
          paxID: ['missing_pax'],
          prices: {
            baseAmount: 100,
            curCode: 'USD',
            totalAmount: 120
          }
        }
      ];

      const result = mapUnitPrices(mockUnitPrices, mockDataLists);

      expect(result[0].passengers).toEqual([]);
    });
  });

  describe('mapTotalPrices', () => {
    it('should map total prices with discounts', () => {
      const mockTotalPrices: SkuTotalPrice[] = [
        {
          baseAmount: 300,
          curCode: 'GBP',
          totalAmount: 350,
          discount: {
            discountCode: 'EARLY20',
            originalTotal: 400
          },
          taxSummary: [
            { amount: 30, taxCode: 'YQ', taxName: 'Fuel Surcharge' }
          ]
        }
      ];

      const result = mapTotalPrices(mockTotalPrices);

      expect(result).toHaveLength(1);
      expect(result[0].baseFare).toBe(300);
      expect(result[0].curCode).toBe('GBP');
      expect(result[0].discount).toBe('EARLY20');
      expect(result[0].originalPrice).toBe(400);
      expect(result[0].totalFare).toBe(350);
      expect(result[0].taxes).toHaveLength(1);
    });

    it('should map total prices without discounts', () => {
      const mockTotalPrices: SkuTotalPrice[] = [
        {
          baseAmount: 250,
          curCode: 'CAD',
          totalAmount: 300,
          taxSummary: [
            { amount: 25, taxCode: 'YR', taxName: 'Security Fee' }
          ]
        }
      ];

      const result = mapTotalPrices(mockTotalPrices);

      expect(result).toHaveLength(1);
      expect(result[0].baseFare).toBe(250);
      expect(result[0].curCode).toBe('CAD');
      expect(result[0].discount).toBe('');
      expect(result[0].originalPrice).toBe(300); // Should use totalAmount as original
      expect(result[0].totalFare).toBe(300);
      expect(result[0].taxes).toHaveLength(1);
    });

    it('should handle undefined total prices', () => {
      const result = mapTotalPrices(undefined as any);
      expect(result).toEqual([]);
    });

    it('should handle empty total prices array', () => {
      const result = mapTotalPrices([]);
      expect(result).toEqual([]);
    });

    it('should handle total prices with missing properties', () => {
      const mockTotalPrices: SkuTotalPrice[] = [
        { totalAmount: 100 }
      ];

      const result = mapTotalPrices(mockTotalPrices);

      expect(result).toHaveLength(1);
      expect(result[0].baseFare).toBe(0);
      expect(result[0].curCode).toBe('');
      expect(result[0].discount).toBe('');
      expect(result[0].originalPrice).toBe(100);
      expect(result[0].totalFare).toBe(100);
      expect(result[0].taxes).toEqual([]);
    });
  });

  describe('mapTaxes', () => {
    it('should map tax summary to price amounts', () => {
      const mockTaxSummary: TaxSummary[] = [
        { amount: 25, taxCode: 'YQ', taxName: 'Fuel Surcharge' },
        { amount: 15, taxCode: 'YR', taxName: 'Security Fee' },
        { amount: 10, taxCode: 'XF', taxName: 'Passenger Facility Charge' }
      ];

      const result = mapTaxes(mockTaxSummary);

      expect(result).toHaveLength(3);
      expect(result[0].amount).toBe(25);
      expect(result[0].taxCode).toBe('YQ');
      expect(result[0].taxName).toBe('Fuel Surcharge');
      expect(result[1].amount).toBe(15);
      expect(result[1].taxCode).toBe('YR');
      expect(result[1].taxName).toBe('Security Fee');
      expect(result[2].amount).toBe(10);
      expect(result[2].taxCode).toBe('XF');
      expect(result[2].taxName).toBe('Passenger Facility Charge');
    });

    it('should handle undefined tax summary', () => {
      const result = mapTaxes(undefined);
      expect(result).toEqual([]);
    });

    it('should handle empty tax summary array', () => {
      const result = mapTaxes([]);
      expect(result).toEqual([]);
    });

    it('should handle tax summary with missing properties', () => {
      const mockTaxSummary: TaxSummary[] = [
        {},
        { amount: 20 },
        { taxCode: 'YQ' },
        { taxName: 'Fuel Surcharge' }
      ];

      const result = mapTaxes(mockTaxSummary);

      expect(result).toHaveLength(4);
      expect(result[0].amount).toBe(0);
      expect(result[0].taxCode).toBe('');
      expect(result[0].taxName).toBe('');
      expect(result[1].amount).toBe(20);
      expect(result[1].taxCode).toBe('');
      expect(result[1].taxName).toBe('');
    });
  });

  describe('calculateCabinPriceRange', () => {
    it('should calculate price range from flight SKUs', () => {
      const mockSKUs: FlightSKU[] = [
        {
          id: 'sku1',
          cabinClass: 'Economy',
          prices: {
            unitPrices: [
              { totalFare: 150, baseFare: 100, curCode: 'USD', passengers: [], taxes: [], discount: '' }
            ],
            totalPrices: [
              { totalFare: 300, baseFare: 250, curCode: 'USD', taxes: [], discount: '', originalPrice: 300 }
            ]
          }
        } as FlightSKU,
        {
          id: 'sku2',
          cabinClass: 'Business',
          prices: {
            unitPrices: [
              { totalFare: 500, baseFare: 400, curCode: 'USD', passengers: [], taxes: [], discount: '' }
            ],
            totalPrices: [
              { totalFare: 800, baseFare: 700, curCode: 'USD', taxes: [], discount: '', originalPrice: 800 }
            ]
          }
        } as FlightSKU
      ];

      const result = calculateCabinPriceRange(mockSKUs);
      expect(result).toBe('$150 - $800');
    });

    it('should handle empty SKUs array', () => {
      const result = calculateCabinPriceRange([]);
      expect(result).toBe('$0 - $0');
    });

    it('should handle undefined SKUs', () => {
      const result = calculateCabinPriceRange(undefined as any);
      expect(result).toBe('$0 - $0');
    });

    it('should handle SKUs with no prices', () => {
      const mockSKUs: FlightSKU[] = [
        {
          id: 'sku1',
          cabinClass: 'Economy'
        } as FlightSKU
      ];

      const result = calculateCabinPriceRange(mockSKUs);
      expect(result).toBe('$0 - $0');
    });

    it('should handle SKUs with empty price arrays', () => {
      const mockSKUs: FlightSKU[] = [
        {
          id: 'sku1',
          cabinClass: 'Economy',
          prices: {
            unitPrices: [],
            totalPrices: []
          }
        } as FlightSKU
      ];

      const result = calculateCabinPriceRange(mockSKUs);
      expect(result).toBe('$0 - $0');
    });

    it('should handle single price value', () => {
      const mockSKUs: FlightSKU[] = [
        {
          id: 'sku1',
          cabinClass: 'Economy',
          prices: {
            unitPrices: [
              { totalFare: 200, baseFare: 150, curCode: 'USD', passengers: [], taxes: [], discount: '' }
            ],
            totalPrices: []
          }
        } as FlightSKU
      ];

      const result = calculateCabinPriceRange(mockSKUs);
      expect(result).toBe('$200 - $200');
    });

    it('should handle mixed unit and total prices', () => {
      const mockSKUs: FlightSKU[] = [
        {
          id: 'sku1',
          cabinClass: 'Economy',
          prices: {
            unitPrices: [
              { totalFare: 100, baseFare: 80, curCode: 'USD', passengers: [], taxes: [], discount: '' },
              { totalFare: 120, baseFare: 100, curCode: 'USD', passengers: [], taxes: [], discount: '' }
            ],
            totalPrices: [
              { totalFare: 250, baseFare: 200, curCode: 'USD', taxes: [], discount: '', originalPrice: 250 },
              { totalFare: 400, baseFare: 350, curCode: 'USD', taxes: [], discount: '', originalPrice: 400 }
            ]
          }
        } as FlightSKU
      ];

      const result = calculateCabinPriceRange(mockSKUs);
      expect(result).toBe('$100 - $400');
    });

    it('should handle zero prices', () => {
      const mockSKUs: FlightSKU[] = [
        {
          id: 'sku1',
          cabinClass: 'Economy',
          prices: {
            unitPrices: [
              { totalFare: 0, baseFare: 0, curCode: 'USD', passengers: [], taxes: [], discount: '' }
            ],
            totalPrices: [
              { totalFare: 50, baseFare: 40, curCode: 'USD', taxes: [], discount: '', originalPrice: 50 }
            ]
          }
        } as FlightSKU
      ];

      const result = calculateCabinPriceRange(mockSKUs);
      expect(result).toBe('$0 - $50');
    });
  });

  describe('Integration Tests', () => {
    it('should work together for complete price mapping flow', () => {
      const mockDataLists = {
        anonymousTraveler: {
          'pax1': { passengerTypeCode: 'ADT' },
          'pax2': { passengerTypeCode: 'CHD' }
        }
      };

      const mockPrices: SkuPrices = {
        unitPrices: [
          {
            paxID: ['pax1', 'pax2'],
            prices: {
              baseAmount: 200,
              curCode: 'USD',
              totalAmount: 250,
              taxSummary: [
                { amount: 30, taxCode: 'YQ', taxName: 'Fuel Surcharge' },
                { amount: 20, taxCode: 'YR', taxName: 'Security Fee' }
              ]
            }
          }
        ],
        totalPrices: [
          {
            baseAmount: 500,
            curCode: 'USD',
            totalAmount: 600,
            discount: {
              discountCode: 'SAVE15',
              originalTotal: 650
            },
            taxSummary: [
              { amount: 50, taxCode: 'YQ', taxName: 'Fuel Surcharge' }
            ]
          }
        ]
      };

      const result = mapSKUPrices(mockPrices, mockDataLists);

      // Test unit prices mapping
      expect(result.unitPrices).toHaveLength(1);
      expect(result.unitPrices[0].passengers).toHaveLength(2);
      expect(result.unitPrices[0].taxes).toHaveLength(2);
      expect(result.unitPrices[0].totalFare).toBe(250);

      // Test total prices mapping
      expect(result.totalPrices).toHaveLength(1);
      expect(result.totalPrices[0].discount).toBe('SAVE15');
      expect(result.totalPrices[0].originalPrice).toBe(650);
      expect(result.totalPrices[0].totalFare).toBe(600);
      expect(result.totalPrices[0].taxes).toHaveLength(1);
    });
  });

  describe('Edge Cases and Error Handling', () => {
    it('should handle deeply nested null values', () => {
      const mockDataLists = {
        anonymousTraveler: {
          'pax1': { passengerTypeCode: null as any }
        }
      };

      const mockUnitPrices: SkuUnitPrice[] = [
        {
          paxID: ['pax1'],
          prices: {
            baseAmount: 100,
            curCode: 'USD',
            totalAmount: 120
          }
        }
      ];

      const result = mapUnitPrices(mockUnitPrices, mockDataLists);
      expect(result[0].passengers).toEqual([]);
    });

    it('should handle extremely large price values', () => {
      const mockSKUs: FlightSKU[] = [
        {
          id: 'sku1',
          cabinClass: 'FirstClass',
          prices: {
            unitPrices: [
              { totalFare: 999999, baseFare: 900000, curCode: 'USD', passengers: [], taxes: [], discount: '' }
            ],
            totalPrices: []
          }
        } as FlightSKU
      ];

      const result = calculateCabinPriceRange(mockSKUs);
      expect(result).toBe('$999999 - $999999');
    });

    it('should handle negative price values', () => {
      const mockSKUs: FlightSKU[] = [
        {
          id: 'sku1',
          cabinClass: 'Economy',
          prices: {
            unitPrices: [
              { totalFare: -50, baseFare: -100, curCode: 'USD', passengers: [], taxes: [], discount: '' }
            ],
            totalPrices: [
              { totalFare: 100, baseFare: 80, curCode: 'USD', taxes: [], discount: '', originalPrice: 100 }
            ]
          }
        } as FlightSKU
      ];

      const result = calculateCabinPriceRange(mockSKUs);
      expect(result).toBe('$-50 - $100');
    });
  });
});