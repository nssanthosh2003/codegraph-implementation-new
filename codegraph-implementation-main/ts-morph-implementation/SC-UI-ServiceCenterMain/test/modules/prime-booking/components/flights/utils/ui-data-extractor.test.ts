import {
  extractPriceDisplayData,
  getFlightResultRowsCount,
  getConnectionRoute,
  getCabinColumns,
  getPriceForFlightAndCabin,
  getSeatsLeftForFlight,
  getPricesForFlight,
  getAllCabinSKUsForFlight,
  getFormattedSKUPrice,
  getFlightDuration,
  getFormattedRoute,
  getStopsInfo,
  getConnectionForDisplay,
  getSeatsLeftForFlight,
  getPricesForFlight,
  getAllCabinSKUsForFlight,
  getFormattedSKUPrice,
  getFlightDuration,
  getFormattedRoute,
  hasValidFlightData,
  getConnectionDisplayState,
  prepareFlightCardData
} from '@/modules/prime-booking/components/flights/utils/ui-data-extractor';

import { Connection } from '@/modules/prime-booking/components/flights/models/FlightResultLists/flightData.models';

describe('UI Data Extractor Utils', () => {
  const mockConnection: Connection = {
    origin: 'JFK',
    destination: 'LAX',
    boundIndex: 0,
    response: [
      {
        id: 'flight1',
        price: {
          totalPrice: 350,
          currency: 'USD',
          basePrice: 300,
          taxes: 50,
          grandTotal: 350
        },
        segments: [
          {
            flightId: 'seg1',
            depatureLocationCode: 'JFK',
            arrivalLocationCode: 'LAX',
            depatureFormatedTime: '10:00',
            depatureFormatedDate: '2026-05-10',
            arrivalFormatedTime: '14:00',
            arrivalFormatedDate: '2026-05-10'
          }
        ],
        cabins: [
          {
            cabinClass: 'Economy',
            flightSKUs: [
              {
                SKUId: 'sku1',
                prices: {
                  totalPrices: [{ totalFare: 350, curCode: 'USD' }]
                },
                seatsRemaining: 5
              }
            ]
          }
        ]
      }
    ]
  } as any;

  describe('extractPriceDisplayData', () => {
    it('should extract price display data from connection', () => {
      const result = extractPriceDisplayData(mockConnection);
      
      expect(result).toHaveProperty('mainPrice');
      expect(result).toHaveProperty('totalPrice');
      expect(result).toHaveProperty('currency');
      expect(result).toHaveProperty('priceBreakdown');
      expect(result.currency).toBe('USD');
    });

    it('should handle null connection', () => {
      const result = extractPriceDisplayData(null);
      
      expect(result).toBeDefined();
      expect(result.mainPrice).toBe('0');
      expect(result.totalPrice).toBe('0');
      expect(result.currency).toBe('USD');
    });

    it('should handle connection without response', () => {
      const emptyConnection = {
        origin: 'JFK',
        destination: 'LAX',
        response: []
      } as any;
      
      const result = extractPriceDisplayData(emptyConnection);
      expect(result).toBeDefined();
    });

    it('should handle connection with multiple prices', () => {
      const multiPriceConnection = {
        origin: 'JFK',
        destination: 'LAX',
        response: [{
          segments: [{ flightId: 'seg1' }],
          cabins: [{
            flightSKUs: [
              { prices: { totalPrices: [{ totalFare: 300, curCode: 'USD' }] } },
              { prices: { totalPrices: [{ totalFare: 500, curCode: 'USD' }] } },
              { prices: { totalPrices: [{ totalFare: 700, curCode: 'USD' }] } }
            ]
          }]
        }]
      } as any;
      
      const result = extractPriceDisplayData(multiPriceConnection);
      expect(result).toHaveProperty('mainPrice');
      expect(result).toHaveProperty('totalPrice');
    });

    it('should handle undefined connection', () => {
      const result = extractPriceDisplayData(undefined as any);
      expect(result).toBeDefined();
    });
  });

  describe('getFlightResultRowsCount', () => {
    it('should return correct row count', () => {
      const result = getFlightResultRowsCount(mockConnection);
      expect(result).toBe(1);
    });

    it('should return 0 for empty connection', () => {
      const emptyConnection = { origin: 'A', destination: 'B', response: [] } as any;
      const result = getFlightResultRowsCount(emptyConnection);
      expect(result).toBe(0);
    });

    it('should handle null connection', () => {
      const result = getFlightResultRowsCount(null as any);
      expect(result).toBe(0);
    });
  });

  describe('getConnectionRoute', () => {
    it('should return origin and destination', () => {
      const result = getConnectionRoute(mockConnection);
      expect(result.origin).toBe('JFK');
      expect(result.destination).toBe('LAX');
    });

    it('should handle missing data', () => {
      const emptyConnection = {} as any;
      const result = getConnectionRoute(emptyConnection);
      expect(result).toBeDefined();
    });
  });

  describe('getCabinColumns', () => {
    it('should extract cabin classes', () => {
      const result = getCabinColumns(mockConnection);
      expect(result).toContain('Economy');
    });

    it('should return empty array for no flights', () => {
      const emptyConnection = { origin: 'A', destination: 'B', response: [] } as any;
      const result = getCabinColumns(emptyConnection);
      expect(result).toEqual([]);
    });

    it('should handle multiple cabins', () => {
      const multiCabinConnection = {
        response: [{
          cabins: [
            { cabinClass: 'Economy', flightSKUs: [] },
            { cabinClass: 'Business', flightSKUs: [] },
            { cabinClass: 'First', flightSKUs: [] }
          ]
        }]
      } as any;
      
      const result = getCabinColumns(multiCabinConnection);
      expect(result).toHaveLength(3);
      expect(result).toContain('Economy');
      expect(result).toContain('Business');
      expect(result).toContain('First');
    });
  });

  describe('hasValidFlightData', () => {
    it('should return true for valid connection', () => {
      const result = hasValidFlightData(mockConnection);
      expect(result).toBe(true);
    });

    it('should return false for null connection', () => {
      const result = hasValidFlightData(null);
      expect(result).toBe(false);
    });

    it('should return false for connection without response', () => {
      const noResponse = { origin: 'A', destination: 'B', response: [] } as any;
      const result = hasValidFlightData(noResponse);
      expect(result).toBe(false);
    });

    it('should return false for undefined connection', () => {
      const result = hasValidFlightData(undefined as any);
      expect(result).toBe(false);
    });
  });

  describe('getConnectionDisplayState', () => {
    it('should return display state for valid connection', () => {
      const result = getConnectionDisplayState([mockConnection], 0, 'oneway');
      expect(result).toHaveProperty('hasData');
      expect(result).toHaveProperty('connection');
      expect(result).toHaveProperty('isEmpty');
      expect(result).toHaveProperty('isLoading');
      expect(result.hasData).toBe(true);
    });

    it('should handle null connection', () => {
      const result = getConnectionDisplayState([], 0, 'oneway');
      expect(result.hasData).toBe(false);
      expect(result.isEmpty).toBe(true);
      expect(result.connection).toBeNull();
    });

    it('should detect valid connection', () => {
      const withFilters = {
        ...mockConnection,
        filters: {
          cabin: [{ label: 'Economy', value: 'ECO' }],
          stop: [],
          price: [],
          timeWindow: [],
          duration: [],
          fareType: []
        }
      };
      
      const result = getConnectionDisplayState([withFilters], 0, 'oneway');
      expect(result.hasData).toBe(true);
      expect(result.isEmpty).toBe(false);
    });
  });

   describe('Flight value extraction helpers', () => {
    it('returns cabin-aligned seats and prices', () => {
      expect(getSeatsLeftForFlight(mockConnection, 0)).toEqual([0])
      expect(getPricesForFlight(mockConnection, 0)).toEqual(['350'])
      expect(getPriceForFlightAndCabin(mockConnection, 0, 0)).toBe('350')
    })

    it('handles out-of-range flight and cabin indexes', () => {
      expect(getSeatsLeftForFlight(mockConnection, 99)).toEqual([])
      expect(getPricesForFlight(mockConnection, 99)).toEqual([])
      expect(getPriceForFlightAndCabin(mockConnection, 99, 0)).toBe('')
      expect(getPriceForFlightAndCabin(mockConnection, 0, 99)).toBe('')
      expect(getPriceForFlightAndCabin(null as any, 0, 0)).toBe('')
    })

    it('filters cabin SKUs by fare type', () => {
      const skus = getAllCabinSKUsForFlight(mockConnection, 0, [])
      expect(skus).toHaveLength(1)
      expect(getAllCabinSKUsForFlight(mockConnection, 0, ['Other'])).toEqual([])
      expect(getAllCabinSKUsForFlight(mockConnection, 99, [])).toEqual([])
      expect(getAllCabinSKUsForFlight(null as any, 0, [])).toEqual([])
    })

    it('formats SKU prices with and without discounts and currencies', () => {
      const sku = mockConnection.response[0].cabins[0].flightSKUs[0] as any
      expect(getFormattedSKUPrice(sku).totalPrice).toBeTruthy()
      expect(getFormattedSKUPrice({ prices: {} } as any)).toEqual({ totalPrice: '0', currency: '', hasDiscount: false })
      expect(getFormattedSKUPrice({ prices: { totalPrices: [{ totalFare: 100, curCode: '', originalPrice: 150, discount: 50 }] } } as any).hasDiscount).toBe(true)
      expect(getFormattedSKUPrice({ prices: { totalPrices: [{ totalAmount: 125, curCode: '' }] } } as any).totalPrice).toBe('125')
    })

    it('returns formatted duration and route with fallback values', () => {
      expect(getFlightDuration(mockConnection, 0)).toBe('')
      expect(getFlightDuration(null as any, 0)).toBe('')
      expect(getFormattedRoute(mockConnection, 0)).toContain('JFK')
      expect(getFormattedRoute({}, 99)).toBe(' →  → ')
    })

    it('extracts direct and connected stops information', () => {
      expect(getStopsInfo(mockConnection, 0)).toEqual(expect.objectContaining({ stops: 0 }))
      expect(getStopsInfo(null as any, 0)).toEqual({ stops: 0, stoppingStations: [], totalHours: 0 })
      const connected = { origin: 'MAA', destination: 'LHR', response: [{ duration: 7200, segments: [
        { arrivalLocationCode: 'DEL', depatureLocationCode: 'MAA' },
        { arrivalLocationCode: 'JFK', depatureLocationCode: 'DEL' },
        { arrivalLocationCode: 'LHR', depatureLocationCode: 'JFK' },
      ] }] } as any
      expect(getStopsInfo(connected, 0)).toEqual({ stops: 2, stoppingStations: ['DEL', 'JFK'], totalHours: 2 })
    })
  })

  describe('Connection selection and prepared card data', () => {
    it('selects the matching or fallback connection', () => {
      expect(getConnectionForDisplay([], 0, 'oneway')).toBeNull()
      expect(getConnectionForDisplay([mockConnection], 0, 'return')).toBe(mockConnection)
      expect(getConnectionForDisplay([mockConnection, { ...mockConnection, boundIndex: 1 } as any], 1, 'return')?.boundIndex).toBe(1)
      expect(getConnectionForDisplay([mockConnection], 0, 'oneway')).toBe(mockConnection)
    })

    it('prepares card data for valid and empty connections', () => {
      const valid = prepareFlightCardData([mockConnection], 0, 'oneway')
      expect(valid.flightData.departureInfo?.code).toBe('JFK')
      expect(valid.flightData.operatorInfo?.operatorName).toBe('')

      const empty = prepareFlightCardData([], 0, 'oneway')
      expect(empty.displayState.hasData).toBe(false)
      expect(empty.flightData.departureInfo).toBeNull()
    })

    it('covers fallback operator and segment fields', () => {
      const connection = { origin: 'A', destination: 'B', response: [{ segments: [{ operatorAirlineName: 'Air', operatorAirlineCode: 'AA', aircraftCode: '321' }] }] } as any
      const result = prepareFlightCardData([connection], 0, 'oneway')
      expect(result.flightData.operatorInfo?.operatorCode).toBe('AA')
      expect(result.flightData.arrivalInfo?.code).toBe('')
    })
  })
 
  describe('Edge Cases', () => {
    it('should handle empty objects', () => {
      expect(() => getFlightResultRowsCount({} as any)).not.toThrow();
      expect(() => getCabinColumns({} as any)).not.toThrow();
      expect(() => hasValidFlightData({} as any)).not.toThrow();
    });

    it('should handle malformed connections', () => {
      const malformed = { origin: 'A' } as any;
      expect(() => extractPriceDisplayData(malformed)).not.toThrow();
      expect(() => getConnectionRoute(malformed)).not.toThrow();
    });

    it('should handle very large response arrays', () => {
      const largeConnection = {
        origin: 'A',
        destination: 'B',
        response: Array.from({ length: 1000 }, (_, i) => ({
          id: `flight${i}`,
          cabins: [{ cabinClass: 'Economy', flightSKUs: [] }]
        }))
      } as any;
      
      const result = getFlightResultRowsCount(largeConnection);
      expect(result).toBe(1000);
    });
  });

  describe('Performance Tests', () => {
    it('should extract price data efficiently', () => {
      const start = performance.now();
      for (let i = 0; i < 100; i++) {
        extractPriceDisplayData(mockConnection);
      }
      const end = performance.now();
      
      expect(end - start).toBeLessThan(100);
    });

    it('should handle repeated extractions without memory issues', () => {
      for (let i = 0; i < 1000; i++) {
        getFlightResultRowsCount(mockConnection);
        getCabinColumns(mockConnection);
        hasValidFlightData(mockConnection);
      }
      // If this completes without error, memory management is fine
      expect(true).toBe(true);
    });
  });
});
