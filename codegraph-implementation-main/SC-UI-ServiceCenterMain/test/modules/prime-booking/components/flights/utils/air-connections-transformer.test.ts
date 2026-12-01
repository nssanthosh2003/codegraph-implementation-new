import {
  transformAirConnectionsToFlights,
  processAndStoreAirConnections,
  processOneShotCartWithAirConnections,
  getCurrentAirConnections,
} from '@/modules/prime-booking/components/flights/utils/air-connections-transformer';

import { useGlobalStore } from '@/common/store/store/globalStore';

const setFlightOffers = jest.fn();
const setOneShotCartResponse = jest.fn();
const getState = jest.fn(() => ({
  setFlightOffers,
  setOneShotCartResponse,
  connections: [],
}));

jest.mock('@/common/store/store/globalStore', () => ({
  useGlobalStore: {
    getState: jest.fn(),
  },
}));

describe('air-connections-transformer', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (useGlobalStore.getState as jest.Mock).mockImplementation(getState);
  });

  describe('transformAirConnectionsToFlights', () => {
    it('should return failure when cartResponse is null', () => {
      const result = transformAirConnectionsToFlights(null as any);
      expect(result.success).toBe(false);
      expect(result.flights).toBeNull();
      expect(result.connections).toEqual([]);
    });

    it('should return failure when air connections are missing', () => {
      const result = transformAirConnectionsToFlights({ response: {} } as any);
      expect(result.success).toBe(false);
    });

    it('should return failure when response is undefined', () => {
      const result = transformAirConnectionsToFlights({} as any);
      expect(result.success).toBe(false);
    });

    it('should transform air connections successfully', () => {
      const cartResponse: any = {
        response: {
          air: {
            connections: [
              {
                flights: [{ id: 'FL001' }, { id: 'FL002' }],
              },
            ],
          },
        },
        dataList: {
          flights: {
            FL001: {
              departure: { locationCode: 'JFK' },
              arrival: { locationCode: 'LAX' },
            },
            FL002: {
              departure: { locationCode: 'LAX' },
              arrival: { locationCode: 'SFO' },
            },
          },
        },
      };

      const result = transformAirConnectionsToFlights(cartResponse);
      expect(result.success).toBe(true);
      expect(result.flights).not.toBeNull();
      expect(result.connections).toHaveLength(1);
    });

    it('should map departure and arrival locations from dataList', () => {
      const cartResponse: any = {
        response: {
          air: {
            connections: [
              { flights: [{ id: 'FL001' }] },
            ],
          },
        },
        dataList: {
          flights: {
            FL001: {
              departure: { locationCode: 'JFK' },
              arrival: { locationCode: 'LAX' },
            },
          },
        },
      };

      const result = transformAirConnectionsToFlights(cartResponse);
      expect(result.success).toBe(true);
      const flightSegments = result.flights?.flightsData?.[0]?.flightsegments;
      expect(flightSegments?.[0]?.depature).toBe('JFK');
      expect(flightSegments?.[0]?.arrival).toBe('LAX');
    });

    it('should handle connection with no flights', () => {
      const cartResponse: any = {
        response: {
          air: {
            connections: [{ flights: [] }],
          },
        },
        dataList: { flights: {} },
      };

      const result = transformAirConnectionsToFlights(cartResponse);
      expect(result.success).toBe(true);
      expect(result.flights?.flightsData?.[0]?.flightsegments).toEqual([]);
    });

    it('should handle missing dataList', () => {
      const cartResponse: any = {
        response: {
          air: {
            connections: [{ flights: [{ id: 'FL001' }] }],
          },
        },
      };

      const result = transformAirConnectionsToFlights(cartResponse);
      expect(result.success).toBe(true);
    });

    it('should handle multiple connections', () => {
      const cartResponse: any = {
        response: {
          air: {
            connections: [
              { flights: [{ id: 'FL001' }] },
              { flights: [{ id: 'FL002' }] },
            ],
          },
        },
        dataList: { flights: {} },
      };

      const result = transformAirConnectionsToFlights(cartResponse);
      expect(result.flights?.flightsData).toHaveLength(2);
      expect(result.connections).toHaveLength(2);
    });

    it('should use depature field from dataList when available', () => {
      const cartResponse: any = {
        response: {
          air: {
            connections: [{ flights: [{ id: 'FL001' }] }],
          },
        },
        dataList: {
          flights: {
            FL001: { depature: 'JFK', arrival: 'LAX' },
          },
        },
      };

      const result = transformAirConnectionsToFlights(cartResponse);
      expect(result.success).toBe(true);
      expect(result.flights?.flightsData[0].flightsegments[0]).toMatchObject({
        flightId: 0,
        depature: 'JFK',
        arrival: 'LAX',
      });
    });

    it('should use empty values for missing flight lookup data', () => {
      const result = transformAirConnectionsToFlights({
        response: { air: { connections: [{ flights: [{ id: '123' }] }] } },
      } as any);

      expect(result.flights?.flightsData[0].flightsegments[0]).toEqual({
        flightId: 123,
        depature: '',
        arrival: '',
      });
    });

    it('should handle a connection without a flights array', () => {
      const result = transformAirConnectionsToFlights({
        response: { air: { connections: [{}] } },
      } as any);

      expect(result.flights?.flightsData[0].flightsegments).toEqual([]);
    });

    it('should return failure when reading connections throws', () => {
      const cartResponse = { response: { air: {} } } as any;
      Object.defineProperty(cartResponse.response.air, 'connections', {
        get: () => { throw new Error('bad response'); },
      });

      expect(transformAirConnectionsToFlights(cartResponse)).toEqual({
        flights: null,
        connections: [],
        success: false,
      });
    });
  });

  describe('processAndStoreAirConnections', () => {
    it('should return false for null response', () => {
      const result = processAndStoreAirConnections(null as any);
      expect(result).toBe(false);
    });

    it('should return true when processing succeeds', () => {
      const cartResponse: any = {
        response: {
          air: {
            connections: [{ flights: [{ id: 'FL001' }] }],
          },
        },
        dataList: {
          flights: {
            FL001: { departure: { locationCode: 'JFK' }, arrival: { locationCode: 'LAX' } },
          },
        },
      };

      const result = processAndStoreAirConnections(cartResponse);
      expect(result).toBe(true);
      expect(setFlightOffers).toHaveBeenCalledWith({
        connections: [expect.objectContaining({
          flightsData: expect.objectContaining({ flightsegments: expect.any(Array) }),
        })],
      });
    });

    it('should return false when transformation fails', () => {
      const result = processAndStoreAirConnections({ response: {} } as any);
      expect(result).toBe(false);
    });

    it('should return false when the store update throws', () => {
      setFlightOffers.mockImplementationOnce(() => { throw new Error('store error'); });
      const cartResponse = {
        response: { air: { connections: [{ flights: [] }] } },
      } as any;

      expect(processAndStoreAirConnections(cartResponse)).toBe(false);
    });
  });

  describe('processOneShotCartWithAirConnections', () => {
    it('should reject a missing response', () => {
      expect(processOneShotCartWithAirConnections(null as any)).toEqual({
        checkoutId: null,
        isSecureFlight: false,
        airConnectionsProcessed: false,
        success: false,
      });
    });

    it('should store the cart and process nested secure-flight data', () => {
      const cartResponse = {
        response: {
          checkoutId: 'checkout-1',
          air: { isSecureFlight: true, connections: [] },
        },
      } as any;

      expect(processOneShotCartWithAirConnections(cartResponse)).toEqual({
        checkoutId: 'checkout-1',
        isSecureFlight: true,
        airConnectionsProcessed: true,
        success: true,
      });
      expect(setOneShotCartResponse).toHaveBeenCalledWith(cartResponse);
    });

    it('should use top-level secure-flight data and default checkout ID', () => {
      const result = processOneShotCartWithAirConnections({
        response: { isSecureFlight: true },
      } as any);

      expect(result).toMatchObject({ checkoutId: null, isSecureFlight: true, success: true });
      expect(result.airConnectionsProcessed).toBe(false);
    });

    it('should return failure when storing the cart throws', () => {
      setOneShotCartResponse.mockImplementationOnce(() => { throw new Error('store error'); });

      expect(processOneShotCartWithAirConnections({ response: {} } as any).success).toBe(false);
    });
  });

  describe('getCurrentAirConnections', () => {
    it('should count connections and all transformed segments', () => {
      (useGlobalStore.getState as jest.Mock).mockReturnValueOnce({
        connections: [
          { flightsData: { flightsegments: [{}, {}] } },
          { flightsData: { flightsegments: [{}] } },
          {},
        ],
      });

      expect(getCurrentAirConnections()).toMatchObject({ flightsCount: 3, segmentsCount: 3 });
    });

    it('should default missing connections to an empty array', () => {
      (useGlobalStore.getState as jest.Mock).mockReturnValueOnce({ connections: undefined });

      expect(getCurrentAirConnections()).toEqual({
        connections: [],
        flightsCount: 0,
        segmentsCount: 0,
      });
    });
  });
});
