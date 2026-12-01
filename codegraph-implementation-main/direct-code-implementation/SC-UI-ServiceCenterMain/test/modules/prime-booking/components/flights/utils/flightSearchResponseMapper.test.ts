import {
  mapFlightSearchResponseToConnections,
} from '@/modules/prime-booking/components/flights/utils/flightSearchResponseMapper';

jest.mock('@/modules/prime-booking/components/flights/utils/filter-operations', () => ({
  mapAPIResponseToFiltersModel: jest.fn(() => ({
    cabin: [], stop: [], price: [], timeWindow: [], duration: [], fareType: [],
  })),
}));

const mockDataLists = {
  flights: {
    FL001: {
      departure: {
        locationCode: 'JFK',
        dateTime: '2026-05-10T10:00:00Z',
        formatedTime: '10:00',
        formatedDate: '10 May 2026',
        formatedDay: 'Mon',
        terminal: '5',
      },
      arrival: {
        locationCode: 'LAX',
        dateTime: '2026-05-10T16:00:00Z',
        formatedTime: '16:00',
        formatedDate: '10 May 2026',
        formatedDay: 'Mon',
        terminal: '2',
      },
      marketingAirlineCode: 'AA',
      operatingAirlineCode: 'AA',
      marketingFlightNumber: '101',
      aircraftCode: '738',
      FormatedDuration: '6h 00m',
      duration: 360,
    },
  },
  airline: {
    AA: { name: 'American Airlines' },
  },
  location: {
    JFK: { cityName: 'New York', countryCode: 'US', airportName: 'JFK Airport' },
    LAX: { cityName: 'Los Angeles', countryCode: 'US', airportName: 'LAX Airport' },
  },
  country: {
    US: { name: 'United States' },
  },
  aircraft: {
    '738': { name: 'Boeing 737' },
  },
};

const mockFlightResponse: any = {
  connections: [
    {
      departureLocationCode: 'JFK',
      arrivalLocationCode: 'LAX',
      flightProducts: [
        {
          ranking: 1,
          duration: 360,
          FormatedDuration: '6h 00m',
          daysIndication: '',
          segments: [{ flightId: 'FL001', connectionTime: null }],
          flightSKUs: [
            {
              SKUId: 'sku1',
              SKUCode: 'EC',
              SKUName: 'Economy',
              cabinClass: 'Economy',
              lowestFairIndication: true,
              seatsLeft: 5,
              prices: { totalPrices: [], unitPrices: [] },
              services: [],
              restrictions: [],
            },
          ],
        },
      ],
    },
  ],
  dataLists: mockDataLists,
};

