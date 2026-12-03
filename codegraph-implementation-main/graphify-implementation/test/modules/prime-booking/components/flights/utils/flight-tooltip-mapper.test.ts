import {
  mapToFlightTooltips,
} from '@/modules/prime-booking/components/flights/utils/flight-tooltip-mapper';

const mockAPIResponse: any = {
  data: {
    getOffers: {
      response: {
        connections: [
          {
            departureLocationCode: 'JFK',
            arrivalLocationCode: 'LAX',
            flightProducts: [
              {
                segments: [{ flightId: 'FL001', formatedConnectionTime: null }],
                formatedDuration: '6h 00m',
              },
            ],
          },
        ],
        dataLists: {
          flights: {
            FL001: {
              marketingAirlineCode: 'AA',
              operatingAirlineCode: 'AA',
              marketingFlightNumber: '101',
              aircraftCode: '738',
              formatDuration: '6h 00m',
              departure: {
                locationCode: 'JFK',
                formatedTime: '10:00',
                terminal: '5',
              },
              arrival: {
                locationCode: 'LAX',
                formatedTime: '16:00',
                terminal: '2',
              },
              duration: 360,
            },
          },
          location: {
            JFK: { cityName: 'New York', countryCode: 'US', airportName: 'JFK Airport' },
            LAX: { cityName: 'Los Angeles', countryCode: 'US', airportName: 'LAX Airport' },
          },
          airline: {
            AA: { name: 'American Airlines' },
          },
          country: {
            US: { name: 'United States' },
          },
          aircraft: {
            '738': { name: 'Boeing 737' },
          },
        },
      },
    },
  },
};

describe('flight-tooltip-mapper', () => {
  describe('mapToFlightTooltips', () => {
    it('should map API response to flight tooltip structure', () => {
      const result = mapToFlightTooltips(mockAPIResponse);
      expect(result).toBeDefined();
      expect(result.flightTooltipData).toBeDefined();
      expect(Array.isArray(result.flightTooltipData)).toBe(true);
    });

    it('should create one tooltip per connection', () => {
      const result = mapToFlightTooltips(mockAPIResponse);
      expect(result.flightTooltipData).toHaveLength(1);
    });

    it('should include segments in tooltip data', () => {
      const result = mapToFlightTooltips(mockAPIResponse);
      expect(result.flightTooltipData[0].segments).toBeDefined();
      expect(result.flightTooltipData[0].segments).toHaveLength(1);
    });

    it('should map departure information correctly', () => {
      const result = mapToFlightTooltips(mockAPIResponse);
      const segment = result.flightTooltipData[0].segments[0];
      expect(segment.departureAirportCode).toBe('JFK');
      expect(segment.departureTime).toBe('10:00');
    });

    it('should map arrival information correctly', () => {
      const result = mapToFlightTooltips(mockAPIResponse);
      const segment = result.flightTooltipData[0].segments[0];
      expect(segment.arrivalAirportCode).toBe('LAX');
      expect(segment.arrivalTime).toBe('16:00');
    });

    it('should include flight number', () => {
      const result = mapToFlightTooltips(mockAPIResponse);
      const segment = result.flightTooltipData[0].segments[0];
      expect(segment.flightNumber).toBe('101');
    });

    it('should include airline name from dataLists', () => {
      const result = mapToFlightTooltips(mockAPIResponse);
      const segment = result.flightTooltipData[0].segments[0];
      expect(segment.airlineName).toBe('American Airlines');
    });

    it('should include aircraft information', () => {
      const result = mapToFlightTooltips(mockAPIResponse);
      const segment = result.flightTooltipData[0].segments[0];
      expect(segment.aircraftCode).toBe('738');
    });

    it('should include terminal information', () => {
      const result = mapToFlightTooltips(mockAPIResponse);
      const segment = result.flightTooltipData[0].segments[0];
      expect(segment.departureTerminal).toBe('5');
      expect(segment.arrivalTerminal).toBe('2');
    });

    it('should include layovers array', () => {
      const result = mapToFlightTooltips(mockAPIResponse);
      expect(result.flightTooltipData[0]).toHaveProperty('layovers');
    });

    it('should throw error when flight not found in dataLists', () => {
      const badResponse: any = {
        ...mockAPIResponse,
        data: {
          getOffers: {
            response: {
              ...mockAPIResponse.data.getOffers.response,
              connections: [
                {
                  departureLocationCode: 'JFK',
                  arrivalLocationCode: 'LAX',
                  flightProducts: [
                    {
                      segments: [{ flightId: 'UNKNOWN_FL', formatedConnectionTime: null }],
                    },
                  ],
                },
              ],
            },
          },
        },
      };

      expect(() => mapToFlightTooltips(badResponse)).toThrow('Flight not found: UNKNOWN_FL');
    });

    it('should handle multiple connections', () => {
      const multiConnResponse: any = {
        data: {
          getOffers: {
            response: {
              connections: [
                mockAPIResponse.data.getOffers.response.connections[0],
                {
                  departureLocationCode: 'LAX',
                  arrivalLocationCode: 'SFO',
                  flightProducts: [
                    {
                      segments: [{ flightId: 'FL001' }],
                      formatedDuration: '1h',
                    },
                  ],
                },
              ],
              dataLists: mockAPIResponse.data.getOffers.response.dataLists,
            },
          },
        },
      };

      const result = mapToFlightTooltips(multiConnResponse);
      expect(result.flightTooltipData).toHaveLength(2);
    });
  });
});
