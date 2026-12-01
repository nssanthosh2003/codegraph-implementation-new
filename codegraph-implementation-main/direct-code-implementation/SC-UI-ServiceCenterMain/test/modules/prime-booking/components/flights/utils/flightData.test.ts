import {
  createConnectionsArray,
  buildRequestForBound,
  updateConnectionResponse,
  storeApiResponseInConnections,
  processFlightSearchData,
  processConnectionForFarecard,
  processSecondConnection,
} from '@/modules/prime-booking/components/flights/utils/flightData';
import { FlightSearchService } from '@/shared/services/flightSearch';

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
  convertToISODateTime: jest.fn((d) => d === 'invalid' ? 'invalid' : d),
  isValidISODateTime: jest.fn((d) => d !== 'invalid'),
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

    it('invokes the generated next callbacks for both bound types', () => {
      const connections = createConnectionsArray(
        'JFK', 'LAX', '2026-05-10', '2026-05-20', true, ['Economy'], null, mockPassengers
      )
      expect(() => connections[0].next(1)).not.toThrow()
      expect(() => connections[1].next(['SKU1', 'SKU2'])).not.toThrow()
    })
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

    describe('processFlightSearchData', () => {
    beforeEach(() => jest.clearAllMocks())

    it('rejects missing required search data', async () => {
      await expect(processFlightSearchData('', 'LAX', '2026-05-10', null, false, ['Economy'], null, mockPassengers as any)).rejects.toThrow('Missing required search data')
    })

    it('returns API connections for a successful search', async () => {
      ;(FlightSearchService.searchFlights as jest.Mock).mockResolvedValue({ connections: [{ origin: 'JFK', destination: 'LAX', response: [] }], info: { search: true } })
      const result = await processFlightSearchData('JFK', 'LAX', '2026-05-10', null, false, ['Economy'], null, mockPassengers as any)
      expect(result.info).toEqual({ search: true })
      expect(result.connections).toHaveLength(1)
    })

    it('creates a fallback round-trip response when API returns one connection', async () => {
      ;(FlightSearchService.searchFlights as jest.Mock).mockResolvedValue({ connections: [{ origin: 'JFK', destination: 'LAX', response: [{ id: 'F1' }] }], info: {} })
      const result = await processFlightSearchData('JFK', 'LAX', '2026-05-10', '2026-05-20', true, ['Economy'], 'PROMO10', mockPassengers as any, { from: 'LAX', to: 'JFK', departureDate: '2026-05-20' })
      expect(result.connections).toHaveLength(2)
      expect(result.connections[0].response).toEqual([{ id: 'F1' }])
      expect(() => result.connections[0].next(1)).not.toThrow()
    })

    it('returns manual connections with an error message on search failure', async () => {
      ;(FlightSearchService.searchFlights as jest.Mock).mockRejectedValue({ errors: [{ message: 'NO FLIGHTS FOUND' }] })
      const result = await processFlightSearchData('JFK', 'LAX', '2026-05-10', '2026-05-20', true, ['Economy'], null, mockPassengers as any)
      expect(result.connections).toHaveLength(2)
      expect((result.connections[0] as any).error.message).toBe('NO FLIGHTS FOUND')
    })

    it('uses plain Error message for search failure fallback', async () => {
      ;(FlightSearchService.searchFlights as jest.Mock).mockRejectedValue(new Error('Search unavailable'))
      const result = await processFlightSearchData('JFK', 'LAX', '2026-05-10', null, false, ['Economy'], null, mockPassengers as any)
      expect((result.connections[0] as any).error.message).toBe('Search unavailable')
    })

    it('handles nested JSON and GraphQL error structures', async () => {
      ;(FlightSearchService.searchFlights as jest.Mock).mockRejectedValue({ graphQLErrors: [{ message: '{"errors":[{"message":"GRAPHQL FAILURE"}]}' }] })
      const result = await processFlightSearchData('JFK', 'LAX', '2026-05-10', null, false, ['Economy'], null, mockPassengers as any)
      expect((result.connections[0] as any).error.message).toBe('GRAPHQL FAILURE')
    })

    it.each([
      [{ networkError: { result: { errors: [{ message: '400 - {"errors":[{"message":"NESTED NETWORK"}]}' }] } } }, 'NESTED NETWORK'],
      [{ networkError: { result: { errors: [{ message: '400 - {"errors":[{}]}' }] } } }, '400 - {"errors":[{}]}'],
      [{ networkError: { result: { errors: [{ message: '400 - {"errors":{}}' }] } } }, '400 - {"errors":{}}'],
      [{ cause: { result: { errors: [{ message: 'CAUSE RESPONSE' }] } } }, 'CAUSE RESPONSE'],
      [{ cause: { result: { errors: [{ message: '500 - {"errors":[{"message":"CAUSE NESTED"}]}' }] } } }, 'CAUSE NESTED'],
      [{ errors: [{ message: 'Backend returned {"errors":[{"message":"EMBEDDED JSON"}]}' }] }, 'EMBEDDED JSON'],
      [{ networkError: { result: { errors: [{ message: 'NETWORK PLAIN MESSAGE' }] } } }, 'NETWORK PLAIN MESSAGE'],
      [{ errors: [{ message: '400 - invalid-json' }] }, '400 - invalid-json'],
      [{ errors: [{ message: '400 - {"errors":[{"message":"STATUS NESTED"}]}' }] }, 'STATUS NESTED'],
      [{ errors: [{ message: '400 - {"errors":[{}]}' }] }, '400 - {"errors":[{}]}'],
      [{ errors: [{ message: 'Response contains {"other":"value"}' }] }, 'Response contains {"other":"value"}'],
      [{ graphQLErrors: [{ message: 'GRAPHQL PLAIN MESSAGE' }] }, 'GRAPHQL PLAIN MESSAGE'],
      [{ unexpected: true }, 'Flight search failed'],
    ])('extracts nested search errors from varied response shapes', async (apiError, expectedMessage) => {
      ;(FlightSearchService.searchFlights as jest.Mock).mockRejectedValue(apiError)
      const result = await processFlightSearchData('JFK', 'LAX', '2026-05-10', null, false, ['Economy'], null, mockPassengers as any)
      expect((result.connections[0] as any).error.message).toBe(expectedMessage)
    })

    it.each([
      [{ networkError: { result: { errors: [] } } }, 'Flight search failed'],
      [{ networkError: { result: { errors: [{}] } } }, 'Flight search failed'],
      [{ networkError: { result: { errors: [{ message: '400 - {"errors":[]}' }] } } }, '400 - {"errors":[]}'],
      [{ networkError: { result: { errors: [{ message: '400 - {"errors":[{}]}' }] } } }, '400 - {"errors":[{}]}'],
      [{ cause: { result: { errors: [] } } }, 'Flight search failed'],
      [{ cause: { result: { errors: [{}] } } }, 'Flight search failed'],
      [{ cause: { result: { errors: [{ message: '502 - invalid-json' }] } } }, '502 - invalid-json'],
      [{ errors: [] }, 'Flight search failed'],
      [{ errors: [{}] }, 'Flight search failed'],
      [{ errors: [{ message: 'Not JSON at all' }] }, 'Not JSON at all'],
      [{ graphQLErrors: [] }, 'Flight search failed'],
      [{ graphQLErrors: [{}] }, 'Flight search failed'],
      [new Error('[{"message":"MESSAGE FROM ERROR ARRAY"}]'), '[{"message":"MESSAGE FROM ERROR ARRAY"}]'],
    ])('falls back for incomplete or malformed error payloads', async (apiError, expectedMessage) => {
      ;(FlightSearchService.searchFlights as jest.Mock).mockRejectedValue(apiError)
      const result = await processFlightSearchData('JFK', 'LAX', '2026-05-10', null, false, ['Economy'], null, mockPassengers as any)
      expect((result.connections[0] as any).error.message).toBe(expectedMessage)
    })

    it('accepts a complete two-connection round-trip search response', async () => {
      ;(FlightSearchService.searchFlights as jest.Mock).mockResolvedValue({
        connections: [{ response: [{ id: 'OUT' }] }, { response: [{ id: 'IN' }] }],
        info: { complete: true },
      })
      const result = await processFlightSearchData('JFK', 'LAX', '2026-05-10', '2026-05-20', true, ['Economy'], null, mockPassengers as any)
      expect(result.connections).toHaveLength(2)
      expect(result.connections[1].response).toEqual([{ id: 'IN' }])
    })

    it('passes non-null passenger loyalty and discount values to the service', async () => {
      ;(FlightSearchService.searchFlights as jest.Mock).mockResolvedValue({ connections: [{ response: [] }] })
      const passengers = [{ passengerTypeCode: 'ADT', frequentFlyer: 'FF123', discountCode: 'DISC' }]
      await processFlightSearchData('JFK', 'LAX', '2026-05-10', null, false, ['Business'], '', passengers as any)
      expect(FlightSearchService.searchFlights).toHaveBeenCalledWith(expect.objectContaining({
        passengers: [{ passengerTypeCode: 'ADT', frequentFlyer: 'FF123', discountCode: 'DISC' }],
        promoCode: undefined,
      }))
    })
  })

  describe('processConnectionForFarecard and processSecondConnection', () => {
    beforeEach(() => jest.clearAllMocks())

    const fareConnection = () => ({
      origin: 'JFK', destination: 'LAX', boundIndex: 0, refresh: true, response: [], selectedFlightId: null,
      request: { tripType: 'OW', trips: [{ departureDateTime: '2026-05-10' }], passengers: [{ passengerTypeCode: 'ADT', frequentFlyer: 'null', discountCode: 'null' }], fareTypes: ['Economy'] },
    }) as any

    it('throws for a connection without a request', async () => {
      await expect(processConnectionForFarecard(null as any)).rejects.toThrow('No connection or request found')
    })

    it('processes a matching farecard API response', async () => {
      ;(FlightSearchService.searchFlights as jest.Mock).mockResolvedValue({ connections: [{ origin: 'JFK', destination: 'LAX', response: [{ id: 'F1' }] }] })
      const connection = fareConnection()
      await processConnectionForFarecard(connection, 'SKU1')
      expect(connection.response).toEqual([{ id: 'F1' }])
      expect(connection.selectedFlightId).toEqual([{ FlightIdSlected: 'SKU1' }])
      expect(connection.refresh).toBe(false)
    })

    it('builds a requested-bound API request for a selected second-bound SKU', async () => {
      ;(FlightSearchService.searchFlights as jest.Mock).mockResolvedValue({ connections: [] })
      const connection = { ...fareConnection(), boundIndex: 1 }
      await processConnectionForFarecard(connection, 'SKU-BOUND-2')
      expect(FlightSearchService.searchFlights).toHaveBeenCalledWith(expect.objectContaining({
        selectedFlightProductId: 'SKU-BOUND-2',
      }))
    })

    it('does not clear existing response or selection when refresh is false', async () => {
      ;(FlightSearchService.searchFlights as jest.Mock).mockResolvedValue({ connections: [] })
      const existing = [{ id: 'SAVED' }]
      const connection = { ...fareConnection(), refresh: false, response: existing, selectedFlightId: [{ FlightIdSlected: 'SAVED-SKU' }] }
      await processConnectionForFarecard(connection)
      expect(connection.response).toBe(existing)
      expect(connection.selectedFlightId).toEqual([{ FlightIdSlected: 'SAVED-SKU' }])
    })

    it('ignores an API response with no matching connection', async () => {
      ;(FlightSearchService.searchFlights as jest.Mock).mockResolvedValue({ connections: [{ origin: 'LAX', destination: 'JFK', response: [{ id: 'OTHER' }] }] })
      const connection = fareConnection()
      await processConnectionForFarecard(connection, 'SKU2')
      expect(connection.response).toEqual([])
      expect(connection.refresh).toBe(false)
    })

    it('attaches an error and clears response after API failure', async () => {
      ;(FlightSearchService.searchFlights as jest.Mock).mockRejectedValue({ networkError: { result: { errors: [{ message: 'API FAILED' }] } } })
      const connection = fareConnection()
      await processConnectionForFarecard(connection)
      expect(connection.response).toEqual([])
      expect(connection.error.message).toBe('API FAILED')
      expect(connection.refresh).toBe(false)
    })

    it('returns without processing when there is no second connection', async () => {
      await expect(processSecondConnection([fareConnection()], 'SKU1')).resolves.toBeUndefined()
    })

    it('processes the second connection for farecard selection', async () => {
      ;(FlightSearchService.searchFlights as jest.Mock).mockResolvedValue({ connections: [] })
      const first = fareConnection()
      const second = { ...fareConnection(), boundIndex: 1, origin: 'LAX', destination: 'JFK' }
      await processSecondConnection([first, second], 'SKU2')
      expect(second.refresh).toBe(false)
    })

    it('throws when the second connection is missing', async () => {
      const sparse: any[] = [fareConnection(), undefined as any]
      await expect(processSecondConnection(sparse, 'SKU2')).rejects.toThrow('Second connection not found')
    })
  })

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
    it('handles an empty API connection list safely', () => {
      const connections: any[] = [{ refresh: true, response: [] }]
      storeApiResponseInConnections(connections, { data: { getOffers: { response: { connections: [], dataLists: {} } } } } as any, 0)
      expect(connections[0].response).toEqual([])
    })

    it('uses the first API connection when the requested call index is absent', () => {
      const connections: any[] = [{ refresh: true, response: [] }, { refresh: true, response: [] }]
      const response: any = {
        data: { getOffers: { response: { connections: [{ flightProducts: [] }], dataLists: {} } } },
      }
      storeApiResponseInConnections(connections, response, 1)
      expect(connections[1].refresh).toBe(false)
      expect(connections[1].response).toEqual([])
    })

    it('rejects invalid departure dates in connection creation', () => {
      expect(() => createConnectionsArray('JFK', 'LAX', 'invalid', null, false, ['Economy'], null, mockPassengers as any)).toThrow()
    })

    it('rejects invalid round-trip return dates', () => {
      expect(() => createConnectionsArray('JFK', 'LAX', '2026-05-10', 'invalid', true, ['Economy'], null, mockPassengers as any)).toThrow()
    })

    it('falls back to reversed route and return date when second-bound values are blank', () => {
      const [outbound, inbound] = createConnectionsArray(
        'JFK', 'LAX', '2026-05-10', '2026-05-20', true, ['Economy'], 'null', mockPassengers as any,
        { from: ' ', to: '', departureDate: ' ' },
      )
      expect(outbound.origin).toBe('JFK')
      expect(inbound.origin).toBe('LAX')
      expect(inbound.destination).toBe('JFK')
      expect(inbound.request.promoCode).toBeUndefined()
    })

    it('does not create a return leg when round-trip mode has no return date', () => {
      const connections = createConnectionsArray(
        'JFK', 'LAX', '2026-05-10', null, true, ['Economy'], null, mockPassengers as any,
      )
      expect(connections).toHaveLength(1)
      expect(connections[0].searchParams.returnDateTime).toBeUndefined()
    })

    it('uses trimmed open-jaw second-bound route and date values', () => {
      const connections = createConnectionsArray(
        'JFK', 'LAX', '2026-05-10', '2026-05-20', true, ['Economy'], null, mockPassengers as any,
        { from: ' SFO ', to: ' SEA ', departureDate: ' 2026-05-22 ' },
      )
      expect(connections[1].origin).toBe('SFO')
      expect(connections[1].destination).toBe('SEA')
      expect(connections[1].request.trips[1].departureDateTime).toBe('2026-05-22')
    })
  });
});
