import {
  extractOperatorInfo,
  extractDepartureInfo,
  extractArrivalInfo
} from '@/modules/prime-booking/components/flights/utils/flightDataFormatters';

describe('flightDataFormatters', () => {
  describe('extractOperatorInfo', () => {
    it('should extract operator information from segments', () => {
      const segments = [
        {
          depatureOperatorName: 'air india',
          operatorAirlineCode: 'AI',
          marketingFlightNumber: '1339'
        },
        {
          operatorAirlineName: 'finnair',
          operatorAirlineCode: 'AY',
          marketingFlightNumber: '122'
        }
      ];

      const result = extractOperatorInfo(segments);

      expect(result.allOperatorNames).toBe('Air India, Finnair');
      expect(result.allOperatorCodesWithNumbers).toEqual(['AI1339', 'AY122']);
    });

    it('should handle single segment', () => {
      const segments = [
        {
          depatureOperatorName: 'lufthansa',
          operatorAirlineCode: 'LH',
          marketingFlightNumber: '456'
        }
      ];

      const result = extractOperatorInfo(segments);

      expect(result.allOperatorNames).toBe('Lufthansa');
      expect(result.allOperatorCodesWithNumbers).toEqual(['LH456']);
    });

    it('should handle empty segments', () => {
      const result = extractOperatorInfo([]);

      expect(result.allOperatorNames).toBe('');
      expect(result.allOperatorCodesWithNumbers).toEqual([]);
    });

    it('should handle null/undefined segments', () => {
      const result = extractOperatorInfo(null as any);

      expect(result.allOperatorNames).toBe('');
      expect(result.allOperatorCodesWithNumbers).toEqual([]);
    });

    it('should filter out empty operator names', () => {
      const segments = [
        {
          depatureOperatorName: 'air india',
          operatorAirlineCode: 'AI',
          marketingFlightNumber: '1339'
        },
        {
          depatureOperatorName: '',
          operatorAirlineCode: 'XX',
          marketingFlightNumber: '999'
        }
      ];

      const result = extractOperatorInfo(segments);

      expect(result.allOperatorNames).toBe('Air India');
      expect(result.allOperatorCodesWithNumbers).toEqual(['AI1339', 'XX999']);
    });

    it('should handle missing flight numbers', () => {
      const segments = [
        {
          depatureOperatorName: 'air india',
          operatorAirlineCode: 'AI',
          marketingFlightNumber: ''
        }
      ];

      const result = extractOperatorInfo(segments);

      expect(result.allOperatorNames).toBe('Air India');
      expect(result.allOperatorCodesWithNumbers).toEqual(['AI']);
    });
  });

  describe('extractDepartureInfo', () => {
    it('should extract departure information', () => {
      const segment = {
        depatureFormatedTime: '10:30',
        depatureFormatedDate: '2024-01-15',
        depatureLocationCode: 'DEL'
      };

      const result = extractDepartureInfo(segment);

      expect(result.time).toBe('10:30');
      expect(result.date).toBe('2024-01-15');
      expect(result.code).toBe('DEL');
    });

    it('should handle missing fields', () => {
      const segment = {
        depatureFormatedTime: '10:30'
      };

      const result = extractDepartureInfo(segment);

      expect(result.time).toBe('10:30');
      expect(result.date).toBeUndefined();
      expect(result.code).toBe('');
    });

    it('should handle null/undefined segment', () => {
      const result = extractDepartureInfo(null as any);

      expect(result.time).toBeUndefined();
      expect(result.date).toBeUndefined();
      expect(result.code).toBe('');
    });

    it('should handle empty segment', () => {
      const result = extractDepartureInfo({});

      expect(result.time).toBeUndefined();
      expect(result.date).toBeUndefined();
      expect(result.code).toBe('');
    });
  });

  describe('extractArrivalInfo', () => {
    it('should extract arrival information', () => {
      const segment = {
        arrivalFormatedTime: '14:45',
        arrivalFormatedDate: '2024-01-15',
        arrivalLocationCode: 'LHR'
      };

      const result = extractArrivalInfo(segment);

      expect(result.time).toBe('14:45');
      expect(result.date).toBe('2024-01-15');
      expect(result.code).toBe('LHR');
    });

    it('should handle missing fields', () => {
      const segment = {
        arrivalFormatedTime: '14:45'
      };

      const result = extractArrivalInfo(segment);

      expect(result.time).toBe('14:45');
      expect(result.date).toBeUndefined();
      expect(result.code).toBe('');
    });

    it('should handle null/undefined segment', () => {
      const result = extractArrivalInfo(null as any);

      expect(result.time).toBeUndefined();
      expect(result.date).toBeUndefined();
      expect(result.code).toBe('');
    });

    it('should handle empty segment', () => {
      const result = extractArrivalInfo({});

      expect(result.time).toBeUndefined();
      expect(result.date).toBeUndefined();
      expect(result.code).toBe('');
    });

    it('should extract all fields when present', () => {
      const segment = {
        arrivalFormatedTime: '23:59',
        arrivalFormatedDate: '2024-12-31',
        arrivalLocationCode: 'JFK'
      };

      const result = extractArrivalInfo(segment);

      expect(result).toEqual({
        time: '23:59',
        date: '2024-12-31',
        code: 'JFK'
      });
    });
  });
});
