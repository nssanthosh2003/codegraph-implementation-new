import {
  calculatePassengerPriceRangesFromUnitPrices,
  getPassengerPriceRangesFromUnitPrices,
  PassengerPriceRange
} from '@/modules/prime-booking/components/flights/utils/passenger-price-utils';
import { Connection } from '@/modules/prime-booking/components/flights/models/FlightResultLists/flightData.models';

// Mock formatCurrency
jest.mock('@/common/lib/currency-formatting', () => ({
  formatCurrency: (amount: number, code: string) => {
    if (code === 'USD') return `$${amount.toFixed(2)}`;
    if (code === 'EUR') return `€${amount.toFixed(2)}`;
    if (code === 'GBP') return `£${amount.toFixed(2)}`;
    return `${amount.toFixed(2)}`;
  }
}));

describe('Passenger Price Utils', () => {
  describe('calculatePassengerPriceRangesFromUnitPrices', () => {
    const mockConnection: Connection = {
      origin: 'JFK',
      destination: 'LAX',
      passengerData: [
        { passengerCode: 'ADT', passengerCounts: '2' },
        { passengerCode: 'CHD', passengerCounts: '1' }
      ],
      response: [
        {
          ranking: 1,
          duration: 360,
          formattedDuration: '6h 0m',
          isSelectedFlightId: '',
          isSlectedCabin: 'Economy',
          segments: [],
          cabins: [
            {
              cabinClass: 'Economy',
              flightSKUs: [
                {
                  SKUId: 'SKU1',
                  SKUName: 'Economy Basic',
                  prices: {
                    unitPrices: [
                      {
                        totalFare: 200,
                        curCode: 'USD',
                        passengers: [
                          { passengersTypes: 'ADT' }
                        ]
                      },
                      {
                        totalFare: 150,
                        curCode: 'USD',
                        passengers: [
                          { passengersTypes: 'CHD' }
                        ]
                      }
                    ]
                  }
                },
                {
                  SKUId: 'SKU2',
                  SKUName: 'Economy Plus',
                  prices: {
                    unitPrices: [
                      {
                        totalFare: 300,
                        curCode: 'USD',
                        passengers: [
                          { passengersTypes: 'ADT' }
                        ]
                      },
                      {
                        totalFare: 250,
                        curCode: 'USD',
                        passengers: [
                          { passengersTypes: 'CHD' }
                        ]
                      }
                    ]
                  }
                }
              ]
            }
          ]
        }
      ]
    } as any;

    it('should calculate price ranges for all passenger types', () => {
      const result = calculatePassengerPriceRangesFromUnitPrices(mockConnection, 0, 0);

      expect(result).toHaveLength(2);
      expect(result.find(r => r.passengerId === 'ADT')).toBeDefined();
      expect(result.find(r => r.passengerId === 'CHD')).toBeDefined();
    });

    it('should calculate correct min and max prices for adult passengers', () => {
      const result = calculatePassengerPriceRangesFromUnitPrices(mockConnection, 0, 0);
      const adtRange = result.find(r => r.passengerId === 'ADT');

      expect(adtRange).toBeDefined();
      expect(adtRange?.minPrice).toBe(200);
      expect(adtRange?.maxPrice).toBe(300);
      expect(adtRange?.currencyCode).toBe('USD');
    });

    it('should calculate correct min and max prices for child passengers', () => {
      const result = calculatePassengerPriceRangesFromUnitPrices(mockConnection, 0, 0);
      const chdRange = result.find(r => r.passengerId === 'CHD');

      expect(chdRange).toBeDefined();
      expect(chdRange?.minPrice).toBe(150);
      expect(chdRange?.maxPrice).toBe(250);
      expect(chdRange?.currencyCode).toBe('USD');
    });

    it('should format price range correctly when min equals max', () => {
      const singlePriceConnection = {
        ...mockConnection,
        response: [
          {
            ...mockConnection.response![0],
            cabins: [
              {
                cabinClass: 'Economy',
                flightSKUs: [
                  {
                    SKUId: 'SKU1',
                    SKUName: 'Economy',
                    prices: {
                      unitPrices: [
                        {
                          totalFare: 200,
                          curCode: 'USD',
                          passengers: [{ passengersTypes: 'ADT' }]
                        }
                      ]
                    }
                  }
                ]
              }
            ]
          }
        ]
      } as any;

      const result = calculatePassengerPriceRangesFromUnitPrices(singlePriceConnection, 0, 0);
      const adtRange = result.find(r => r.passengerId === 'ADT');

      expect(adtRange?.formattedPriceRange).toBe('$ 200.00');
    });

    it('should format price range correctly when min differs from max', () => {
      const result = calculatePassengerPriceRangesFromUnitPrices(mockConnection, 0, 0);
      const adtRange = result.find(r => r.passengerId === 'ADT');

      expect(adtRange?.formattedPriceRange).toBe('$ 200.00 - $ 300.00');
    });

    it('should return empty array when connection is invalid', () => {
      const result = calculatePassengerPriceRangesFromUnitPrices(null as any, 0, 0);
      expect(result).toEqual([]);
    });

    it('should return empty array when flight index is out of bounds', () => {
      const result = calculatePassengerPriceRangesFromUnitPrices(mockConnection, 10, 0);
      expect(result).toEqual([]);
    });

    it('should return empty array when cabin index is out of bounds', () => {
      const result = calculatePassengerPriceRangesFromUnitPrices(mockConnection, 0, 10);
      expect(result).toEqual([]);
    });

    it('should return empty array when response is missing', () => {
      const invalidConnection = { ...mockConnection, response: undefined } as any;
      const result = calculatePassengerPriceRangesFromUnitPrices(invalidConnection, 0, 0);
      expect(result).toEqual([]);
    });

    it('should return empty array when cabins are missing', () => {
      const noCabinsConnection = {
        ...mockConnection,
        response: [{ ...mockConnection.response![0], cabins: undefined }]
      } as any;
      const result = calculatePassengerPriceRangesFromUnitPrices(noCabinsConnection, 0, 0);
      expect(result).toEqual([]);
    });

    it('should handle missing passenger data gracefully', () => {
      const noPassengerData = {
        ...mockConnection,
        passengerData: undefined
      } as any;
      const result = calculatePassengerPriceRangesFromUnitPrices(noPassengerData, 0, 0);

      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
    });

    it('should handle SKUs without prices', () => {
      const noPricesConnection = {
        ...mockConnection,
        response: [
          {
            ...mockConnection.response![0],
            cabins: [
              {
                cabinClass: 'Economy',
                flightSKUs: [
                  {
                    SKUId: 'SKU1',
                    SKUName: 'Economy',
                    prices: undefined
                  }
                ]
              }
            ]
          }
        ]
      } as any;

      const result = calculatePassengerPriceRangesFromUnitPrices(noPricesConnection, 0, 0);
      expect(result).toEqual([]);
    });

    it('should handle SKUs without unit prices', () => {
      const noUnitPricesConnection = {
        ...mockConnection,
        response: [
          {
            ...mockConnection.response![0],
            cabins: [
              {
                cabinClass: 'Economy',
                flightSKUs: [
                  {
                    SKUId: 'SKU1',
                    SKUName: 'Economy',
                    prices: {
                      unitPrices: undefined
                    }
                  }
                ]
              }
            ]
          }
        ]
      } as any;

      const result = calculatePassengerPriceRangesFromUnitPrices(noUnitPricesConnection, 0, 0);
      expect(result).toEqual([]);
    });

    it('should handle unit prices without passengers', () => {
      const noPassengersConnection = {
        ...mockConnection,
        response: [
          {
            ...mockConnection.response![0],
            cabins: [
              {
                cabinClass: 'Economy',
                flightSKUs: [
                  {
                    SKUId: 'SKU1',
                    SKUName: 'Economy',
                    prices: {
                      unitPrices: [
                        {
                          totalFare: 200,
                          curCode: 'USD',
                          passengers: undefined
                        }
                      ]
                    }
                  }
                ]
              }
            ]
          }
        ]
      } as any;

      const result = calculatePassengerPriceRangesFromUnitPrices(noPassengersConnection, 0, 0);
      expect(result).toEqual([]);
    });

    it('should deduplicate prices for same passenger type in multiple SKUs', () => {
      const result = calculatePassengerPriceRangesFromUnitPrices(mockConnection, 0, 0);
      const adtRange = result.find(r => r.passengerId === 'ADT');

      // Should have min 200 and max 300 from 2 SKUs
      expect(adtRange?.minPrice).toBe(200);
      expect(adtRange?.maxPrice).toBe(300);
    });

    it('should use currency code from unit prices', () => {
      const eurConnection = {
        ...mockConnection,
        response: [
          {
            ...mockConnection.response![0],
            cabins: [
              {
                cabinClass: 'Economy',
                flightSKUs: [
                  {
                    SKUId: 'SKU1',
                    SKUName: 'Economy',
                    prices: {
                      unitPrices: [
                        {
                          totalFare: 200,
                          curCode: 'EUR',
                          passengers: [{ passengersTypes: 'ADT' }]
                        }
                      ]
                    }
                  }
                ]
              }
            ]
          }
        ]
      } as any;

      const result = calculatePassengerPriceRangesFromUnitPrices(eurConnection, 0, 0);
      const adtRange = result.find(r => r.passengerId === 'ADT');

      expect(adtRange?.currencyCode).toBe('EUR');
      expect(adtRange?.formattedPriceRange).toContain('€');
    });

    it('should default to USD when currency code is missing', () => {
      const noCurrencyConnection = {
        ...mockConnection,
        response: [
          {
            ...mockConnection.response![0],
            cabins: [
              {
                cabinClass: 'Economy',
                flightSKUs: [
                  {
                    SKUId: 'SKU1',
                    SKUName: 'Economy',
                    prices: {
                      unitPrices: [
                        {
                          totalFare: 200,
                          curCode: undefined,
                          passengers: [{ passengersTypes: 'ADT' }]
                        }
                      ]
                    }
                  }
                ]
              }
            ]
          }
        ]
      } as any;

      const result = calculatePassengerPriceRangesFromUnitPrices(noCurrencyConnection, 0, 0);
      const adtRange = result.find(r => r.passengerId === 'ADT');

      expect(adtRange?.currencyCode).toBe('USD');
    });

    it('should handle multiple passengers of same type with unique deduplication', () => {
      const multiPassengerConnection = {
        ...mockConnection,
        response: [
          {
            ...mockConnection.response![0],
            cabins: [
              {
                cabinClass: 'Economy',
                flightSKUs: [
                  {
                    SKUId: 'SKU1',
                    SKUName: 'Economy',
                    prices: {
                      unitPrices: [
                        {
                          totalFare: 200,
                          curCode: 'USD',
                          passengers: [
                            { passengersTypes: 'ADT' },
                            { passengersTypes: 'ADT' } // Duplicate type
                          ]
                        }
                      ]
                    }
                  }
                ]
              }
            ]
          }
        ]
      } as any;

      const result = calculatePassengerPriceRangesFromUnitPrices(multiPassengerConnection, 0, 0);
      const adtRange = result.find(r => r.passengerId === 'ADT');

      expect(adtRange).toBeDefined();
      expect(adtRange?.minPrice).toBe(200);
      expect(adtRange?.maxPrice).toBe(200);
    });

    it('should set count to 1 for all passenger types', () => {
      const result = calculatePassengerPriceRangesFromUnitPrices(mockConnection, 0, 0);

      result.forEach(range => {
        expect(range.count).toBe(1);
      });
    });

    it('should use passenger type labels from constants', () => {
      const result = calculatePassengerPriceRangesFromUnitPrices(mockConnection, 0, 0);
      const adtRange = result.find(r => r.passengerId === 'ADT');

      expect(adtRange?.displayName).toBe('Adult');
    });

    it('should use passenger ID as display name when label not in constants', () => {
      const customTypeConnection = {
        ...mockConnection,
        response: [
          {
            ...mockConnection.response![0],
            cabins: [
              {
                cabinClass: 'Economy',
                flightSKUs: [
                  {
                    SKUId: 'SKU1',
                    SKUName: 'Economy',
                    prices: {
                      unitPrices: [
                        {
                          totalFare: 200,
                          curCode: 'USD',
                          passengers: [{ passengersTypes: 'CUSTOM' }]
                        }
                      ]
                    }
                  }
                ]
              }
            ]
          }
        ]
      } as any;

      const result = calculatePassengerPriceRangesFromUnitPrices(customTypeConnection, 0, 0);
      const customRange = result.find(r => r.passengerId === 'CUSTOM');

      expect(customRange?.displayName).toBe('CUSTOM');
    });

    it('should handle empty flightSKUs array', () => {
      const emptySkusConnection = {
        ...mockConnection,
        response: [
          {
            ...mockConnection.response![0],
            cabins: [
              {
                cabinClass: 'Economy',
                flightSKUs: []
              }
            ]
          }
        ]
      } as any;

      const result = calculatePassengerPriceRangesFromUnitPrices(emptySkusConnection, 0, 0);
      expect(result).toEqual([]);
    });

    it('should handle missing totalFare in unit prices', () => {
      const noTotalFareConnection = {
        ...mockConnection,
        response: [
          {
            ...mockConnection.response![0],
            cabins: [
              {
                cabinClass: 'Economy',
                flightSKUs: [
                  {
                    SKUId: 'SKU1',
                    SKUName: 'Economy',
                    prices: {
                      unitPrices: [
                        {
                          totalFare: undefined,
                          curCode: 'USD',
                          passengers: [{ passengersTypes: 'ADT' }]
                        }
                      ]
                    }
                  }
                ]
              }
            ]
          }
        ]
      } as any;

      const result = calculatePassengerPriceRangesFromUnitPrices(noTotalFareConnection, 0, 0);
      expect(result).toEqual([]);
    });

    it('should handle passenger types without type code', () => {
      const noTypeCodeConnection = {
        ...mockConnection,
        response: [
          {
            ...mockConnection.response![0],
            cabins: [
              {
                cabinClass: 'Economy',
                flightSKUs: [
                  {
                    SKUId: 'SKU1',
                    SKUName: 'Economy',
                    prices: {
                      unitPrices: [
                        {
                          totalFare: 200,
                          curCode: 'USD',
                          passengers: [{ passengersTypes: undefined }]
                        }
                      ]
                    }
                  }
                ]
              }
            ]
          }
        ]
      } as any;

      const result = calculatePassengerPriceRangesFromUnitPrices(noTypeCodeConnection, 0, 0);
      expect(result).toEqual([]);
    });

    it('should handle zero prices', () => {
      const zeroPriceConnection = {
        ...mockConnection,
        response: [
          {
            ...mockConnection.response![0],
            cabins: [
              {
                cabinClass: 'Economy',
                flightSKUs: [
                  {
                    SKUId: 'SKU1',
                    SKUName: 'Economy Free',
                    prices: {
                      unitPrices: [
                        {
                          totalFare: 0,
                          curCode: 'USD',
                          passengers: [{ passengersTypes: 'INF' }]
                        }
                      ]
                    }
                  }
                ]
              }
            ]
          }
        ]
      } as any;

      const result = calculatePassengerPriceRangesFromUnitPrices(zeroPriceConnection, 0, 0);
      const infRange = result.find(r => r.passengerId === 'INF');

      expect(infRange).toBeDefined();
      expect(infRange?.minPrice).toBe(0);
      expect(infRange?.maxPrice).toBe(0);
      expect(infRange?.formattedPriceRange).toBe('$ 0.00');
    });

    it('should handle negative flight index gracefully', () => {
      const result = calculatePassengerPriceRangesFromUnitPrices(mockConnection, -1, 0);
      expect(result).toEqual([]);
    });

    it('should handle negative cabin index gracefully', () => {
      const result = calculatePassengerPriceRangesFromUnitPrices(mockConnection, 0, -1);
      expect(result).toEqual([]);
    });

    it('should handle very large prices', () => {
      const largePriceConnection = {
        ...mockConnection,
        response: [
          {
            ...mockConnection.response![0],
            cabins: [
              {
                cabinClass: 'First Class',
                flightSKUs: [
                  {
                    SKUId: 'SKU1',
                    SKUName: 'First Class',
                    prices: {
                      unitPrices: [
                        {
                          totalFare: 50000,
                          curCode: 'USD',
                          passengers: [{ passengersTypes: 'ADT' }]
                        }
                      ]
                    }
                  }
                ]
              }
            ]
          }
        ]
      } as any;

      const result = calculatePassengerPriceRangesFromUnitPrices(largePriceConnection, 0, 0);
      const adtRange = result.find(r => r.passengerId === 'ADT');

      expect(adtRange?.minPrice).toBe(50000);
      expect(adtRange?.maxPrice).toBe(50000);
      expect(adtRange?.formattedPriceRange).toContain('50000.00');
    });

    it('should format prices with proper currency symbols for EUR', () => {
      const eurConnection = {
        ...mockConnection,
        response: [
          {
            ...mockConnection.response![0],
            cabins: [
              {
                cabinClass: 'Economy',
                flightSKUs: [
                  {
                    SKUId: 'SKU1',
                    SKUName: 'Economy',
                    prices: {
                      unitPrices: [
                        {
                          totalFare: 180,
                          curCode: 'EUR',
                          passengers: [{ passengersTypes: 'ADT' }]
                        },
                        {
                          totalFare: 250,
                          curCode: 'EUR',
                          passengers: [{ passengersTypes: 'ADT' }]
                        }
                      ]
                    }
                  }
                ]
              }
            ]
          }
        ]
      } as any;

      const result = calculatePassengerPriceRangesFromUnitPrices(eurConnection, 0, 0);
      const adtRange = result.find(r => r.passengerId === 'ADT');

      expect(adtRange?.formattedPriceRange).toBe('€ 180.00 - € 250.00');
    });

    it('should format prices with proper currency symbols for GBP', () => {
      const gbpConnection = {
        ...mockConnection,
        response: [
          {
            ...mockConnection.response![0],
            cabins: [
              {
                cabinClass: 'Economy',
                flightSKUs: [
                  {
                    SKUId: 'SKU1',
                    SKUName: 'Economy',
                    prices: {
                      unitPrices: [
                        {
                          totalFare: 160,
                          curCode: 'GBP',
                          passengers: [{ passengersTypes: 'ADT' }]
                        }
                      ]
                    }
                  }
                ]
              }
            ]
          }
        ]
      } as any;

      const result = calculatePassengerPriceRangesFromUnitPrices(gbpConnection, 0, 0);
      const adtRange = result.find(r => r.passengerId === 'ADT');

      expect(adtRange?.formattedPriceRange).toBe('£ 160.00');
    });
  });

  describe('getPassengerPriceRangesFromUnitPrices', () => {
    const mockConnection: Connection = {
      origin: 'JFK',
      destination: 'LAX',
      passengerData: [
        { passengerCode: 'ADT', passengerCounts: '1' }
      ],
      response: [
        {
          ranking: 1,
          duration: 360,
          formattedDuration: '6h 0m',
          isSelectedFlightId: '',
          isSlectedCabin: 'Economy',
          segments: [],
          cabins: [
            {
              cabinClass: 'Economy',
              flightSKUs: [
                {
                  SKUId: 'SKU1',
                  SKUName: 'Economy',
                  prices: {
                    unitPrices: [
                      {
                        totalFare: 200,
                        curCode: 'USD',
                        passengers: [{ passengersTypes: 'ADT' }]
                      }
                    ]
                  }
                }
              ]
            }
          ]
        }
      ]
    } as any;

    it('should call calculatePassengerPriceRangesFromUnitPrices with correct parameters', () => {
      const result = getPassengerPriceRangesFromUnitPrices(mockConnection, 0, 0);

      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
    });

    it('should return same result as calculatePassengerPriceRangesFromUnitPrices', () => {
      const calculateResult = calculatePassengerPriceRangesFromUnitPrices(mockConnection, 0, 0);
      const getResult = getPassengerPriceRangesFromUnitPrices(mockConnection, 0, 0);

      expect(getResult).toEqual(calculateResult);
    });

    it('should handle invalid connection', () => {
      const result = getPassengerPriceRangesFromUnitPrices(null as any, 0, 0);
      expect(result).toEqual([]);
    });

    it('should handle invalid indices', () => {
      const result = getPassengerPriceRangesFromUnitPrices(mockConnection, 999, 999);
      expect(result).toEqual([]);
    });
  });
});
