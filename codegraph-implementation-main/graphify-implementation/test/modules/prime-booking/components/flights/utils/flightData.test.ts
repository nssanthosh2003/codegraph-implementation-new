import {
  createConnectionsArray,
  buildRequestForBound,
  updateConnectionResponse,
  storeApiResponseInConnections,
} from '@/modules/prime-booking/components/flights/utils/flightData';

jest.mock('@/shared/services/flightSearch', () => ({
  FlightSearchService: {
    searchFlights: jest.fn(),
  },
}));

jest.mock('@/modules/prime-booking/components/flights/utils/response-mapper', () => ({
  mapConnectionToFlightOptions: jest.fn(() => []),
}));

jest.mock('@/modules/prime-booking/components/flights/utils/filter-operations', () => ({
  mapAPIResponseToFiltersModel: jest.fn(() => ({
    cabin: [], stop: [], price: [], timeWindow: [], duration: [], fareType: [],
  })),
}));

jest.mock('@/modules/prime-booking/components/flights/utils/date-utils', () => ({
  convertToISODate: jest.fn((d) => d),
  convertToISODateTime: jest.fn((d) => d),
  isValidISODateTime: jest.fn(() => true),
}));

const mockPassengers = [
  { passengerTypeCode: 'ADT', frequentFlyer: 'null', discountCode: 'null' },
];