describe('flightSearchResponseMapper', () => {
  describe('mapFlightSearchResponseToConnections', () => {
    it('should return empty array for null response', () => {
      const result = mapFlightSearchResponseToConnections(null as any);
      expect(result).toEqual([]);
    });

    it('should return empty array when no connections', () => {
      const result = mapFlightSearchResponseToConnections({} as any);
      expect(result).toEqual([]);
    });

    it('should map connections correctly', () => {
      const result = mapFlightSearchResponseToConnections(mockFlightResponse);
      expect(result).toHaveLength(1);
    });

    it('should set origin and destination from connection data', () => {
      const result = mapFlightSearchResponseToConnections(mockFlightResponse);
      expect(result[0].origin).toBe('JFK');
      expect(result[0].destination).toBe('LAX');
    });

    it('should set boundIndex for each connection', () => {
      const multiConnResponse: any = {
        connections: [
          { ...mockFlightResponse.connections[0], arrivalLocationCode: 'LAX' },
          { departureLocationCode: 'LAX', arrivalLocationCode: 'SFO', flightProducts: [] },
        ],
        dataLists: mockDataLists,
      };

      const result = mapFlightSearchResponseToConnections(multiConnResponse);
      expect(result[0].boundIndex).toBe(0);
      expect(result[1].boundIndex).toBe(1);
    });

    it('should initialize refresh as false', () => {
      const result = mapFlightSearchResponseToConnections(mockFlightResponse);
      expect(result[0].refresh).toBe(false);
    });

    it('should initialize isCartCreated as false', () => {
      const result = mapFlightSearchResponseToConnections(mockFlightResponse);
      expect(result[0].isCartCreated).toBe(false);
    });

    it('should initialize cartResponse as null', () => {
      const result = mapFlightSearchResponseToConnections(mockFlightResponse);
      expect(result[0].cartResponse).toBeNull();
    });

    it('should set selectedFlightId to null', () => {
      const result = mapFlightSearchResponseToConnections(mockFlightResponse);
      expect(result[0].selectedFlightId).toBeNull();
    });

    it('should include flight options in response', () => {
      const result = mapFlightSearchResponseToConnections(mockFlightResponse);
      expect(result[0].response).toBeDefined();
      expect(Array.isArray(result[0].response)).toBe(true);
    });

    it('should store originalSearchParams when provided', () => {
      const searchParams = { origin: 'JFK', destination: 'LAX' };
      const result = mapFlightSearchResponseToConnections(mockFlightResponse, searchParams);
      expect(result[0].searchParams).toEqual(searchParams);
    });

    it('should set searchParams to null when not provided', () => {
      const result = mapFlightSearchResponseToConnections(mockFlightResponse);
      expect(result[0].searchParams).toBeNull();
    });

    it('should handle connection with empty flightProducts', () => {
      const emptyResponse: any = {
        connections: [
          { departureLocationCode: 'JFK', arrivalLocationCode: 'LAX', flightProducts: [] },
        ],
        dataLists: mockDataLists,
      };

      const result = mapFlightSearchResponseToConnections(emptyResponse);
      expect(result).toHaveLength(1);
      expect(result[0].response).toEqual([]);
    });

    it('should extract passenger data from dataLists', () => {
      const responseWithPassengers: any = {
        ...mockFlightResponse,
        dataLists: {
          ...mockDataLists,
          passengers: {
            P1: { passengerType: 'ADT', count: 2 },
          },
        },
      };

      const result = mapFlightSearchResponseToConnections(responseWithPassengers);
      expect(result[0]).toBeDefined();
    });

    it('should map complete segments, cabins, prices, services, and sorted passengers', () => {
      const response: any = {
        connections: [{
          departureLocationCode: 'HEL',
          arrivalLocationCode: 'LHR',
          flightProducts: [{
            ranking: 0,
            duration: 0,
            FormatedDuration: '3h 10m',
            daysIndication: '+1',
            segments: [{ flightId: 'F1', connectionTime: 900, formatedConnectionTime: '15m' }],
            flightSKUs: [
              {
                SKUId: 'basic',
                SKUCode: 'B',
                SKUName: 'Basic',
                cabinClass: 'Economy',
                seatsLeft: 0,
                lowestFareIndication: true,
                prices: {
                  unitPrices: [{
                    paxID: ['p1', 'missing'],
                    prices: {
                      baseAmount: 80,
                      curCode: 'EUR',
                      taxSummary: [{ code: 'TX' }],
                      totalAmount: 100,
                    },
                  }],
                  totalPrices: [{
                    baseAmount: 80,
                    curCode: 'EUR',
                    discount: { discountCode: 'SAVE', originalTotal: 120 },
                    totalAmount: 100,
                    taxSummary: [{ code: 'TX' }],
                  }],
                  previousSelectedBound: { priceDifference: 20 },
                },
                services: [{ serviceCode: 'BAG', flightIds: ['F1'] }],
                restrictions: ['NONREF'],
              },
              {
                SKUId: 'flex',
                SKUName: 'Flex',
                cabinClass: 'Economy',
                prices: { totalPrices: [{ totalAmount: 200, curCode: 'EUR' }] },
              },
              {
                SKUId: 'business',
                SKUName: 'Business',
                cabinClass: 'Business',
                prices: { totalPrices: [{ totalAmount: 500, curCode: 'EUR' }] },
              },
            ],
          }],
        }],
        dataLists: {
          anonymousTraveler: {
            p3: { passengerTypeCode: 'ZZZ' },
            p2: { passengerTypeCode: 'CHD' },
            p1: { passengerTypeCode: 'ADT' },
            p4: { passengerTypeCode: 'ADT' },
            ignored: {},
          },
          flights: {
            F1: {
              departure: {
                locationCode: 'HEL', terminal: '2', dateTime: 'date',
                formateddate: '1 Jan', formatedDay: 'Mon', formatedTime: '10:00',
              },
              arrival: {
                locationCode: 'LHR', terminal: '5',
                formateddate: '1 Jan', formatedDay: 'Mon', formatedTime: '12:00',
              },
              marketingAirlineCode: 'AY',
              operatingAirlineCode: 'AY',
              marketingFlightNumber: '1337',
              aircraftCode: '359',
              formatDuration: '3h 10m',
            },
          },
          airline: { AY: { name: 'Finnair' } },
          aircraft: { '359': { name: 'Airbus A350' } },
          location: {
            HEL: { airportName: 'Helsinki Airport', cityName: 'Helsinki', countryCode: 'FI' },
            LHR: { cityName: 'London', countryCode: 'GB' },
          },
          country: { FI: { name: 'Finland' }, GB: { name: 'United Kingdom' } },
        },
      };

      const [connection] = mapFlightSearchResponseToConnections(response);
      const flight = connection.response[0];
      const segment = flight.segments[0];

      expect(connection.passengerData).toEqual([
        { passengerCode: 'ADT', passengerCounts: '2' },
        { passengerCode: 'CHD', passengerCounts: '1' },
        { passengerCode: 'ZZZ', passengerCounts: '1' },
      ]);
      expect(flight).toMatchObject({
        ranking: 1,
        duration: 0,
        formattedDuration: '3h 10m',
        daysIndication: '+1',
      });
      expect(segment).toMatchObject({
        depatureLocationCode: 'HEL',
        arrivalLocationCode: 'LHR',
        operatorAirlineName: 'Finnair',
        departureCountry: 'Finland',
        arrivalCountry: 'United Kingdom',
        arrivalAirportName: 'London',
        aircraftName: 'Airbus A350',
        formatedConnectionTime: '15m',
      });
      expect(flight.cabins[0].priceRanges).toBe('100-200');
      expect(flight.cabins[0].flightSKUs[0]).toMatchObject({
        lowestFairIndication: true,
        services: [{ serviceCode: 'BAG', flightId: ['F1'] }],
        restrictions: ['NONREF'],
      });
      expect(flight.cabins[0].flightSKUs[0].prices.unitPrices[0].passengers)
        .toEqual([{ passengersTypes: 'ADT' }, { passengersTypes: 'missing' }]);
    });

    it('should map missing product, segment, and SKU values to defaults', () => {
      const response: any = {
        connections: [{
          departureLocationCode: '',
          arrivalLocationCode: '',
          flightProducts: [
            { segments: [{ flightId: 'missing' }], flightSKUs: [{}] },
            { segments: null, flightSKUs: null },
          ],
        }],
        dataLists: {},
      };

      const [connection] = mapFlightSearchResponseToConnections(response);
      const first = connection.response[0];

      expect(connection.passengerData).toEqual([]);
      expect(first).toMatchObject({ ranking: 1, duration: 0, formattedDuration: '', daysIndication: '' });
      expect(first.segments[0]).toMatchObject({
        depatureLocationCode: '',
        arrivalLocationCode: '',
        operatorAirlineName: '',
        aircraftName: '',
        formatedConnectionTime: null,
      });
      expect(first.cabins[0]).toMatchObject({ cabinClass: 'Economy', priceRanges: '' });
      expect(first.cabins[0].flightSKUs[0]).toMatchObject({
        SKUId: '', SKUCode: '', SKUName: '', seatsLeft: 0, lowestFairIndication: false,
        services: [], restrictions: [],
      });
      expect(connection.response[1].segments).toEqual([]);
      expect(connection.response[1].cabins).toEqual([]);
    });

    it('should return empty flight options for non-array flight products', () => {
      const result = mapFlightSearchResponseToConnections({
        connections: [{ flightProducts: null }],
        dataLists: {},
      } as any);

      expect(result[0].response).toEqual([]);
    });
    
    it('maps technical stops and uses location and duration fallbacks', () => {
      const response: any = {
        connections: [{
          departureLocationCode: 'JFK',
          arrivalLocationCode: 'LAX',
          flightProducts: [{
            segments: [{ flightId: 'FL001' }],
            flightSKUs: [],
          }],
        }],
        dataLists: {
          ...mockDataLists,
          flights: {
            ...mockDataLists.flights,
            FL001: {
              ...mockDataLists.flights.FL001,
              stops: [
                {
                  locationCode: 'ORD',
                  duration: '45m',
                  departureTerminal: '3',
                  arrival: { formatedTime: '11:00', dateTime: 'arrive' },
                  departure: { formatedTime: '11:45', dateTime: 'depart' },
                  isChangeOfGauge: true,
                },
                { locationCode: 'UNKNOWN', duration: 900 },
              ],
            },
          },
          location: {
            ...mockDataLists.location,
            ORD: { cityName: 'Chicago', countryCode: 'US' },
          },
        },
      }

      const [mapped] = mapFlightSearchResponseToConnections(response)
      expect(mapped.response[0].segments[0].stops).toEqual([
        expect.objectContaining({
          locationCode: 'ORD',
          cityName: 'Chicago',
          airportName: 'Chicago',
          countryName: 'United States',
          departureTerminal: '3',
          duration: '45m',
          arrivalTime: '11:00',
          departureTime: '11:45',
          arrivalDateTime: 'arrive',
          departureDateTime: 'depart',
          isChangeOfGauge: true,
        }),
        expect.objectContaining({
          locationCode: 'UNKNOWN',
          cityName: '',
          airportName: '',
          countryName: '',
          duration: null,
          isChangeOfGauge: false,
        }),
      ])
    })

    it('does not return a stop list for an empty technical-stop array', () => {
      const response = {
        ...mockFlightResponse,
        dataLists: {
          ...mockDataLists,
          flights: { ...mockDataLists.flights, FL001: { ...mockDataLists.flights.FL001, stops: [] } },
        },
      }
      const [mapped] = mapFlightSearchResponseToConnections(response as any)
      expect(mapped.response[0].segments[0].stops).toBeUndefined()
    })
  });
});
