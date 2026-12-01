import {
  getAirlineName,
  getAircraftName,
  getAirportName,
  getCityName,
  getCountryName,
  extractLayovers,
  validateTooltipData,
  formatFlightDuration,
} from '@/modules/prime-booking/components/flights/utils/tooltip-helpers';

const mockDataLists: any = {
  flights: {},
  location: {
    JFK: { cityName: 'New York', countryCode: 'US', airportName: 'John F Kennedy Airport' },
    LAX: { cityName: 'Los Angeles', countryCode: 'US', airportName: 'Los Angeles Airport' },
    HEL: { cityName: 'Helsinki', countryCode: 'FI', airportName: 'Helsinki Airport' },
  },
  airline: {
    AA: { name: 'American Airlines' },
    DL: { name: 'Delta Air Lines' },
  },
  country: {
    US: { name: 'United States' },
    FI: { name: 'Finland' },
  },
  aircraft: {
    '738': { name: 'Boeing 737-800' },
    'A320': { name: 'Airbus A320' },
  },
};

describe('tooltip-helpers', () => {
  describe('getAirlineName', () => {
    it('should return airline name from data', () => {
      expect(getAirlineName('AA', mockDataLists)).toBe('American Airlines');
    });

    it('should return airline code when name not found', () => {
      expect(getAirlineName('UNKNOWN', mockDataLists)).toBe('UNKNOWN');
    });

    it('should return code for empty string', () => {
      expect(getAirlineName('', mockDataLists)).toBe('');
    });
  });

  describe('getAircraftName', () => {
    it('should return aircraft name from data', () => {
      expect(getAircraftName('738', mockDataLists)).toBe('Boeing 737-800');
    });

    it('should return aircraft code when name not found', () => {
      expect(getAircraftName('UNKNOWN', mockDataLists)).toBe('UNKNOWN');
    });

    it('should return code for empty string', () => {
      expect(getAircraftName('', mockDataLists)).toBe('');
    });
  });

  describe('getAirportName', () => {
    it('should return airport name from data', () => {
      expect(getAirportName('JFK', mockDataLists)).toBe('John F Kennedy Airport');
    });

    it('should return location code when not found', () => {
      expect(getAirportName('UNKNOWN', mockDataLists)).toBe('UNKNOWN');
    });

    it('should handle location without airportName', () => {
      const dataLists = {
        ...mockDataLists,
        location: { JFK: { cityName: 'New York', countryCode: 'US' } },
      };
      expect(getAirportName('JFK', dataLists as any)).toBe('JFK');
    });
  });

  describe('getCityName', () => {
    it('should return city name from data', () => {
      expect(getCityName('JFK', mockDataLists)).toBe('New York');
    });

    it('should return location code when not found', () => {
      expect(getCityName('UNKNOWN', mockDataLists)).toBe('UNKNOWN');
    });
  });

  describe('getCountryName', () => {
    it('should return country name from location code', () => {
      expect(getCountryName('JFK', mockDataLists)).toBe('United States');
    });

    it('should return empty string when location not found', () => {
      expect(getCountryName('UNKNOWN', mockDataLists)).toBe('');
    });

    it('should return country code when country name not found', () => {
      const dataLists = {
        ...mockDataLists,
        country: {},
      };
      expect(getCountryName('JFK', dataLists as any)).toBe('US');
    });

    it('should return empty string when location has no countryCode', () => {
      const dataLists = {
        ...mockDataLists,
        location: { JFK: { cityName: 'New York' } },
      };
      expect(getCountryName('JFK', dataLists as any)).toBe('');
    });
  });

  describe('extractLayovers', () => {
    it('should return empty array for single segment', () => {
      const segments: any[] = [
        { arrivalAirportCode: 'LAX', departureAirportCode: 'JFK', arrivalAirportName: 'Los Angeles Airport' },
      ];
      expect(extractLayovers(segments)).toEqual([]);
    });

    it('should extract layover between matching segments', () => {
      const segments: any[] = [
        { arrivalAirportCode: 'LAX', departureAirportCode: 'JFK', arrivalAirportName: 'Los Angeles Airport' },
        { arrivalAirportCode: 'SFO', departureAirportCode: 'LAX', arrivalAirportName: 'San Francisco Airport' },
      ];
      const layovers = extractLayovers(segments);
      expect(layovers).toHaveLength(1);
      expect(layovers[0].airportCode).toBe('LAX');
    });

    it('should return empty array for empty segments', () => {
      expect(extractLayovers([])).toEqual([]);
    });

    it('should not add layover when airports do not match', () => {
      const segments: any[] = [
        { arrivalAirportCode: 'LAX', departureAirportCode: 'JFK', arrivalAirportName: 'Los Angeles Airport' },
        { arrivalAirportCode: 'BOS', departureAirportCode: 'ORD', arrivalAirportName: 'Boston Airport' },
      ];
      const layovers = extractLayovers(segments);
      expect(layovers).toHaveLength(0);
    });

    it('should extract city from airport name', () => {
      const segments: any[] = [
        { arrivalAirportCode: 'HEL', departureAirportCode: 'JFK', arrivalAirportName: 'Helsinki Airport' },
        { arrivalAirportCode: 'LAX', departureAirportCode: 'HEL', arrivalAirportName: 'Los Angeles Airport' },
      ];
      const layovers = extractLayovers(segments);
      expect(layovers[0].city).toBe('Helsinki');
    });
  });

  describe('validateTooltipData', () => {
    it('should return true for complete segment data', () => {
      const segment: any = {
        departureAirportCode: 'JFK',
        arrivalAirportCode: 'LAX',
        flightNumber: 'AA101',
        departureTime: '10:00',
        arrivalTime: '16:00',
      };
      expect(validateTooltipData(segment)).toBe(true);
    });

    it('should return false when departureAirportCode missing', () => {
      const segment: any = {
        arrivalAirportCode: 'LAX',
        flightNumber: 'AA101',
        departureTime: '10:00',
        arrivalTime: '16:00',
      };
      expect(validateTooltipData(segment)).toBe(false);
    });

    it('should return false when arrivalAirportCode missing', () => {
      const segment: any = {
        departureAirportCode: 'JFK',
        flightNumber: 'AA101',
        departureTime: '10:00',
        arrivalTime: '16:00',
      };
      expect(validateTooltipData(segment)).toBe(false);
    });

    it('should return false when flightNumber missing', () => {
      const segment: any = {
        departureAirportCode: 'JFK',
        arrivalAirportCode: 'LAX',
        departureTime: '10:00',
        arrivalTime: '16:00',
      };
      expect(validateTooltipData(segment)).toBe(false);
    });

    it('should return false when times missing', () => {
      const segment: any = {
        departureAirportCode: 'JFK',
        arrivalAirportCode: 'LAX',
        flightNumber: 'AA101',
      };
      expect(validateTooltipData(segment)).toBe(false);
    });
  });

  describe('formatFlightDuration', () => {
    it('should format duration in hours and minutes', () => {
      expect(formatFlightDuration(5400)).toBe('1h 30m');
    });

    it('should format only minutes when less than 1 hour', () => {
      expect(formatFlightDuration(1800)).toBe('30m');
    });

    it('should handle 0 duration', () => {
      expect(formatFlightDuration(0)).toBe('0m');
    });

    it('should format exactly 1 hour', () => {
      expect(formatFlightDuration(3600)).toBe('1h 0m');
    });

    it('should format multiple hours', () => {
      expect(formatFlightDuration(36000)).toBe('10h 0m');
    });

    it('should format hours and minutes correctly', () => {
      expect(formatFlightDuration(7200 + 900)).toBe('2h 15m');
    });
  });
});
