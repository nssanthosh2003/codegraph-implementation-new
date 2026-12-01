import {
  getFilteredFlightsWithIndices,
  getFilteredAndSortedFlights,
  getDynamicHeaderInfo,
  getDynamicWidth,
} from '@/modules/prime-booking/components/flights/utils/flightResultsHelpers';

jest.mock('@/modules/prime-booking/components/flights/utils/flightFilter', () => ({
  shouldHideFlight: jest.fn(() => false),
  shouldHideFlightByTimeWindow: jest.fn(() => false),
  shouldHideFlightByDuration: jest.fn(() => false),
}));

jest.mock('@/modules/prime-booking/components/flights/utils/sortUtils', () => ({
  sortFlights: jest.fn((flights) => flights),
}));

import { shouldHideFlight, shouldHideFlightByTimeWindow, shouldHideFlightByDuration } from '@/modules/prime-booking/components/flights/utils/flightFilter';
import { sortFlights } from '@/modules/prime-booking/components/flights/utils/sortUtils';

const mockFlight = {
  segments: [
    {
      depatureFormatedDay: 'Mon',
      depatureFormatedDate: '10 May',
      depatureLocationCode: 'JFK',
      arrivalLocationCode: 'LAX',
    },
  ],
  duration: 360,
};

const mockConnection: any = {
  origin: 'JFK',
  destination: 'LAX',
  response: [mockFlight, mockFlight, mockFlight],
};

describe('flightResultsHelpers', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (shouldHideFlight as jest.Mock).mockReturnValue(false);
    (shouldHideFlightByTimeWindow as jest.Mock).mockReturnValue(false);
    (shouldHideFlightByDuration as jest.Mock).mockReturnValue(false);
    (sortFlights as jest.Mock).mockImplementation((flights) => flights);
  });

  describe('getFilteredFlightsWithIndices', () => {
    it('should return all flights when no filters applied', () => {
      const result = getFilteredFlightsWithIndices(mockConnection, {}, '', '');
      expect(result).toHaveLength(3);
    });

    it('should return empty array when connection has no response', () => {
      const result = getFilteredFlightsWithIndices({ ...mockConnection, response: null } as any, {}, '', '');
      expect(result).toEqual([]);
    });

    it('should return empty array for null connection', () => {
      const result = getFilteredFlightsWithIndices(null as any, {}, '', '');
      expect(result).toEqual([]);
    });

    it('should preserve original indices', () => {
      const result = getFilteredFlightsWithIndices(mockConnection, {}, '', '');
      expect(result[0].originalIndex).toBe(0);
      expect(result[1].originalIndex).toBe(1);
      expect(result[2].originalIndex).toBe(2);
    });

    it('should filter flights based on stop filter', () => {
      (shouldHideFlight as jest.Mock).mockReturnValueOnce(false).mockReturnValueOnce(true).mockReturnValueOnce(false);
      const result = getFilteredFlightsWithIndices(mockConnection, { stop: '0' }, '', '');
      expect(result).toHaveLength(2);
      expect(result[0].originalIndex).toBe(0);
      expect(result[1].originalIndex).toBe(2);
    });

    it('should filter flights by time window', () => {
      (shouldHideFlightByTimeWindow as jest.Mock).mockReturnValueOnce(false).mockReturnValueOnce(true).mockReturnValueOnce(false);
      const result = getFilteredFlightsWithIndices(mockConnection, {}, 'MORNING', '');
      expect(result).toHaveLength(2);
    });

    it('should filter flights by duration', () => {
      (shouldHideFlightByDuration as jest.Mock).mockReturnValueOnce(true).mockReturnValueOnce(false).mockReturnValueOnce(false);
      const result = getFilteredFlightsWithIndices(mockConnection, {}, '', '5h');
      expect(result).toHaveLength(2);
      expect(result[0].originalIndex).toBe(1);
    });

    it('should include flight data in result', () => {
      const result = getFilteredFlightsWithIndices(mockConnection, {}, '', '');
      expect(result[0]).toHaveProperty('flight');
      expect(result[0]).toHaveProperty('originalIndex');
    });
  });

  describe('getFilteredAndSortedFlights', () => {
    it('should return sorted filtered flights', () => {
      const sortState = { field: 'price' as any, direction: 'asc' as any };
      const result = getFilteredAndSortedFlights(mockConnection, {}, '', '', sortState);
      expect(result).toHaveLength(3);
      expect(sortFlights).toHaveBeenCalled();
    });

    it('should handle sorting that reorders flights', () => {
      const reversedFlights = [mockFlight, mockFlight, mockFlight].reverse();
      (sortFlights as jest.Mock).mockReturnValue(reversedFlights);
      const sortState = { field: 'price' as any, direction: 'desc' as any };
      const result = getFilteredAndSortedFlights(mockConnection, {}, '', '', sortState);
      expect(result).toHaveLength(3);
    });

    it('should handle empty connection response', () => {
      const emptyConn = { ...mockConnection, response: [] };
      const sortState = { field: 'price' as any, direction: 'asc' as any };
      const result = getFilteredAndSortedFlights(emptyConn, {}, '', '', sortState);
      expect(result).toHaveLength(0);
    });
  });

  describe('getDynamicHeaderInfo', () => {
    it('should generate header with bound number, route, and date', () => {
      const result = getDynamicHeaderInfo(mockConnection, 0);
      expect(result).toContain('Bound 1');
      expect(result).toContain('JFK - LAX');
      expect(result).toContain('Mon');
    });

    it('should use activeIndex+1 as bound number', () => {
      const result = getDynamicHeaderInfo(mockConnection, 2);
      expect(result).toContain('Bound 3');
    });

    it('should handle missing origin/destination', () => {
      const conn = { ...mockConnection, origin: '', destination: '' };
      const result = getDynamicHeaderInfo(conn, 0);
      expect(result).toContain('Bound 1');
      expect(result).toContain(' - ');
    });

    it('should handle empty response', () => {
      const conn = { ...mockConnection, response: [] };
      const result = getDynamicHeaderInfo(conn, 0);
      expect(result).toContain('Bound 1');
      expect(result).toContain('JFK - LAX');
    });

    it('should handle connection without departure day', () => {
      const connNoDay = {
        ...mockConnection,
        response: [{ segments: [{ depatureFormatedDate: '10 May', depatureFormatedDay: '' }] }],
      };
      const result = getDynamicHeaderInfo(connNoDay, 0);
      expect(result).toContain('10 May');
    });

    it('should handle segments with no date info', () => {
      const connNoDate = {
        ...mockConnection,
        response: [{ segments: [{ depatureFormatedDate: '', depatureFormatedDay: '' }] }],
      };
      const result = getDynamicHeaderInfo(connNoDate, 0);
      expect(result).not.toContain('|  |');
    });
  });

  describe('getDynamicWidth', () => {
    it('should return 239px for 1 column', () => {
      expect(getDynamicWidth(1)).toBe('239px');
    });

    it('should return 478px for 2 columns', () => {
      expect(getDynamicWidth(2)).toBe('478px');
    });

    it('should return 500px for 3 or more columns', () => {
      expect(getDynamicWidth(3)).toBe('500px');
      expect(getDynamicWidth(4)).toBe('500px');
      expect(getDynamicWidth(10)).toBe('500px');
    });

    it('should return 500px for 0 columns', () => {
      expect(getDynamicWidth(0)).toBe('500px');
    });
  });
});
