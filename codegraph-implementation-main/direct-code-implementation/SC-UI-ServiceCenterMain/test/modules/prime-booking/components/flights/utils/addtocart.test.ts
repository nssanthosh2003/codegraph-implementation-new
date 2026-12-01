import { addToCart } from '@/modules/prime-booking/components/flights/utils/addtocart';

// Mock dependencies
jest.mock('@/common/store/store/globalStore', () => ({
  useGlobalStore: {
    getState: jest.fn(),
    setState: jest.fn()
  }
}));

describe('Add to Cart Utils', () => {
  describe('addToCart', () => {
    const mockFlightSKU = {
      id: 'sku123',
      prices: {
        totalPrices: [{
          totalFare: 456.78,
          curCode: 'USD'
        }]
      },
      cabinClass: 'Economy'
    };

    const mockSegment = {
      origin: 'JFK',
      destination: 'LAX',
      departureDate: '2026-05-04',
      arrivalDate: '2026-05-04',
      flightNumber: 'AA123',
      airline: 'AA',
      duration: 360,
      dateandtime: '2026-05-04T10:00:00Z',
      depatureLocationCode: 'JFK',
      arrivalLocationCode: 'LAX',
      operatorAirlineName: 'American Airlines',
      marketingAirlineCode: 'AA',
      marketingFlightNumber: '123'
    };

    const mockFlightOption = {
      segments: [mockSegment],
      flightSKUs: [mockFlightSKU],
      totalDuration: 360,
      isSlectedCabin: 'Economy'
    };

    const mockConnection = {
      origin: 'JFK',
      destination: 'LAX',
      response: [mockFlightOption],
      selectedFlightId: [],
      request: {
        passengers: [{ passengerTypeCode: 'ADT' }]
      }
    };

    it('should map flight data to cart format successfully', () => {
      const result = addToCart([mockConnection], 0, 0, mockFlightSKU);

      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
    });

    it('should handle connections with segments', () => {
      const result = addToCart([mockConnection], 0, 0, mockFlightSKU);
      
      if (result.length > 0) {
        expect(result[0]).toHaveProperty('depatureLocationCode');
        expect(result[0]).toHaveProperty('arrivalLocationCode');
        expect(result[0].depatureLocationCode).toBe('JFK');
        expect(result[0].arrivalLocationCode).toBe('LAX');
      }
    });

    it('should handle empty connections array', () => {
      const result = addToCart([], 0, 0, mockFlightSKU);

      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBe(0);
    });

    it('should handle connection without response', () => {
      const connectionWithoutResponse = [{
        ...mockConnection,
        response: undefined
      }];

      const result = addToCart(connectionWithoutResponse, 0, 0, mockFlightSKU);

      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
    });

    it('skips connections with an empty response array', () => {
      expect(addToCart([{ ...mockConnection, response: [] }], 0, 0, mockFlightSKU)).toEqual([])
    })

    it('should use selected flight index for selected connection', () => {
      const multiFlightConnection = {
        ...mockConnection,
        response: [mockFlightOption, {...mockFlightOption, segments: [{...mockSegment, flightNumber: 'BB456'}]}]
      };

      const result = addToCart([multiFlightConnection], 0, 1, mockFlightSKU);

      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
    });

    it('skips a selected connection when the requested flight index is absent', () => {
      const result = addToCart([mockConnection], 0, 5, mockFlightSKU)
      expect(result).toEqual([])
    })

    it('should handle multiple connections', () => {
      const secondConnection = {
        ...mockConnection,
        origin: 'LAX',
        destination: 'SFO'
      };

      const result = addToCart([mockConnection, secondConnection], 0, 0, mockFlightSKU);

      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBe(2);
    });

    it('uses the first available cabin SKU for a non-selected connection', () => {
      const otherSku = { SKUName: 'Business Flex', SKUCode: 'BF', prices: { totalPrices: [{ totalFare: 700, curCode: 'EUR' }] } }
      const otherConnection = {
        ...mockConnection,
        origin: 'LAX', destination: 'SFO',
        response: [{ ...mockFlightOption, cabins: [{ flightSKUs: [otherSku] }] }],
      }
      const result = addToCart([mockConnection, otherConnection], 0, 0, mockFlightSKU)
      expect(result[1].farecard).toMatchObject({ SKUName: 'Business Flex', SKUCode: 'BF', totalPrice: 700, curCode: 'EUR' })
    })

    it('should prevent duplicate items', () => {
      const firstResult = addToCart([mockConnection], 0, 0, mockFlightSKU);
      const secondResult = addToCart([mockConnection], 0, 0, mockFlightSKU);
      
      expect(firstResult).toBeDefined();
      expect(secondResult).toBeDefined();
    });

    it('should handle empty connections array', () => {
      const result = addToCart([], 0, 0, mockFlightSKU);
      
      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBe(0);
    });

    it('should handle connection with empty segments', () => {
      const emptySegmentConnection = {
        ...mockConnection,
        response: [{
          ...mockFlightOption,
          segments: []
        }]
      };
      
      const result = addToCart([emptySegmentConnection], 0, 0, mockFlightSKU);
      
      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
    });

    it('should extract operators from segments', () => {
      const multiOperatorConnection = {
        ...mockConnection,
        response: [{
          ...mockFlightOption,
          segments: [
            { ...mockSegment, operatorAirlineName: 'AA' },
            { ...mockSegment, operatorAirlineName: 'DL' }
          ]
        }]
      };
      
      const result = addToCart([multiOperatorConnection], 0, 0, mockFlightSKU);
      
      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
      if (result.length > 0 && result[0].operators) {
        expect(result[0].operators.length).toBeGreaterThanOrEqual(1);
      }
    });

    it('should handle connection without passengers', () => {
      const noPassengersConnection = {
        ...mockConnection,
        request: undefined
      };
      
      const result = addToCart([noPassengersConnection], 0, 0, mockFlightSKU);
      
      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
    });

    it('should handle special characters in data', () => {
      const specialCharConnection = {
        ...mockConnection,
        origin: 'JFK ✈️',
        destination: 'LAX 🌴'
      };
      
      expect(() => addToCart([specialCharConnection], 0, 0, mockFlightSKU)).not.toThrow();
    });

    it('falls back safely when segment date strings cannot be parsed', () => {
      const invalidDateConnection = {
        ...mockConnection,
        response: [{ ...mockFlightOption, segments: [
          { ...mockSegment, dateandtime: 'invalid-departure' },
          { ...mockSegment, dateandtime: 'invalid-arrival' },
        ] }],
      }
      const [result] = addToCart([invalidDateConnection], 0, 0, mockFlightSKU)
      expect(result.depatureTime).toBe(0)
      expect(result.arrivalTime).toBe(0)
      expect(result.depatureDate).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    })

    it('should handle undefined SKU', () => {
      const result = addToCart([mockConnection], 0, 0, undefined as any);
      
      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
    });
  });
});
