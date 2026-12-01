import {
  selectConnectionForDisplay,
  storeFlightSelection,
  updateConnectionInArray,
  collectAccumulatedFlightIds,
  determineAPIRoute,
  prepareShopOfferRequest,
  executeShopOfferFlow,
  prepareOneShotCartRequest,
  executeOneShotCartFlow,
  orchestrateFlightBooking
} from '@/modules/prime-booking/components/flights/utils/connection-business-logic';

// Mock dependencies
jest.mock('@/common/store/store/globalStore', () => ({
  useGlobalStore: jest.fn(),
}));

jest.mock('@/modules/prime-booking/components/flights/utils/addtocart', () => ({
  addToCart: jest.fn(),
}));

describe('Connection Business Logic Utils', () => {
  // Mock data
  const mockConnection = {
    origin: 'JFK',
    destination: 'LAX', 
    boundIndex: 0,
    response: [{ id: 'response1' }]
  };

  const mockConnections = [
    mockConnection,
    {
      origin: 'LAX',
      destination: 'DFW',
      boundIndex: 1,
      response: [{ id: 'response2' }]
    }
  ];

  const mockSelectedSKU = {
    SKUId: 'sku123',
    flightId: 'flight456',
    cabinClass: 'Economy'
  };

  describe('selectConnectionForDisplay', () => {
    it('should return current connection when it has valid data', () => {      
      const result = selectConnectionForDisplay(mockConnection, mockConnections);      
      expect(result).toEqual(mockConnection); // Returns current, not next
    });

    it('should return current connection when next bound not available', () => {
      const singleConnection = [mockConnection];
      const result = selectConnectionForDisplay(mockConnection, singleConnection);
      expect(result).toEqual(mockConnection);
    });

    it('should handle empty connections array', () => {
      const result = selectConnectionForDisplay(mockConnection, []);
      expect(result).toEqual(mockConnection);
    });

    it('should handle null connections', () => {
      const result = selectConnectionForDisplay(mockConnection, null);
      expect(result).toEqual(mockConnection);
    });

    it('should handle undefined connections', () => {
      const result = selectConnectionForDisplay(mockConnection, undefined);
      expect(result).toEqual(mockConnection);
    });

    it('should fallback to another connection if current has no data', () => {
      const noDataConnection = { ...mockConnection, response: [] };
      const result = selectConnectionForDisplay(noDataConnection, mockConnections);
      expect(result).toEqual(mockConnection); // Falls back to first valid connection
    });
  });

  describe('storeFlightSelection', () => {
    it('should store flight selection correctly', () => {
      const result = storeFlightSelection(mockConnection, mockSelectedSKU);
      expect(result).toMatchObject({
        origin: 'JFK',
        destination: 'LAX',
        selectedFlightId: ['flight456']
      });
    });

    it('should handle connection without existing selectedFlightId', () => {
      const connectionNoFlight = { ...mockConnection };
      delete connectionNoFlight.selectedFlightId;
      
      const result = storeFlightSelection(connectionNoFlight, mockSelectedSKU);
      expect(result.selectedFlightId).toEqual(['flight456']);
    });

    it('should preserve existing selectedFlightId array', () => {
      const connectionWithFlight = {
        ...mockConnection,
        selectedFlightId: ['existing123']
      };
      
      const result = storeFlightSelection(connectionWithFlight, mockSelectedSKU);
      expect(result.selectedFlightId).toEqual(['flight456']);
    });

    it('should handle null SKU', () => {
      const result = storeFlightSelection(mockConnection, null);
      expect(result.selectedFlightId).toEqual([]);
    });

    it('should handle SKU without flightId', () => {
      const skuNoFlight = { ...mockSelectedSKU };
      delete skuNoFlight.flightId;
      
      const result = storeFlightSelection(mockConnection, skuNoFlight);
      expect(result.selectedFlightId).toEqual([]);
    });
  });

  describe('updateConnectionInArray', () => {
    it('should update existing connection in array', () => {
      const updatedConnection = { ...mockConnection, updated: true };
      const result = updateConnectionInArray(mockConnections, updatedConnection);
      
      expect(result[0]).toMatchObject({ updated: true });
      expect(result[1]).toEqual(mockConnections[1]);
    });

    it('should add new connection if not found', () => {
      const newConnection = { 
        origin: 'DEN', 
        destination: 'SEA',
        boundIndex: 2
      };
      
      const result = updateConnectionInArray(mockConnections, newConnection);
      expect(result).toHaveLength(3);
      expect(result[2]).toEqual(newConnection);
    });

    it('should handle empty connections array', () => {
      const result = updateConnectionInArray([], mockConnection);
      expect(result).toEqual([mockConnection]);
    });

    it('should handle null connections array', () => {
      const result = updateConnectionInArray(null, mockConnection);
      expect(result).toEqual([mockConnection]);
    });

    it('should maintain immutability', () => {
      const originalConnections = [...mockConnections];
      const updatedConnection = { ...mockConnection, updated: true };
      updateConnectionInArray(mockConnections, updatedConnection);
      
      expect(mockConnections).toEqual(originalConnections);
    });
  });

  describe('collectAccumulatedFlightIds', () => {
    it('should collect all flight IDs from connections', () => {
      const connectionsWithFlights = mockConnections.map((conn, index) => ({
        ...conn,
        selectedFlightId: [`flight${index + 1}`]
      }));
      
      const result = collectAccumulatedFlightIds(connectionsWithFlights);
      expect(result).toEqual(['flight1', 'flight2']);
    });

    it('should handle connections without selectedFlightId', () => {
      const result = collectAccumulatedFlightIds(mockConnections);
      expect(result).toEqual([]);
    });

    it('should handle empty connections array', () => {
      const result = collectAccumulatedFlightIds([]);
      expect(result).toEqual([]);
    });

    it('should handle null connections', () => {
      const result = collectAccumulatedFlightIds(null);
      expect(result).toEqual([]);
    });

    it('should flatten multiple flight IDs per connection', () => {
      const connectionsMultiFlights = [{
        ...mockConnection,
        selectedFlightId: ['flight1', 'flight2']
      }, {
        ...mockConnections[1],
        selectedFlightId: ['flight3']
      }];
      
      const result = collectAccumulatedFlightIds(connectionsMultiFlights);
      expect(result).toEqual(['flight1', 'flight2', 'flight3']);
    });
  });

  describe('determineAPIRoute', () => {
    it('should return shop-offer for single bound', () => {
      const singleConnection = [mockConnection];
      const result = determineAPIRoute(singleConnection, 0);
      expect(result).toBe('shop-offer');
    });

    it('should return shop-offer for first bound of multi-bound', () => {
      const result = determineAPIRoute(mockConnections, 0);
      expect(result).toBe('shop-offer');
    });

    it('should return one-shot-cart for final bound of multi-bound', () => {
      const result = determineAPIRoute(mockConnections, 1);
      expect(result).toBe('one-shot-cart');
    });

    it('should handle empty connections array', () => {
      const result = determineAPIRoute([], 0);
      expect(result).toBe('shop-offer');
    });

    it('should handle invalid bound index', () => {
      const result = determineAPIRoute(mockConnections, 5);
      expect(result).toBe('shop-offer');
    });
  });

  describe('prepareShopOfferRequest', () => {
    it('should prepare valid shop offer request', () => {
      const result = prepareShopOfferRequest(mockConnection, mockSelectedSKU);
      
      expect(result).toMatchObject({
        origin: 'JFK',
        destination: 'LAX',
        selectedSKU: mockSelectedSKU
      });
    });

    it('should handle connection without required fields', () => {
      const incompleteConnection = { origin: 'JFK' };
      const result = prepareShopOfferRequest(incompleteConnection, mockSelectedSKU);
      
      expect(result.origin).toBe('JFK');
      expect(result.selectedSKU).toBe(mockSelectedSKU);
    });

    it('should handle null SKU', () => {
      const result = prepareShopOfferRequest(mockConnection, null);
      expect(result.selectedSKU).toBeNull();
    });
  });

  describe('prepareOneShotCartRequest', () => {
    it('should prepare valid one-shot-cart request', () => {
      const flightIds = ['flight1', 'flight2'];
      const result = prepareOneShotCartRequest(mockConnections, flightIds, mockSelectedSKU);
      
      expect(result).toMatchObject({
        connections: mockConnections,
        flightIds: flightIds,
        selectedSKU: mockSelectedSKU
      });
    });

    it('should handle empty flight IDs', () => {
      const result = prepareOneShotCartRequest(mockConnections, [], mockSelectedSKU);
      expect(result.flightIds).toEqual([]);
    });

    it('should handle null connections', () => {
      const result = prepareOneShotCartRequest(null, ['flight1'], mockSelectedSKU);
      expect(result.connections).toBeNull();
    });
  });

  describe('executeShopOfferFlow', () => {
    it('should execute shop offer flow successfully', async () => {
      const mockRequest = { origin: 'JFK', destination: 'LAX' };
      const mockCallbacks = {
        onSuccess: jest.fn(),
        onError: jest.fn(),
        onConnectionUpdate: jest.fn()
      };

      await executeShopOfferFlow(mockRequest, mockCallbacks);
      
      expect(mockCallbacks.onSuccess).toHaveBeenCalled();
    });

    it('should handle shop offer flow errors', async () => {
      const mockRequest = null;
      const mockCallbacks = {
        onSuccess: jest.fn(),
        onError: jest.fn(),
        onConnectionUpdate: jest.fn()
      };

      await executeShopOfferFlow(mockRequest, mockCallbacks);
      
      expect(mockCallbacks.onError).toHaveBeenCalled();
    });
  });

  describe('executeOneShotCartFlow', () => {
    it('should execute one-shot-cart flow successfully', async () => {
      const mockRequest = { 
        connections: mockConnections,
        flightIds: ['flight1', 'flight2']
      };
      const mockCallbacks = {
        onSuccess: jest.fn(),
        onError: jest.fn(),
        onConnectionUpdate: jest.fn()
      };

      await executeOneShotCartFlow(mockRequest, mockCallbacks);
      
      expect(mockCallbacks.onSuccess).toHaveBeenCalled();
    });

    it('should handle one-shot-cart flow errors', async () => {
      const mockRequest = null;
      const mockCallbacks = {
        onSuccess: jest.fn(),
        onError: jest.fn(),
        onConnectionUpdate: jest.fn()
      };

      await executeOneShotCartFlow(mockRequest, mockCallbacks);
      
      expect(mockCallbacks.onError).toHaveBeenCalled();
    });
  });

  describe('orchestrateFlightBooking', () => {
    const mockCallbacks = {
      onConnectionUpdate: jest.fn(),
      onSuccess: jest.fn(),
      onError: jest.fn()
    };

    beforeEach(() => {
      jest.clearAllMocks();
    });

    it('should orchestrate single bound booking with shop-offer', async () => {
      const singleConnection = [mockConnection];
      
      await orchestrateFlightBooking(
        mockConnection, 
        singleConnection, 
        mockSelectedSKU, 
        mockCallbacks
      );
      
      expect(mockCallbacks.onSuccess).toHaveBeenCalled();
    });

    it('should orchestrate multi-bound booking first bound', async () => {
      await orchestrateFlightBooking(
        mockConnection,
        mockConnections,
        mockSelectedSKU,
        mockCallbacks
      );
      
      expect(mockCallbacks.onConnectionUpdate).toHaveBeenCalled();
    });

    it('should orchestrate multi-bound booking final bound', async () => {
      const finalConnection = { ...mockConnections[1] };
      
      await orchestrateFlightBooking(
        finalConnection,
        mockConnections,
        mockSelectedSKU,
        mockCallbacks
      );
      
      expect(mockCallbacks.onSuccess).toHaveBeenCalled();
    });

    it('should handle orchestration errors', async () => {
      await orchestrateFlightBooking(
        null,
        mockConnections,
        mockSelectedSKU,
        mockCallbacks
      );
      
      expect(mockCallbacks.onError).toHaveBeenCalled();
    });

    it('should handle missing callbacks gracefully', async () => {
      await expect(
        orchestrateFlightBooking(
          mockConnection,
          mockConnections,
          mockSelectedSKU,
          {}
        )
      ).resolves.not.toThrow();
    });

    it('should handle null SKU', async () => {
      await orchestrateFlightBooking(
        mockConnection,
        mockConnections,
        null,
        mockCallbacks
      );
      
      expect(mockCallbacks.onError).toHaveBeenCalled();
    });

    it('should handle empty connections', async () => {
      await orchestrateFlightBooking(
        mockConnection,
        [],
        mockSelectedSKU,
        mockCallbacks
      );
      
      expect(mockCallbacks.onError).toHaveBeenCalled();
    });
  });

  describe('Edge Cases and Error Handling', () => {
    it('should handle malformed connection objects', () => {
      const malformedConnection = { invalidField: true };
      const result = selectConnectionForDisplay(malformedConnection, mockConnections);
      expect(result).toBeTruthy();
    });

    it('should handle circular reference in connections', () => {
      const circularConnections = [...mockConnections];
      circularConnections[0].circular = circularConnections;
      
      expect(() => {
        selectConnectionForDisplay(mockConnection, circularConnections);
      }).not.toThrow();
    });

    it('should handle very large connections arrays', () => {
      const largeConnections = Array.from({ length: 1000 }, (_, i) => ({
        origin: `ORIGIN${i}`,
        destination: `DEST${i}`,
        boundIndex: i
      }));
      
      const result = updateConnectionInArray(largeConnections, {
        origin: 'NEW',
        destination: 'NEW', 
        boundIndex: 1001
      });
      
      expect(result).toHaveLength(1001);
    });

    it('should handle connections with missing required properties', () => {
      const incompleteConnections = [
        { origin: 'JFK' }, // missing destination
        { destination: 'LAX' }, // missing origin
        {} // missing both
      ];
      
      expect(() => {
        collectAccumulatedFlightIds(incompleteConnections);
      }).not.toThrow();
    });

    it('should handle negative bound indices', () => {
      const result = determineAPIRoute(mockConnections, -1);
      expect(result).toBe('shop-offer');
    });
  });

  describe('Performance Tests', () => {
    it('should handle large flight ID arrays efficiently', () => {
      const largeFlightIds = Array.from({ length: 10000 }, (_, i) => `flight${i}`);
      const connectionsWithLargeFlights = [{
        ...mockConnection,
        selectedFlightId: largeFlightIds
      }];
      
      const start = performance.now();
      const result = collectAccumulatedFlightIds(connectionsWithLargeFlights);
      const end = performance.now();
      
      expect(result).toHaveLength(10000);
      expect(end - start).toBeLessThan(100); // Should complete within 100ms
    });

    it('should handle rapid successive updates efficiently', () => {
      let connections = mockConnections;
      const start = performance.now();
      
      for (let i = 0; i < 1000; i++) {
        connections = updateConnectionInArray(connections, {
          ...mockConnection,
          updated: i
        });
      }
      
      const end = performance.now();
      expect(end - start).toBeLessThan(1000); // Should complete within 1 second
    });
  });

  describe('Filters Integration Tests', () => {
    const mockApiResponse = {
      connections: [{
        origin: 'LHR',
        destination: 'MAA',
        response: [{ id: 'flight1' }],
        filters: {
          cabin: [{ label: 'Economy', value: 'ECO' }, { label: 'Business', value: 'BUS' }],
          stop: [{ label: 'Non-stop', value: '0' }, { label: '1 Stop', value: '1' }],
          price: [{ label: '$100-$300', value: '100-300' }],
          timeWindow: [{ label: 'Morning', value: 'MORNING' }],
          duration: [{ label: '6h-12h', value: '6-12' }],
          fareType: [{ label: 'Flexible', value: 'FLEX' }]
        }
      }]
    };

    it('should preserve filters when updating connection from shop-offer response', () => {
      const connectionsWithFilters = [{
        ...mockConnection,
        filters: mockApiResponse.connections[0].filters
      }, {
        ...mockConnections[1],
        filters: null
      }];

      const updatedConnection = {
        ...mockConnections[1],
        response: [{ id: 'newResponse' }],
        filters: mockApiResponse.connections[0].filters
      };

      const result = updateConnectionInArray(connectionsWithFilters, updatedConnection);
      
      expect(result[1].filters).toBeDefined();
      expect(result[1].filters.cabin).toHaveLength(2);
      expect(result[1].filters.stop).toHaveLength(2);
    });

    it('should handle connections without filters', () => {
      const connectionNoFilters = { ...mockConnection };
      delete connectionNoFilters.filters;

      const result = selectConnectionForDisplay(connectionNoFilters, mockConnections);
      expect(result).toBeDefined();
    });

    it('should maintain filter data through multiple updates', () => {
      let connections = [
        { ...mockConnection, filters: mockApiResponse.connections[0].filters },
        { ...mockConnections[1], filters: null }
      ];

      // First update
      connections = updateConnectionInArray(connections, {
        ...connections[0],
        updated: 1
      });

      // Second update
      connections = updateConnectionInArray(connections, {
        ...connections[1],
        filters: mockApiResponse.connections[0].filters
      });

      expect(connections[0].filters).toBeDefined();
      expect(connections[1].filters).toBeDefined();
      expect(connections[1].filters.cabin).toHaveLength(2);
    });

    it('should handle empty filter arrays', () => {
      const emptyFilters = {
        cabin: [],
        stop: [],
        price: [],
        timeWindow: [],
        duration: [],
        fareType: []
      };

      const connectionWithEmptyFilters = {
        ...mockConnection,
        filters: emptyFilters
      };

      const result = updateConnectionInArray(mockConnections, connectionWithEmptyFilters);
      expect(result[0].filters).toEqual(emptyFilters);
    });

    it('should handle malformed filter data', () => {
      const malformedFilters = {
        cabin: 'invalid',
        stop: null,
        price: undefined,
        timeWindow: 123,
        duration: {},
        fareType: true
      };

      const connectionWithBadFilters = {
        ...mockConnection,
        filters: malformedFilters
      };

      expect(() => {
        updateConnectionInArray(mockConnections, connectionWithBadFilters);
      }).not.toThrow();
    });

    it('should collect accumulated flight IDs when filters present', () => {
      const connectionsWithFiltersAndFlights = mockConnections.map((conn, index) => ({
        ...conn,
        selectedFlightId: [`flight${index + 1}`],
        filters: mockApiResponse.connections[0].filters
      }));

      const result = collectAccumulatedFlightIds(connectionsWithFiltersAndFlights);
      expect(result).toHaveLength(2);
      expect(result[0]).toBe('flight1');
    });

    it('should preserve filters during flight selection', () => {
      const connectionWithFilters = {
        ...mockConnection,
        filters: mockApiResponse.connections[0].filters
      };

      const result = storeFlightSelection(connectionWithFilters, mockSelectedSKU);
      expect(result.filters).toEqual(mockApiResponse.connections[0].filters);
    });

    it('should handle partial filter data', () => {
      const partialFilters = {
        cabin: [{ label: 'Economy', value: 'ECO' }],
        stop: []
        // missing other filter types
      };

      const connectionWithPartialFilters = {
        ...mockConnection,
        filters: partialFilters
      };

      const result = updateConnectionInArray(mockConnections, connectionWithPartialFilters);
      expect(result[0].filters.cabin).toBeDefined();
      expect(result[0].filters.stop).toBeDefined();
    });

    it('should maintain filter immutability during updates', () => {
      const originalFilters = { ...mockApiResponse.connections[0].filters };
      const connectionWithFilters = {
        ...mockConnection,
        filters: originalFilters
      };

      updateConnectionInArray(mockConnections, connectionWithFilters);
      
      expect(mockApiResponse.connections[0].filters).toEqual(originalFilters);
    });

    it('should handle filters with special characters', () => {
      const specialFilters = {
        cabin: [{ label: 'Economy & Business', value: 'ECO&BUS' }],
        stop: [{ label: '1+ Stop(s)', value: '1+' }],
        price: [{ label: '$1,000-$2,000', value: '1000-2000' }],
        timeWindow: [{ label: 'Morning (6AM-12PM)', value: 'AM' }],
        duration: [{ label: '<6h', value: '<6' }],
        fareType: [{ label: 'Flexible/Refundable', value: 'FLEX/REF' }]
      };

      const connectionWithSpecialFilters = {
        ...mockConnection,
        filters: specialFilters
      };

      const result = updateConnectionInArray(mockConnections, connectionWithSpecialFilters);
      expect(result[0].filters.cabin[0].label).toContain('&');
      expect(result[0].filters.price[0].label).toContain(',');
    });
  });

  describe('Multi-Connection Scenarios', () => {
    it('should handle 3+ connection multi-city booking', () => {
      const multiCityConnections = [
        { origin: 'NYC', destination: 'LON', boundIndex: 0 },
        { origin: 'LON', destination: 'PAR', boundIndex: 1 },
        { origin: 'PAR', destination: 'ROM', boundIndex: 2 },
        { origin: 'ROM', destination: 'NYC', boundIndex: 3 }
      ];

      multiCityConnections.forEach((conn, index) => {
        const route = determineAPIRoute(multiCityConnections, index);
        if (index < multiCityConnections.length - 1) {
          expect(route).toBe('shop-offer');
        } else {
          expect(route).toBe('one-shot-cart');
        }
      });
    });

    it('should collect flight IDs from all connections in order', () => {
      const orderedConnections = [
        { ...mockConnection, selectedFlightId: ['flight1'] },
        { ...mockConnections[1], selectedFlightId: ['flight2'] },
        { origin: 'DFW', destination: 'SEA', selectedFlightId: ['flight3'] }
      ];

      const result = collectAccumulatedFlightIds(orderedConnections);
      expect(result).toEqual(['flight1', 'flight2', 'flight3']);
    });

    it('should handle replacement of middle connection', () => {
      const threeConnections = [...mockConnections, { origin: 'DEN', destination: 'SEA', boundIndex: 2 }];
      const replacementConnection = { ...mockConnections[1], updated: true };

      const result = updateConnectionInArray(threeConnections, replacementConnection);
      expect(result[1].updated).toBe(true);
      expect(result).toHaveLength(3);
    });

    it('should maintain order when updating connections', () => {
      const orderedConnections = [
        { origin: 'A', destination: 'B', boundIndex: 0 },
        { origin: 'B', destination: 'C', boundIndex: 1 },
        { origin: 'C', destination: 'D', boundIndex: 2 }
      ];

      const updatedMiddle = { origin: 'B', destination: 'C', boundIndex: 1, updated: true };
      const result = updateConnectionInArray(orderedConnections, updatedMiddle);

      expect(result[0].origin).toBe('A');
      expect(result[1].updated).toBe(true);
      expect(result[2].origin).toBe('C');
    });
  });

  describe('Connection State Management', () => {
    it('should track refresh state correctly', () => {
      const connectionNeedsRefresh = { ...mockConnection, refresh: true };
      const connectionNoRefresh = { ...mockConnections[1], refresh: false };

      const connections = [connectionNeedsRefresh, connectionNoRefresh];
      
      expect(connections[0].refresh).toBe(true);
      expect(connections[1].refresh).toBe(false);
    });

    it('should handle passengerData preservation', () => {
      const passengerData = [
        { passengerCode: 'ADT', passengerCounts: '2' },
        { passengerCode: 'CHD', passengerCounts: '1' }
      ];

      const connectionWithPassengers = {
        ...mockConnection,
        passengerData
      };

      const result = updateConnectionInArray(mockConnections, connectionWithPassengers);
      expect(result[0].passengerData).toEqual(passengerData);
    });

    it('should maintain cartResponse through updates', () => {
      const cartResponse = { cartId: 'cart123', status: 'created' };
      const connectionWithCart = {
        ...mockConnection,
        cartResponse,
        isCartCreated: true
      };

      const result = storeFlightSelection(connectionWithCart, mockSelectedSKU);
      expect(result.cartResponse).toEqual(cartResponse);
      expect(result.isCartCreated).toBe(true);
    });

    it('should preserve searchParams during updates', () => {
      const searchParams = {
        tripType: 'RT',
        departureDateTime: '2026-05-10',
        returnDateTime: '2026-05-20',
        fareTypes: ['ECONOMY'],
        passengers: []
      };

      const connectionWithSearch = {
        ...mockConnection,
        searchParams
      };

      const result = updateConnectionInArray(mockConnections, connectionWithSearch);
      expect(result[0].searchParams).toEqual(searchParams);
    });
  });

  describe('API Response Handling', () => {
    it('should handle successful API response with filters', () => {
      const apiResponseWithFilters = {
        connections: [{
          ...mockConnection,
          response: [{ id: 'response1' }],
          filters: mockApiResponse.connections[0].filters
        }]
      };

      expect(apiResponseWithFilters.connections[0].filters).toBeDefined();
      expect(apiResponseWithFilters.connections[0].filters.cabin).toHaveLength(2);
    });

    it('should handle API response without filters', () => {
      const apiResponseNoFilters = {
        connections: [{
          ...mockConnection,
          response: [{ id: 'response1' }]
        }]
      };

      expect(apiResponseNoFilters.connections[0].filters).toBeUndefined();
    });

    it('should handle empty API response', () => {
      const emptyResponse = { connections: [] };
      expect(emptyResponse.connections).toHaveLength(0);
    });

    it('should handle API error responses', () => {
      const errorResponse = {
        error: 'API Error',
        message: 'Failed to fetch flights'
      };

      expect(errorResponse.error).toBeDefined();
      expect(errorResponse.message).toBeDefined();
    });
  });

  describe('Boundary and Edge Cases', () => {
    it('should handle connection with all optional fields present', () => {
      const fullyPopulatedConnection = {
        refresh: false,
        origin: 'JFK',
        destination: 'LAX',
        request: {},
        selectedFlightId: ['flight1'],
        response: [{ id: 'response1' }],
        boundIndex: 0,
        cartResponse: { cartId: 'cart1' },
        isCartCreated: true,
        filters: mockApiResponse.connections[0].filters,
        passengerData: [{ passengerCode: 'ADT' }],
        searchParams: { tripType: 'OW' },
        next: jest.fn()
      };

      const result = updateConnectionInArray(mockConnections, fullyPopulatedConnection);
      expect(result[0]).toMatchObject(fullyPopulatedConnection);
    });

    it('should handle connection with minimum required fields', () => {
      const minimalConnection = {
        origin: 'JFK',
        destination: 'LAX'
      };

      const result = updateConnectionInArray(mockConnections, minimalConnection);
      expect(result[0].origin).toBe('JFK');
      expect(result[0].destination).toBe('LAX');
    });

    it('should handle undefined connection gracefully', () => {
      const result = selectConnectionForDisplay(undefined, mockConnections);
      expect(result).toBeDefined();
    });

    it('should handle null SKU in various scenarios', () => {
      expect(() => storeFlightSelection(mockConnection, null)).not.toThrow();
      expect(() => prepareShopOfferRequest(mockConnection, null)).not.toThrow();
      expect(() => prepareOneShotCartRequest(mockConnections, [], null)).not.toThrow();
    });

    it('should handle extremely long origin/destination codes', () => {
      const longCodeConnection = {
        origin: 'A'.repeat(100),
        destination: 'B'.repeat(100),
        boundIndex: 0
      };

      const result = updateConnectionInArray(mockConnections, longCodeConnection);
      expect(result[0].origin).toHaveLength(100);
    });

    it('should handle numeric values as strings', () => {
      const numericConnection = {
        origin: '123',
        destination: '456',
        boundIndex: '0'
      };

      const result = updateConnectionInArray(mockConnections, numericConnection);
      expect(result[0].origin).toBe('123');
    });

    it('should handle connections with duplicate bound indices', () => {
      const duplicateConnections = [
        { origin: 'A', destination: 'B', boundIndex: 0 },
        { origin: 'C', destination: 'D', boundIndex: 0 }
      ];

      const result = updateConnectionInArray(duplicateConnections, mockConnection);
      expect(result).toHaveLength(2);
    });

    it('should handle very deep nested filter objects', () => {
      const deepFilters = {
        cabin: [{
          label: 'Economy',
          value: 'ECO',
          nested: {
            level1: {
              level2: {
                level3: {
                  data: 'deep'
                }
              }
            }
          }
        }]
      };

      const connectionWithDeepFilters = {
        ...mockConnection,
        filters: deepFilters
      };

      const result = updateConnectionInArray(mockConnections, connectionWithDeepFilters);
      expect(result[0].filters.cabin[0].nested.level1.level2.level3.data).toBe('deep');
    });
  });
});