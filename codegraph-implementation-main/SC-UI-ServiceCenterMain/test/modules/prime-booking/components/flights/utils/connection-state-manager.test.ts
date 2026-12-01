import {
  getConnectionButtonStates,
  getActiveConnectionData,
  handleConnectionButtonClick,
  updateConnectionsAfterContinue,
  shouldEnableNextConnection,
  ConnectionButtonState
} from '@/modules/prime-booking/components/flights/utils/connection-state-manager';

import { Connection } from '@/modules/prime-booking/components/flights/models/FlightResultLists/flightData.models';

describe('Connection State Manager', () => {
  // Mock connections for testing
  const mockConnection1: Connection = {
    origin: 'MAA',
    destination: 'LHR',
    boundIndex: 0,
    response: [{ id: 'response1' }],
    selectedFlightId: ['flight1'],
    isCartCreated: false
  } as any;

  const mockConnection2: Connection = {
    origin: 'LHR',
    destination: 'MAA',
    boundIndex: 1,
    response: [{ id: 'response2' }],
    selectedFlightId: [],
    isCartCreated: false
  } as any;

  const mockConnections = [mockConnection1, mockConnection2];

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getConnectionButtonStates', () => {
    it('should return button states for all connections', () => {
      const result = getConnectionButtonStates(mockConnections, 0);
      
      expect(result).toHaveLength(2);
      expect(result[0]).toMatchObject({
        index: 0,
        isPrimary: true,
        isDisabled: false,
        hasData: true
      });
      expect(result[1]).toMatchObject({
        index: 1,
        isPrimary: false,
        isDisabled: false,
        hasData: true
      });
    });

    it('should mark active connection as primary', () => {
      const result = getConnectionButtonStates(mockConnections, 1);
      
      expect(result[0].isPrimary).toBe(false);
      expect(result[1].isPrimary).toBe(true);
    });

    it('should disable connection without data', () => {
      const connectionsWithoutData = [
        mockConnection1,
        {
          origin: 'LHR',
          destination: 'MAA',
          boundIndex: 1,
          response: [],
          selectedFlightId: [],
          isCartCreated: false
        } as any
      ];

      const result = getConnectionButtonStates(connectionsWithoutData, 0);
      
      expect(result[0].isDisabled).toBe(false); // First is always enabled
      expect(result[1].isDisabled).toBe(true);  // Second has no data
    });

    it('should always enable first connection', () => {
      const connectionNoData = [
        {
          origin: 'MAA',
          destination: 'LHR',
          boundIndex: 0,
          response: [],
          selectedFlightId: [],
          isCartCreated: false
        } as any
      ];

      const result = getConnectionButtonStates(connectionNoData, 0);
      
      expect(result[0].isDisabled).toBe(false);
      expect(result[0].hasData).toBe(false);
    });

    it('should detect hasData when response exists', () => {
      const withResponse = [
        {
          origin: 'MAA',
          destination: 'LHR',
          response: [{ id: 'flight1' }],
          selectedFlightId: []
        } as any
      ];

      const result = getConnectionButtonStates(withResponse, 0);
      expect(result[0].hasData).toBe(true);
    });

    it('should detect hasData when selectedFlightId exists', () => {
      const withSelectedFlight = [
        {
          origin: 'MAA',
          destination: 'LHR',
          response: [],
          selectedFlightId: ['flight1']
        } as any
      ];

      const result = getConnectionButtonStates(withSelectedFlight, 0);
      expect(result[0].hasData).toBe(true);
    });

    it('should detect hasData when isCartCreated is true', () => {
      const withCart = [
        {
          origin: 'MAA',
          destination: 'LHR',
          response: [],
          selectedFlightId: [],
          isCartCreated: true
        } as any
      ];

      const result = getConnectionButtonStates(withCart, 0);
      expect(result[0].hasData).toBe(true);
    });

    it('should handle empty connections array', () => {
      const result = getConnectionButtonStates([], 0);
      expect(result).toEqual([]);
    });

    it('should handle null response', () => {
      const withNullResponse = [
        {
          origin: 'MAA',
          destination: 'LHR',
          response: null,
          selectedFlightId: []
        } as any
      ];

      const result = getConnectionButtonStates(withNullResponse, 0);
      expect(result[0].hasData).toBe(false);
    });

    it('should handle undefined selectedFlightId', () => {
      const withUndefinedFlight = [
        {
          origin: 'MAA',
          destination: 'LHR',
          response: [],
          selectedFlightId: undefined
        } as any
      ];

      const result = getConnectionButtonStates(withUndefinedFlight, 0);
      expect(result[0].hasData).toBe(false);
    });

    it('should handle 3+ connections', () => {
      const threeConnections = [
        mockConnection1,
        mockConnection2,
        {
          origin: 'MAA',
          destination: 'NYC',
          boundIndex: 2,
          response: [{ id: 'response3' }]
        } as any
      ];

      const result = getConnectionButtonStates(threeConnections, 1);
      
      expect(result).toHaveLength(3);
      expect(result[0].isPrimary).toBe(false);
      expect(result[1].isPrimary).toBe(true);
      expect(result[2].isPrimary).toBe(false);
    });

    it('should handle negative active index', () => {
      const result = getConnectionButtonStates(mockConnections, -1);
      
      expect(result.every(r => !r.isPrimary)).toBe(true);
    });

    it('should handle active index beyond array length', () => {
      const result = getConnectionButtonStates(mockConnections, 99);
      
      expect(result.every(r => !r.isPrimary)).toBe(true);
    });

    it('should maintain immutability', () => {
      const originalConnections = [...mockConnections];
      getConnectionButtonStates(mockConnections, 0);
      
      expect(mockConnections).toEqual(originalConnections);
    });

    it('should handle all connections without data except first', () => {
      const noDataConnections = [
        { origin: 'A', destination: 'B', response: [{}], boundIndex: 0 },
        { origin: 'C', destination: 'D', response: [], boundIndex: 1 },
        { origin: 'E', destination: 'F', response: [], boundIndex: 2 }
      ] as any[];

      const result = getConnectionButtonStates(noDataConnections, 0);
      
      expect(result[0].isDisabled).toBe(false);
      expect(result[1].isDisabled).toBe(true);
      expect(result[2].isDisabled).toBe(true);
    });
  });

  describe('getActiveConnectionData', () => {
    it('should return correct active connection', () => {
      const result = getActiveConnectionData(mockConnections, 0);
      expect(result).toEqual(mockConnection1);
    });

    it('should return second connection when activeIndex is 1', () => {
      const result = getActiveConnectionData(mockConnections, 1);
      expect(result).toEqual(mockConnection2);
    });

    it('should handle index 0', () => {
      const result = getActiveConnectionData(mockConnections, 0);
      expect(result.origin).toBe('MAA');
      expect(result.destination).toBe('LHR');
    });

    it('should return undefined for invalid index', () => {
      const result = getActiveConnectionData(mockConnections, 99);
      expect(result).toBeUndefined();
    });

    it('should return undefined for negative index', () => {
      const result = getActiveConnectionData(mockConnections, -1);
      expect(result).toBeUndefined();
    });

    it('should handle empty connections array', () => {
      const result = getActiveConnectionData([], 0);
      expect(result).toBeUndefined();
    });

    it('should preserve connection properties', () => {
      const result = getActiveConnectionData(mockConnections, 0);
      
      expect(result.response).toBeDefined();
      expect(result.selectedFlightId).toBeDefined();
      expect(result.boundIndex).toBe(0);
    });

    it('should not mutate original connections', () => {
      const original = [...mockConnections];
      getActiveConnectionData(mockConnections, 0);
      
      expect(mockConnections).toEqual(original);
    });
  });

  describe('handleConnectionButtonClick', () => {
    it('should return new index when clicking enabled button', () => {
      const result = handleConnectionButtonClick(mockConnections, 1, 0);
      expect(result).toBe(1);
    });

    it('should return null when clicking same button', () => {
      const result = handleConnectionButtonClick(mockConnections, 0, 0);
      expect(result).toBeNull();
    });

    it('should return null when clicking disabled button (no data)', () => {
      const connectionsNoData = [
        mockConnection1,
        {
          origin: 'LHR',
          destination: 'MAA',
          response: [],
          selectedFlightId: []
        } as any
      ];

      const result = handleConnectionButtonClick(connectionsNoData, 1, 0);
      expect(result).toBeNull();
    });

    it('should allow click when connection has response', () => {
      const result = handleConnectionButtonClick(mockConnections, 0, 1);
      expect(result).toBe(0);
    });

    it('should allow click when connection has selectedFlightId', () => {
      const connectionsWithFlight = [
        {
          origin: 'MAA',
          destination: 'LHR',
          response: [],
          selectedFlightId: ['flight1']
        } as any,
        mockConnection2
      ];

      const result = handleConnectionButtonClick(connectionsWithFlight, 0, 1);
      expect(result).toBe(0);
    });

    it('should allow click when isCartCreated is true', () => {
      const connectionsWithCart = [
        mockConnection1,
        {
          origin: 'LHR',
          destination: 'MAA',
          response: [],
          selectedFlightId: [],
          isCartCreated: true
        } as any
      ];

      const result = handleConnectionButtonClick(connectionsWithCart, 1, 0);
      expect(result).toBe(1);
    });

    it('should handle clicking forward', () => {
      const result = handleConnectionButtonClick(mockConnections, 1, 0);
      expect(result).toBe(1);
    });

    it('should handle clicking backward', () => {
      const result = handleConnectionButtonClick(mockConnections, 0, 1);
      expect(result).toBe(0);
    });

    it('should handle invalid clicked index', () => {
      const result = handleConnectionButtonClick(mockConnections, 99, 0);
      expect(result).toBeNull();
    });

    it('should handle negative clicked index', () => {
      const result = handleConnectionButtonClick(mockConnections, -1, 0);
      expect(result).toBeNull();
    });

    it('should handle empty connections array', () => {
      const result = handleConnectionButtonClick([], 0, 0);
      expect(result).toBeNull();
    });

    it('should not mutate connections array', () => {
      const original = [...mockConnections];
      handleConnectionButtonClick(mockConnections, 1, 0);
      
      expect(mockConnections).toEqual(original);
    });

    it('should handle null connection properties gracefully', () => {
      const nullConnections = [
        {
          origin: 'MAA',
          destination: 'LHR',
          response: null,
          selectedFlightId: null
        } as any
      ];

      const result = handleConnectionButtonClick(nullConnections, 0, 0);
      expect(result).toBeNull();
    });

    it('should handle 3+ connections', () => {
      const threeConnections = [
        mockConnection1,
        mockConnection2,
        {
          origin: 'NYC',
          destination: 'LAX',
          response: [{ id: 'flight3' }]
        } as any
      ];

      expect(handleConnectionButtonClick(threeConnections, 0, 2)).toBe(0);
      expect(handleConnectionButtonClick(threeConnections, 1, 0)).toBe(1);
      expect(handleConnectionButtonClick(threeConnections, 2, 1)).toBe(2);
    });
  });

  describe('updateConnectionsAfterContinue', () => {
    it('should switch to next connection when available', () => {
      const result = updateConnectionsAfterContinue(mockConnections, 0, 1);
      
      expect(result.newActiveIndex).toBe(1);
      expect(result.updatedConnections).toEqual(mockConnections);
    });

    it('should stay on current when next unavailable', () => {
      const result = updateConnectionsAfterContinue(mockConnections, 1, 2);
      
      expect(result.newActiveIndex).toBe(1);
      expect(result.updatedConnections).toEqual(mockConnections);
    });

    it('should handle first connection continue', () => {
      const result = updateConnectionsAfterContinue(mockConnections, 0, 1);
      
      expect(result.newActiveIndex).toBe(1);
    });

    it('should handle last connection continue', () => {
      const result = updateConnectionsAfterContinue(mockConnections, 1, 2);
      
      expect(result.newActiveIndex).toBe(1);
    });

    it('should handle single connection', () => {
      const singleConnection = [mockConnection1];
      const result = updateConnectionsAfterContinue(singleConnection, 0, 1);
      
      expect(result.newActiveIndex).toBe(0);
      expect(result.updatedConnections).toEqual(singleConnection);
    });

    it('should handle 3+ connections', () => {
      const threeConnections = [
        mockConnection1,
        mockConnection2,
        {
          origin: 'NYC',
          destination: 'LAX',
          response: []
        } as any
      ];

      const result1 = updateConnectionsAfterContinue(threeConnections, 0, 1);
      expect(result1.newActiveIndex).toBe(1);

      const result2 = updateConnectionsAfterContinue(threeConnections, 1, 2);
      expect(result2.newActiveIndex).toBe(2);

      const result3 = updateConnectionsAfterContinue(threeConnections, 2, 3);
      expect(result3.newActiveIndex).toBe(2);
    });

    it('should not mutate original connections', () => {
      const original = [...mockConnections];
      updateConnectionsAfterContinue(mockConnections, 0, 1);
      
      expect(mockConnections).toEqual(original);
    });

    it('should handle empty connections array', () => {
      const result = updateConnectionsAfterContinue([], 0, 1);
      
      expect(result.newActiveIndex).toBe(0);
      expect(result.updatedConnections).toEqual([]);
    });

    it('should handle edge case where nextIndex equals length', () => {
      const result = updateConnectionsAfterContinue(mockConnections, 1, 2);
      
      expect(result.newActiveIndex).toBe(1);
    });

    it('should handle edge case where nextIndex beyond length', () => {
      const result = updateConnectionsAfterContinue(mockConnections, 1, 99);
      
      expect(result.newActiveIndex).toBe(1);
    });

    it('should handle negative indices', () => {
      const result = updateConnectionsAfterContinue(mockConnections, -1, 0);
      
      expect(result.newActiveIndex).toBe(0);
    });
  });

  describe('shouldEnableNextConnection', () => {
    const mockApiResponse = {
      response: [{ id: 'flight1' }]
    };

    it('should return true when next connection exists with data', () => {
      const result = shouldEnableNextConnection(mockConnections, 0, mockApiResponse);
      expect(result).toBe(true);
    });

    it('should return false when no next connection', () => {
      const result = shouldEnableNextConnection(mockConnections, 1, mockApiResponse);
      expect(result).toBe(false);
    });

    it('should return false when API response is empty', () => {
      const emptyResponse = { response: [] };
      const result = shouldEnableNextConnection(mockConnections, 0, emptyResponse);
      expect(result).toBe(false);
    });

    it('should return false when API response is null', () => {
      const result = shouldEnableNextConnection(mockConnections, 0, null);
      expect(result).toBe(false);
    });

    it('should return false when API response is undefined', () => {
      const result = shouldEnableNextConnection(mockConnections, 0, undefined);
      expect(result).toBe(false);
    });

    it('should return false when API response has no response property', () => {
      const noResponseProp = { data: {} };
      const result = shouldEnableNextConnection(mockConnections, 0, noResponseProp);
      expect(result).toBe(false);
    });

    it('should handle single connection', () => {
      const singleConnection = [mockConnection1];
      const result = shouldEnableNextConnection(singleConnection, 0, mockApiResponse);
      expect(result).toBe(false);
    });

    it('should handle 3+ connections', () => {
      const threeConnections = [
        mockConnection1,
        mockConnection2,
        {
          origin: 'NYC',
          destination: 'LAX',
          response: []
        } as any
      ];

      expect(shouldEnableNextConnection(threeConnections, 0, mockApiResponse)).toBe(true);
      expect(shouldEnableNextConnection(threeConnections, 1, mockApiResponse)).toBe(true);
      expect(shouldEnableNextConnection(threeConnections, 2, mockApiResponse)).toBe(false);
    });

    it('should handle empty connections array', () => {
      const result = shouldEnableNextConnection([], 0, mockApiResponse);
      expect(result).toBe(false);
    });

    it('should handle negative current index', () => {
      const result = shouldEnableNextConnection(mockConnections, -1, mockApiResponse);
      expect(result).toBe(true); // Next would be 0
    });

    it('should handle API response with multiple data items', () => {
      const multiResponse = {
        response: [
          { id: 'flight1' },
          { id: 'flight2' },
          { id: 'flight3' }
        ]
      };
      const result = shouldEnableNextConnection(mockConnections, 0, multiResponse);
      expect(result).toBe(true);
    });

    it('should return false when last connection', () => {
      const result = shouldEnableNextConnection(mockConnections, 1, mockApiResponse);
      expect(result).toBe(false);
    });
  });

  describe('Integration Tests', () => {
    it('should handle complete flow from button click to update', () => {
      // Start with connection 0 active
      let activeIndex = 0;
      const buttonStates = getConnectionButtonStates(mockConnections, activeIndex);
      
      expect(buttonStates[0].isPrimary).toBe(true);
      expect(buttonStates[1].isDisabled).toBe(false);

      // Click second button
      const newIndex = handleConnectionButtonClick(mockConnections, 1, activeIndex);
      expect(newIndex).toBe(1);

      // Get updated button states
      const updatedStates = getConnectionButtonStates(mockConnections, newIndex!);
      expect(updatedStates[0].isPrimary).toBe(false);
      expect(updatedStates[1].isPrimary).toBe(true);
    });

    it('should handle continue flow with API response', () => {
      const apiResponse = { response: [{ id: 'flight1' }] };
      
      // Check if next should be enabled
      const shouldEnable = shouldEnableNextConnection(mockConnections, 0, apiResponse);
      expect(shouldEnable).toBe(true);

      // Update connections
      const { newActiveIndex, updatedConnections } = updateConnectionsAfterContinue(
        mockConnections,
        0,
        1
      );

      expect(newActiveIndex).toBe(1);
      expect(updatedConnections).toHaveLength(2);

      // Verify button states
      const states = getConnectionButtonStates(updatedConnections, newActiveIndex);
      expect(states[1].isPrimary).toBe(true);
    });

    it('should handle multi-connection booking flow', () => {
      const threeConnections = [
        { origin: 'A', destination: 'B', response: [{}], boundIndex: 0 },
        { origin: 'B', destination: 'C', response: [], boundIndex: 1 },
        { origin: 'C', destination: 'D', response: [], boundIndex: 2 }
      ] as any[];

      // Start at first connection
      let activeIndex = 0;
      let states = getConnectionButtonStates(threeConnections, activeIndex);
      expect(states[0].isDisabled).toBe(false);
      expect(states[1].isDisabled).toBe(true);
      expect(states[2].isDisabled).toBe(true);

      // Add data to second connection
      threeConnections[1].response = [{ id: 'flight2' }];
      states = getConnectionButtonStates(threeConnections, activeIndex);
      expect(states[1].isDisabled).toBe(false);

      // Switch to second
      activeIndex = handleConnectionButtonClick(threeConnections, 1, activeIndex)!;
      expect(activeIndex).toBe(1);

      // Add data to third
      threeConnections[2].selectedFlightId = ['flight3'];
      states = getConnectionButtonStates(threeConnections, activeIndex);
      expect(states[2].isDisabled).toBe(false);

      // Switch to third
      activeIndex = handleConnectionButtonClick(threeConnections, 2, activeIndex)!;
      expect(activeIndex).toBe(2);
    });
  });

  describe('Edge Cases and Error Handling', () => {
    it('should handle malformed connection objects', () => {
      const malformed = [
        { origin: 'A' }, // Missing required fields
        { destination: 'B' }, // Missing required fields
        {} // Empty object
      ] as any[];

      expect(() => getConnectionButtonStates(malformed, 0)).not.toThrow();
      expect(() => handleConnectionButtonClick(malformed, 1, 0)).not.toThrow();
    });

    it('should handle circular references', () => {
      const circular: any = {
        origin: 'A',
        destination: 'B',
        response: []
      };
      circular.self = circular;

      const connections = [circular];
      
      expect(() => getConnectionButtonStates(connections, 0)).not.toThrow();
    });

    it('should handle very large connection arrays', () => {
      const largeConnections = Array.from({ length: 100 }, (_, i) => ({
        origin: `ORIGIN${i}`,
        destination: `DEST${i}`,
        response: i % 2 === 0 ? [{ id: `flight${i}` }] : [],
        boundIndex: i
      })) as any[];

      const start = performance.now();
      const states = getConnectionButtonStates(largeConnections, 50);
      const end = performance.now();

      expect(states).toHaveLength(100);
      expect(end - start).toBeLessThan(100); // Should be fast
    });

    it('should handle concurrent state updates', () => {
      const connections = [...mockConnections];
      
      // Simulate rapid state changes
      for (let i = 0; i < 100; i++) {
        getConnectionButtonStates(connections, i % 2);
        handleConnectionButtonClick(connections, i % 2, (i + 1) % 2);
      }

      // Should complete without errors
      expect(connections).toHaveLength(2);
    });
  });
});
