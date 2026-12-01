import {
  formatFlightDetailsContent,
  formatTime,
  formatDate,
  formatLayoverTime,
  formatSegmentData,
  getFlightDuration,
  isLastSegment,
  getNextSegment,
} from '@/modules/prime-booking/components/flights/utils/flight-tooltip-utils';

const mockSegment: any = {
  depatureFormatedTime: '10:00',
  arrivalFormatedTime: '16:00',
  depatureLocationCode: 'jfk',
  arrivalLocationCode: 'lax',
  departureAirportName: 'JFK Airport',
  arrivalAirportName: 'LAX Airport',
  departureCountry: 'USA',
  arrivalCountry: 'USA',
  departureTerminal: '5',
  arrivalTerminal: '2',
  marketingFlightNumber: '101',
  operatorAirlineCode: 'AA',
  operatorAirlineName: 'American Airlines',
  aircraftName: 'Boeing 737',
  formatDuration: '6h 00m',
  connectionTime: null,
};

const mockFlightOption: any = {
  segments: [mockSegment],
  formattedDuration: '6h 00m',
};

describe('flight-tooltip-utils', () => {
  describe('formatTime', () => {
    it('should return time as-is when provided', () => {
      expect(formatTime('10:30')).toBe('10:30');
    });

    it('should return "--:--" for empty string', () => {
      expect(formatTime('')).toBe('--:--');
    });

    it('should return "--:--" for undefined', () => {
      expect(formatTime(undefined as any)).toBe('--:--');
    });

    it('should return "--:--" for null', () => {
      expect(formatTime(null as any)).toBe('--:--');
    });
  });

  describe('formatDate', () => {
    it('should return date as-is when provided', () => {
      expect(formatDate('10 May 2026')).toBe('10 May 2026');
    });

    it('should return empty string for empty input', () => {
      expect(formatDate('')).toBe('');
    });

    it('should return empty string for null', () => {
      expect(formatDate(null as any)).toBe('');
    });

    it('should return empty string for undefined', () => {
      expect(formatDate(undefined as any)).toBe('');
    });
  });

  describe('layover and segment formatting', () => {
    it('formats layover durations across hour and minute branches', () => {
      expect(formatLayoverTime(5400)).toContain('1h 30m')
      expect(formatLayoverTime(2700)).toContain('45m')
      expect(formatLayoverTime(0)).toBe('')
      expect(formatLayoverTime(null as any)).toBe('')
    })

    it('formats complete and sparse segment data', () => {
      const data = formatSegmentData(mockSegment)
      expect(data.departure.time).toBe('10:00')
      expect(data.arrival.time).toBe('16:00')
      expect(data.departure.code).toBe('JFK')
      expect(data.flight.operatorName).toBe('American Airlines')
      expect(formatSegmentData({} as any)).toBeDefined()
    })
  })

  describe('getFlightDuration', () => {
    it('should return segment formatDuration when available', () => {
      const result = getFlightDuration(mockSegment, mockFlightOption);
      expect(result).toBe('6h 00m');
    });

    it('should fall back to flightOption formattedDuration', () => {
      const segmentNoFormat: any = { ...mockSegment, formatDuration: '' };
      const result = getFlightDuration(segmentNoFormat, mockFlightOption);
      expect(result).toBe('6h 00m');
    });

    it('should return empty string when neither available', () => {
      const segment: any = { ...mockSegment, formatDuration: '' };
      const option: any = { ...mockFlightOption, formattedDuration: '' };
      const result = getFlightDuration(segment, option);
      expect(result).toBe('');
    });
  });

  describe('isLastSegment', () => {
    it('should return true for last segment', () => {
      expect(isLastSegment(2, [mockSegment, mockSegment, mockSegment])).toBe(true);
    });

    it('should return false for first segment', () => {
      expect(isLastSegment(0, [mockSegment, mockSegment])).toBe(false);
    });

    it('should return true for single segment', () => {
      expect(isLastSegment(0, [mockSegment])).toBe(true);
    });

    it('should return false for middle segment', () => {
      expect(isLastSegment(1, [mockSegment, mockSegment, mockSegment])).toBe(false);
    });
  });

  describe('getNextSegment', () => {
    it('should return next segment', () => {
      const seg1: any = { ...mockSegment, marketingFlightNumber: '101' };
      const seg2: any = { ...mockSegment, marketingFlightNumber: '202' };
      const result = getNextSegment(0, [seg1, seg2]);
      expect(result).toBe(seg2);
    });

    it('should return null for last segment', () => {
      const result = getNextSegment(1, [mockSegment, mockSegment]);
      expect(result).toBeNull();
    });

    it('should return null for single segment', () => {
      const result = getNextSegment(0, [mockSegment]);
      expect(result).toBeNull();
    });
  });

  describe('formatFlightDetailsContent', () => {
    it('should return "No flight details available" when segments are empty', () => {
      const result = formatFlightDetailsContent({ ...mockFlightOption, segments: [] });
      expect(result).toBe('No flight details available');
    });

    it('should return "No flight details available" for null flightOption', () => {
      const result = formatFlightDetailsContent(null as any);
      expect(result).toBe('No flight details available');
    });

    it('should include departure and arrival codes in content', () => {
      const result = formatFlightDetailsContent(mockFlightOption);
      expect(result).toContain('JFK');
      expect(result).toContain('LAX');
    });

    it('should include airline operator info', () => {
      const result = formatFlightDetailsContent(mockFlightOption);
      expect(result).toContain('American Airlines');
    });

    it('should include terminal info when available', () => {
      const result = formatFlightDetailsContent(mockFlightOption);
      expect(result).toContain('T5');
    });

    it('should include separator for multi-segment flights', () => {
      const multiSegOption: any = {
        segments: [
          { ...mockSegment, connectionTime: null },
          { ...mockSegment, depatureLocationCode: 'lax', arrivalLocationCode: 'sfo', marketingFlightNumber: '202', connectionTime: null },
        ],
        formattedDuration: '8h 00m',
      };
      const result = formatFlightDetailsContent(multiSegOption);
      expect(result).toContain('━');
    });

    it('should include layover info when connectionTime exists', () => {
      const multiSegOption: any = {
        segments: [
          { ...mockSegment, connectionTime: null, arrivalCityName: 'Los Angeles' },
          { ...mockSegment, connectionTime: 90 },
        ],
        formattedDuration: '8h 00m',
      };
      const result = formatFlightDetailsContent(multiSegOption);
      expect(result).toContain('Layover');
    });

    it('should handle segment without terminal', () => {
      const segNoTerminal: any = { ...mockSegment, departureTerminal: null, arrivalTerminal: null };
      const option: any = { ...mockFlightOption, segments: [segNoTerminal] };
      const result = formatFlightDetailsContent(option);
      expect(result).toBeDefined();
      expect(result.length).toBeGreaterThan(0);
    });

    it('should use formatTime fallback for missing time', () => {
      const segNoTime: any = { ...mockSegment, depatureFormatedTime: '', arrivalFormatedTime: '' };
      const option: any = { ...mockFlightOption, segments: [segNoTime] };
      const result = formatFlightDetailsContent(option);
      expect(result).toContain('--:--');
    });
  });
});