describe('flightData', () => {
  describe('createConnectionsArray', () => {
    it('should create one connection for one-way trip', () => {
      const connections = createConnectionsArray(
        'JFK', 'LAX', '2026-05-10', null, false, ['Economy'], null, mockPassengers
      );
      expect(connections).toHaveLength(1);
      expect(connections[0].origin).toBe('JFK');
      expect(connections[0].destination).toBe('LAX');
    });

    it('should create two connections for round-trip', () => {
      const connections = createConnectionsArray(
        'JFK', 'LAX', '2026-05-10', '2026-05-20', true, ['Economy'], null, mockPassengers
      );
      expect(connections).toHaveLength(2);
    });

    it('should set boundIndex for each connection', () => {
      const connections = createConnectionsArray(
        'JFK', 'LAX', '2026-05-10', '2026-05-20', true, ['Economy'], null, mockPassengers
      );
      expect(connections[0].boundIndex).toBe(0);
      expect(connections[1].boundIndex).toBe(1);
    });

    it('should set first connection to refresh', () => {
      const connections = createConnectionsArray(
        'JFK', 'LAX', '2026-05-10', null, false, ['Economy'], null, mockPassengers
      );
      expect(connections[0].refresh).toBe(true);
    });

    it('should start with empty response array', () => {
      const connections = createConnectionsArray(
        'JFK', 'LAX', '2026-05-10', null, false, ['Economy'], null, mockPassengers
      );
      expect(connections[0].response).toEqual([]);
    });

    it('should set selectedFlightId to null', () => {
      const connections = createConnectionsArray(
        'JFK', 'LAX', '2026-05-10', null, false, ['Economy'], null, mockPassengers
      );
      expect(connections[0].selectedFlightId).toBeNull();
    });

    it('should include searchParams in connection', () => {
      const connections = createConnectionsArray(
        'JFK', 'LAX', '2026-05-10', null, false, ['Economy'], null, mockPassengers
      );
      expect(connections[0].searchParams).toBeDefined();
    });

    it('should handle promo code', () => {
      const connections = createConnectionsArray(
        'JFK', 'LAX', '2026-05-10', null, false, ['Economy'], 'PROMO10', mockPassengers
      );
      expect(connections[0]).toBeDefined();
    });

    it('should have a next function', () => {
      const connections = createConnectionsArray(
        'JFK', 'LAX', '2026-05-10', null, false, ['Economy'], null, mockPassengers
      );
      expect(typeof connections[0].next).toBe('function');
    });

    it('should include request with tripType OW for one-way', () => {
      const connections = createConnectionsArray(
        'JFK', 'LAX', '2026-05-10', null, false, ['Economy'], null, mockPassengers
      );
      expect(connections[0].request.tripType).toBe('OW');
    });

    it('should include request with tripType RT for round-trip', () => {
      const connections = createConnectionsArray(
        'JFK', 'LAX', '2026-05-10', '2026-05-20', true, ['Economy'], null, mockPassengers
      );
      expect(connections[0].request.tripType).toBe('RT');
    });
  });

  describe('buildRequestForBound', () => {
    const baseRequest: any = {
      tripType: 'RT',
      trips: [
        { departureLocationCode: 'JFK', arrivalLocationCode: 'LAX', departureDateTime: '2026-05-10', isRequestedBound: true },
        { departureLocationCode: 'LAX', arrivalLocationCode: 'JFK', departureDateTime: '2026-05-20', isRequestedBound: false },
      ],
      passengers: [{ passengerTypeCode: 'ADT' }],
      fareTypes: ['Economy'],
    };

    it('should set isRequestedBound for specified index', () => {
      const result = buildRequestForBound(baseRequest, 1);
      expect(result.trips[0].isRequestedBound).toBe(false);
      expect(result.trips[1].isRequestedBound).toBe(true);
    });

    it('should set isRequestedBound=false for non-specified trips', () => {
      const result = buildRequestForBound(baseRequest, 0);
      expect(result.trips[0].isRequestedBound).toBe(true);
      expect(result.trips[1].isRequestedBound).toBe(false);
    });

    it('should include selectedFlightProductId when provided', () => {
      const result = buildRequestForBound(baseRequest, 0, 'SKU123');
      expect(result.selectedFlightProductId).toBe('SKU123');
    });

    it('should not include selectedFlightProductId when not provided', () => {
      const result = buildRequestForBound(baseRequest, 0);
      expect(result.selectedFlightProductId).toBeUndefined();
    });

    it('should preserve original trip location codes', () => {
      const result = buildRequestForBound(baseRequest, 0);
      expect(result.trips[0].departureLocationCode).toBe('JFK');
      expect(result.trips[0].arrivalLocationCode).toBe('LAX');
    });

    it('should not mutate original request', () => {
      buildRequestForBound(baseRequest, 1);
      expect(baseRequest.trips[0].isRequestedBound).toBe(true);
    });

    it('should preserve departure datetime', () => {
      const result = buildRequestForBound(baseRequest, 0);
      expect(result.trips[0].departureDateTime).toBe('2026-05-10');
    });
  });

  describe('updateConnectionResponse', () => {
    it('should update connection response when refresh is true', () => {
      const connections: any[] = [
        { refresh: true, response: [] },
      ];
      const flightOptions: any[] = [{ ranking: 1, duration: 360 }];

      updateConnectionResponse(connections, 0, flightOptions);
      expect(connections[0].response).toEqual(flightOptions);
      expect(connections[0].refresh).toBe(false);
    });

    it('should not update when refresh is false', () => {
      const connections: any[] = [
        { refresh: false, response: [] },
      ];
      const flightOptions: any[] = [{ ranking: 1, duration: 360 }];

      updateConnectionResponse(connections, 0, flightOptions);
      expect(connections[0].response).toEqual([]);
    });

    it('should handle invalid index gracefully', () => {
      const connections: any[] = [{ refresh: true, response: [] }];
      expect(() => updateConnectionResponse(connections, 5, [])).not.toThrow();
    });

    it('should set refresh to false after update', () => {
      const connections: any[] = [{ refresh: true, response: [] }];
      updateConnectionResponse(connections, 0, []);
      expect(connections[0].refresh).toBe(false);
    });
  });

  describe('storeApiResponseInConnections', () => {
    it('should not throw for null response', () => {
      const connections: any[] = [{ refresh: true, response: [] }];
      expect(() => storeApiResponseInConnections(connections, null as any, 0)).not.toThrow();
    });

    it('should not throw for empty connections', () => {
      expect(() => storeApiResponseInConnections([], {} as any, 0)).not.toThrow();
    });

    it('should store flight options from API response', () => {
      const connections: any[] = [
        { refresh: true, response: [], origin: 'JFK', destination: 'LAX' },
      ];

      const response: any = {
        data: {
          getOffers: {
            response: {
              connections: [{ flightProducts: [] }],
              dataLists: {},
            },
          },
        },
      };

      storeApiResponseInConnections(connections, response, 0);
      expect(connections[0].response).toBeDefined();
    });

    it('should not process when callIndex exceeds connections length', () => {
      const connections: any[] = [{ refresh: true, response: [] }];
      const response: any = {
        data: {
          getOffers: {
            response: {
              connections: [{ flightProducts: [] }],
              dataLists: {},
            },
          },
        },
      };

      storeApiResponseInConnections(connections, response, 5);
      expect(connections[0].response).toEqual([]);
    });
  });
});
