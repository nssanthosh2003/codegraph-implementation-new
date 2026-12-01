jest.mock('@/modules/prime-booking/components/flights/utils', () => ({
  getCabinColumns: jest.fn((connection: any) => connection?.response?.[0]?.cabins?.map((cabin: any) => cabin.cabinClass) || []),
}))

import {
  handleCabinSelectionChange,
  getCabinHighlightInfo,
  getStopFilterInfo,
  shouldHideFlight,
  parseTimeWindowRange,
  shouldHideFlightByTimeWindow,
  shouldHideFlightByArrivalTime,
  parseDurationFilter,
  shouldHideFlightByDuration,
  parsePriceRangeFilter,
  shouldHideFlightByPriceRange
} from '@/modules/prime-booking/components/flights/utils/flightFilter';

import { Connection } from '@/modules/prime-booking/components/flights/models/FlightResultLists/flightData.models';

describe('FlightFilter Utils', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('handleCabinSelectionChange', () => {
    it('should add cabin to selection', () => {
      const result = handleCabinSelectionChange('', ['Economy']);
      expect(result).toBe('Economy');
    });

    it('should add multiple cabins', () => {
      const result1 = handleCabinSelectionChange('Economy', ['Business']);
      const result2 = handleCabinSelectionChange(result1, ['First']);
      expect(result2).toBe('Economy,Business,First');
    });

    it('should remove cabin from selection', () => {
      const result = handleCabinSelectionChange('Economy,Business', ['Economy']);
      expect(result).toBe('Business');
    });

    it('should handle array input for current selection', () => {
      const result = handleCabinSelectionChange(['Economy', 'Business'], ['First']);
      expect(result).toBe('Economy,Business,First');
    });

    it('should handle empty newValue', () => {
      const result = handleCabinSelectionChange('Economy', []);
      expect(result).toBe('');
    });

    it('should handle null current selection', () => {
      const result = handleCabinSelectionChange(null as any, ['Economy']);
      expect(result).toBe('Economy');
    });

    it('should handle undefined current selection', () => {
      const result = handleCabinSelectionChange(undefined as any, ['Economy']);
      expect(result).toBe('Economy');
    });

    it('should toggle cabin selection correctly', () => {
      let selection = '';
      selection = handleCabinSelectionChange(selection, ['Economy']);
      expect(selection).toBe('Economy');
      selection = handleCabinSelectionChange(selection, ['Economy']);
      expect(selection).toBe('');
    });

    it('should handle special characters in cabin names', () => {
      const result = handleCabinSelectionChange('', ['Premium Economy & Business']);
      expect(result).toBe('Premium Economy & Business');
    });

    it('should maintain order of selections', () => {
      let selection = '';
      selection = handleCabinSelectionChange(selection, ['First']);
      selection = handleCabinSelectionChange(selection, ['Economy']);
      selection = handleCabinSelectionChange(selection, ['Business']);
      expect(selection).toBe('First,Economy,Business');
    });
  });

  describe('getCabinHighlightInfo', () => {
    const mockConnection: Connection = {
      origin: 'JFK',
      destination: 'LAX',
      response: [
        {
          cabins: [
            { cabinClass: 'Economy', flightSKUs: [] },
            { cabinClass: 'Business', flightSKUs: [] },
            { cabinClass: 'First', flightSKUs: [] }
          ]
        }
      ]
    } as any;

    it('should highlight selected cabins', () => {
      const result = getCabinHighlightInfo(mockConnection, 'Economy,Business');
      expect(result).toEqual([
        { columnIndex: 0, cabinClass: 'Economy', isHighlighted: true },
        { columnIndex: 1, cabinClass: 'Business', isHighlighted: true },
        { columnIndex: 2, cabinClass: 'First', isHighlighted: false }
      ]);
    });

    it('should handle single cabin selection', () => {
      const result = getCabinHighlightInfo(mockConnection, 'Economy');
      expect(result[0].isHighlighted).toBe(true);
      expect(result[1].isHighlighted).toBe(false);
      expect(result[2].isHighlighted).toBe(false);
    });

    it('should return empty array for null connection', () => {
      const result = getCabinHighlightInfo(null as any, 'Economy');
      expect(result).toEqual([]);
    });

    it('should return empty array for empty selection', () => {
      const result = getCabinHighlightInfo(mockConnection, '');
      expect(result).toEqual([]);
    });

    it('should handle non-existent cabin selection', () => {
      const result = getCabinHighlightInfo(mockConnection, 'Premium');
      expect(result).toHaveLength(3);
      expect(result.every(r => !r.isHighlighted)).toBe(true);
    });

    it('should handle all cabins selected', () => {
      const result = getCabinHighlightInfo(mockConnection, 'Economy,Business,First');
      expect(result.every(r => r.isHighlighted)).toBe(true);
    });

    it('should handle case sensitivity', () => {
      const result = getCabinHighlightInfo(mockConnection, 'economy');
      expect(result[0].isHighlighted).toBe(false); // Case mismatch
    });
  });

  describe('getStopFilterInfo', () => {
    const mockConnection: Connection = {
      origin: 'JFK',
      destination: 'LAX',
      response: [
        { segments: [{ flightId: 'FL1' }] }, // Non-stop (0 stops)
        { segments: [{ flightId: 'FL2' }, { flightId: 'FL3' }] }, // 1 Stop
        { segments: [{ flightId: 'FL4' }, { flightId: 'FL5' }, { flightId: 'FL6' }] } // 2 Stops
      ]
    } as any;

    it('should identify non-stop flights', () => {
      const result = getStopFilterInfo(mockConnection, 'Non stop');
      expect(result[0].stopCount).toBe(0);
      expect(result[0].stopLabel).toBe('Non stop');
      expect(result[0].shouldHide).toBe(false);
      expect(result[1].shouldHide).toBe(true);
      expect(result[2].shouldHide).toBe(true);
    });

    it('should identify 1-stop flights', () => {
      const result = getStopFilterInfo(mockConnection, '1 Stop');
      expect(result[1].stopCount).toBe(1);
      expect(result[1].stopLabel).toBe('1 Stop');
      expect(result[0].shouldHide).toBe(true);
      expect(result[1].shouldHide).toBe(false);
      expect(result[2].shouldHide).toBe(true);
    });

    it('should identify 2+ stop flights', () => {
      const result = getStopFilterInfo(mockConnection, '2+ Stops');
      expect(result[2].stopCount).toBe(2);
      expect(result[2].stopLabel).toBe('2+ Stops');
      expect(result[0].shouldHide).toBe(true);
      expect(result[1].shouldHide).toBe(true);
      expect(result[2].shouldHide).toBe(false);
    });

    it('should return empty array for null connection', () => {
      const result = getStopFilterInfo(null as any, 'Non stop');
      expect(result).toEqual([]);
    });

    it('should return empty array for empty selection', () => {
      const result = getStopFilterInfo(mockConnection, '');
      expect(result).toEqual([]);
    });

    it('should handle connection with no flights', () => {
      const emptyConnection = { ...mockConnection, response: [] };
      const result = getStopFilterInfo(emptyConnection, 'Non stop');
      expect(result).toEqual([]);
    });
  });

  describe('shouldHideFlight', () => {
    const createFlight = (segmentCount: number) => ({
      segments: Array.from({ length: segmentCount }, (_, i) => ({ flightId: `FL${i}` }))
    });

    it('should hide flights with stops when Non stop selected', () => {
      expect(shouldHideFlight(createFlight(1), 'Non stop')).toBe(false);
      expect(shouldHideFlight(createFlight(2), 'Non stop')).toBe(true);
      expect(shouldHideFlight(createFlight(3), 'Non stop')).toBe(true);
    });

    it('should hide non-matching flights when 1 Stop selected', () => {
      expect(shouldHideFlight(createFlight(1), '1 Stop')).toBe(true);
      expect(shouldHideFlight(createFlight(2), '1 Stop')).toBe(false);
      expect(shouldHideFlight(createFlight(3), '1 Stop')).toBe(true);
    });

    it('should hide non-matching flights when 2+ Stops selected', () => {
      expect(shouldHideFlight(createFlight(1), '2+ Stops')).toBe(true);
      expect(shouldHideFlight(createFlight(2), '2+ Stops')).toBe(true);
      expect(shouldHideFlight(createFlight(3), '2+ Stops')).toBe(false);
      expect(shouldHideFlight(createFlight(4), '2+ Stops')).toBe(false);
    });

    it('should show all flights when no filter selected', () => {
      expect(shouldHideFlight(createFlight(1), '')).toBe(false);
      expect(shouldHideFlight(createFlight(2), '')).toBe(false);
      expect(shouldHideFlight(createFlight(3), '')).toBe(false);
    });

    it('should handle invalid filter values', () => {
      expect(shouldHideFlight(createFlight(1), 'Invalid')).toBe(false);
    });
  });

  describe('parseTimeWindowRange', () => {
    it('should parse morning time window', () => {
      const result = parseTimeWindowRange('Morning (00:00 - 11:59)');
      expect(result).toEqual({ startHour: 0, startMinutes: 0, endHour: 11, endMinutes: 59 });
    });

    it('should parse afternoon time window', () => {
      const result = parseTimeWindowRange('Afternoon (12:00 - 16:59)');
      expect(result).toEqual({ startHour: 12, startMinutes: 0, endHour: 16, endMinutes: 59 });
    });

    it('should parse evening time window', () => {
      const result = parseTimeWindowRange('Evening (17:00 - 23:59)');
      expect(result).toEqual({ startHour: 17, startMinutes: 0, endHour: 23, endMinutes: 59 });
    });

    it('should handle different dash types', () => {
      expect(parseTimeWindowRange('Morning (00:00 - 11:59)')).toBeTruthy();
      expect(parseTimeWindowRange('Morning (00:00 – 11:59)')).toBeTruthy(); // en-dash
      expect(parseTimeWindowRange('Morning (00:00 — 11:59)')).toBeTruthy(); // em-dash
    });

    it('should handle single-digit hours', () => {
      const result = parseTimeWindowRange('Early (6:00 - 9:00)');
      expect(result).toEqual({ startHour: 6, startMinutes: 0, endHour: 9, endMinutes: 0 });
    });

    it('should return null for invalid format', () => {
      expect(parseTimeWindowRange('Invalid')).toBeNull();
      expect(parseTimeWindowRange('Morning')).toBeNull();
      expect(parseTimeWindowRange('')).toBeNull();
      expect(parseTimeWindowRange(null as any)).toBeNull();
    });

    it('should handle 24-hour format', () => {
      const result = parseTimeWindowRange('Late Night (22:00 - 02:00)');
      expect(result).toEqual({ startHour: 22, startMinutes: 0, endHour: 2, endMinutes: 0 });
    });
  });

  describe('shouldHideFlightByTimeWindow', () => {
    const createFlightWithTime = (time: string) => ({
      segments: [{
        depatureFormatedTime: time,
        dateandTime: `2024-01-15T${time}:00.000Z`
      }]
    });

    it('should show flights in morning window', () => {
      expect(shouldHideFlightByTimeWindow(createFlightWithTime('08:00'), 'Morning (00:00 - 11:59)')).toBe(false);
      expect(shouldHideFlightByTimeWindow(createFlightWithTime('11:59'), 'Morning (00:00 - 11:59)')).toBe(false);
    });

    it('should hide flights outside morning window', () => {
      expect(shouldHideFlightByTimeWindow(createFlightWithTime('12:00'), 'Morning (00:00 - 11:59)')).toBe(true);
      expect(shouldHideFlightByTimeWindow(createFlightWithTime('14:00'), 'Morning (00:00 - 11:59)')).toBe(true);
    });

    it('should handle afternoon window', () => {
      expect(shouldHideFlightByTimeWindow(createFlightWithTime('12:00'), 'Afternoon (12:00 - 16:59)')).toBe(false);
      expect(shouldHideFlightByTimeWindow(createFlightWithTime('16:59'), 'Afternoon (12:00 - 16:59)')).toBe(false);
      expect(shouldHideFlightByTimeWindow(createFlightWithTime('17:00'), 'Afternoon (12:00 - 16:59)')).toBe(true);
    });

    it('should handle evening window', () => {
      expect(shouldHideFlightByTimeWindow(createFlightWithTime('17:00'), 'Evening (17:00 - 23:59)')).toBe(false);
      expect(shouldHideFlightByTimeWindow(createFlightWithTime('23:59'), 'Evening (17:00 - 23:59)')).toBe(false);
      expect(shouldHideFlightByTimeWindow(createFlightWithTime('16:59'), 'Evening (17:00 - 23:59)')).toBe(true);
    });

    it('should show all flights when no filter', () => {
      expect(shouldHideFlightByTimeWindow(createFlightWithTime('08:00'), '')).toBe(false);
      expect(shouldHideFlightByTimeWindow(createFlightWithTime('14:00'), '')).toBe(false);
    });

    it('should handle boundary times', () => {
      expect(shouldHideFlightByTimeWindow(createFlightWithTime('00:00'), 'Morning (00:00 - 11:59)')).toBe(false);
      expect(shouldHideFlightByTimeWindow(createFlightWithTime('11:59'), 'Morning (00:00 - 11:59)')).toBe(false);
      expect(shouldHideFlightByTimeWindow(createFlightWithTime('12:00'), 'Morning (00:00 - 11:59)')).toBe(true);
    });

    it('should handle flights with missing time data', () => {
      expect(shouldHideFlightByTimeWindow({}, 'Morning (00:00 - 11:59)')).toBe(false);
      expect(shouldHideFlightByTimeWindow({ segments: [{}] }, 'Morning (00:00 - 11:59)')).toBe(false);
    });

    it('should prioritize formatted time over ISO time', () => {
      const flight = {
        segments: [{
          depatureFormatedTime: '08:00', // Should use this
          dateandTime: '2024-01-15T14:00:00.000Z' // Not this
        }]
      };
      expect(shouldHideFlightByTimeWindow(flight, 'Morning (00:00 - 11:59)')).toBe(false);
    });
    
    it('falls back through alternate departure time fields', () => {
      expect(shouldHideFlightByTimeWindow({ departure: { formatedTime: '08:30' } }, 'Morning (00:00 - 11:59)')).toBe(false)
      expect(shouldHideFlightByTimeWindow({ segments: [{ depatureFormatedTime: 'bad', dateandTime: '2024-01-15T08:30:00Z' }] }, 'Morning (00:00 - 11:59)')).toBe(false)
      expect(shouldHideFlightByTimeWindow({ departure: { dateTime: '2024-01-15T14:30:00Z' } }, 'Afternoon (12:00 - 16:59)')).toBe(false)
      expect(shouldHideFlightByTimeWindow({ segments: [{ depatureFormatedTime: 'bad', dateandTime: 'bad' }], departure: { dateTime: 'bad' } }, 'Morning (00:00 - 11:59)')).toBe(false)
    })

    it('handles overnight and end-of-day time windows', () => {
      expect(shouldHideFlightByTimeWindow(createFlightWithTime('23:30'), 'Late night (22:00 - 02:00)')).toBe(false)
      expect(shouldHideFlightByTimeWindow(createFlightWithTime('01:00'), 'Late night (22:00 - 02:00)')).toBe(false)
      expect(shouldHideFlightByTimeWindow(createFlightWithTime('12:00'), 'Late night (22:00 - 02:00)')).toBe(true)
      expect(shouldHideFlightByTimeWindow(createFlightWithTime('23:59'), 'All day (00:00 - 24:00)')).toBe(false)
    })
  });

  describe('shouldHideFlightByArrivalTime', () => {
    const createFlightWithArrivalTime = (time: string) => ({
      segments: [
        { depatureFormatedTime: '08:00' },
        { arrivalFormatedTime: time }
      ]
    });

    it('should show flights when arrival matches selected window', () => {
      const selectedArrival = ['Morning (00:00 - 11:59)'];
      expect(shouldHideFlightByArrivalTime(createFlightWithArrivalTime('11:59'), selectedArrival)).toBe(false);
    });

    it('should hide flights when arrival is outside selected window', () => {
      const selectedArrival = ['Afternoon (12:00 - 16:59)'];
      expect(shouldHideFlightByArrivalTime(createFlightWithArrivalTime('17:00'), selectedArrival)).toBe(true);
    });

    it('should support multiple selected arrival windows', () => {
      const selectedArrival = ['Morning (00:00 - 11:59)', 'Evening (17:00 - 23:59)'];
      expect(shouldHideFlightByArrivalTime(createFlightWithArrivalTime('18:15'), selectedArrival)).toBe(false);
      expect(shouldHideFlightByArrivalTime(createFlightWithArrivalTime('13:00'), selectedArrival)).toBe(true);
    });

    it('should show all flights when no arrival filter selected', () => {
      expect(shouldHideFlightByArrivalTime(createFlightWithArrivalTime('13:00'), [])).toBe(false);
      expect(shouldHideFlightByArrivalTime(createFlightWithArrivalTime('13:00'), null as any)).toBe(false);
    });
    
    it('keeps flights with missing arrival time and hides for malformed selected windows', () => {
      expect(shouldHideFlightByArrivalTime({ segments: [{}] }, ['Morning (00:00 - 11:59)'])).toBe(false)
      expect(shouldHideFlightByArrivalTime(createFlightWithArrivalTime('09:00'), ['malformed'])).toBe(true)
    })
  });

  describe('parseDurationFilter', () => {
    it('should parse range format', () => {
      expect(parseDurationFilter('6h - 12h')).toEqual({ min: 6, max: 12 });
      expect(parseDurationFilter('6hr - 12hr')).toEqual({ min: 6, max: 12 });
    });

    it('should parse over format', () => {
      expect(parseDurationFilter('over 12h')).toEqual({ min: 12, max: Infinity });
      expect(parseDurationFilter('over 12hr')).toEqual({ min: 12, max: Infinity });
    });

    it('should parse under format', () => {
      expect(parseDurationFilter('under 6h')).toEqual({ min: 0, max: 6 });
      expect(parseDurationFilter('under 6hr')).toEqual({ min: 0, max: 6 });
    });

    it('should handle case insensitivity', () => {
      expect(parseDurationFilter('OVER 12H')).toEqual({ min: 12, max: Infinity });
      expect(parseDurationFilter('Under 6H')).toEqual({ min: 0, max: 6 });
    });

    it('should return null for invalid format', () => {
      expect(parseDurationFilter('invalid')).toBeNull();
      expect(parseDurationFilter('')).toBeNull();
      expect(parseDurationFilter(null as any)).toBeNull();
    });
  });

  describe('shouldHideFlightByDuration', () => {
    const createFlightWithDuration = (duration: string | number) => ({
      formattedDuration: typeof duration === 'string' ? duration : undefined,
      duration: typeof duration === 'number' ? duration : undefined
    });

    it('should show flights in range', () => {
      expect(shouldHideFlightByDuration(createFlightWithDuration('8hr 30m'), '6h - 12h')).toBe(false);
      expect(shouldHideFlightByDuration(createFlightWithDuration('10hr 0m'), '6h - 12h')).toBe(false);
    });

    it('should hide flights outside range', () => {
      expect(shouldHideFlightByDuration(createFlightWithDuration('5hr 0m'), '6h - 12h')).toBe(true);
      expect(shouldHideFlightByDuration(createFlightWithDuration('13hr 0m'), '6h - 12h')).toBe(true);
    });

    it('should handle over duration filter', () => {
      expect(shouldHideFlightByDuration(createFlightWithDuration('15hr 0m'), 'over 12h')).toBe(false);
      expect(shouldHideFlightByDuration(createFlightWithDuration('10hr 0m'), 'over 12h')).toBe(true);
    });

    it('should handle under duration filter', () => {
      expect(shouldHideFlightByDuration(createFlightWithDuration('4hr 0m'), 'under 6h')).toBe(false);
      expect(shouldHideFlightByDuration(createFlightWithDuration('7hr 0m'), 'under 6h')).toBe(true);
    });

    it('should handle duration in seconds', () => {
      expect(shouldHideFlightByDuration(createFlightWithDuration(28800), '6h - 12h')).toBe(false); // 8 hours
      expect(shouldHideFlightByDuration(createFlightWithDuration(14400), '6h - 12h')).toBe(true); // 4 hours
    });

    it('should show all flights when no filter', () => {
      expect(shouldHideFlightByDuration(createFlightWithDuration('8hr 0m'), '')).toBe(false);
    });

    it('should handle missing duration data', () => {
      expect(shouldHideFlightByDuration({}, '6h - 12h')).toBe(false);
    });

    it('uses numeric formatted and alternate duration properties', () => {
      expect(shouldHideFlightByDuration({ formattedDuration: 8 }, '6h - 12h')).toBe(false)
      expect(shouldHideFlightByDuration({ totalDuration: 8 }, '6h - 12h')).toBe(false)
      expect(shouldHideFlightByDuration({ flightDuration: 13 }, '6h - 12h')).toBe(true)
      expect(shouldHideFlightByDuration({ formattedDuration: '45m' }, 'under 2h')).toBe(false)
    })

    it('should handle boundary durations', () => {
      expect(shouldHideFlightByDuration(createFlightWithDuration('6hr 0m'), '6h - 12h')).toBe(false);
      expect(shouldHideFlightByDuration(createFlightWithDuration('12hr 0m'), '6h - 12h')).toBe(false);
    });
  });

  describe('parsePriceRangeFilter', () => {
    it('should parse valid price range', () => {
      expect(parsePriceRangeFilter('100-300')).toEqual({ min: 100, max: 300 });
      expect(parsePriceRangeFilter('500-1000')).toEqual({ min: 500, max: 1000 });
    });

    it('should handle whitespace', () => {
      expect(parsePriceRangeFilter(' 100 - 300 ')).toEqual({ min: 100, max: 300 }); // parseInt trims whitespace
      expect(parsePriceRangeFilter('100-300')).toEqual({ min: 100, max: 300 });
    });

    it('should return null for invalid format', () => {
      expect(parsePriceRangeFilter('invalid')).toBeNull();
      expect(parsePriceRangeFilter('100')).toBeNull();
      expect(parsePriceRangeFilter('')).toBeNull();
      expect(parsePriceRangeFilter(null as any)).toBeNull();
    });

    it('should return null for non-numeric values', () => {
      expect(parsePriceRangeFilter('abc-xyz')).toBeNull();
      expect(parsePriceRangeFilter('100-abc')).toBeNull();
    });
  });

  describe('shouldHideFlightByPriceRange', () => {
    const createFlightWithPrice = (price: number) => ({
      cabins: [{
        flightSKUs: [{
          prices: {
            totalPrices: [{
              totalFare: price
            }]
          }
        }]
      }]
    });

    it('should show flights in price range', () => {
      expect(shouldHideFlightByPriceRange(createFlightWithPrice(200), '100-300')).toBe(false);
      expect(shouldHideFlightByPriceRange(createFlightWithPrice(250), '100-300')).toBe(false);
    });

    it('should hide flights outside price range', () => {
      expect(shouldHideFlightByPriceRange(createFlightWithPrice(50), '100-300')).toBe(true);
      expect(shouldHideFlightByPriceRange(createFlightWithPrice(400), '100-300')).toBe(true);
    });

    it('should handle boundary prices', () => {
      expect(shouldHideFlightByPriceRange(createFlightWithPrice(100), '100-300')).toBe(false);
      expect(shouldHideFlightByPriceRange(createFlightWithPrice(300), '100-300')).toBe(false);
    });

    it('should show all flights when no filter', () => {
      expect(shouldHideFlightByPriceRange(createFlightWithPrice(200), '')).toBe(false);
    });

    it('should handle missing price data', () => {
      expect(shouldHideFlightByPriceRange({}, '100-300')).toBe(false);
      expect(shouldHideFlightByPriceRange({ cabins: [] }, '100-300')).toBe(false);
    });

    it('should handle multiple SKUs and find valid price', () => {
      const flight = {
        cabins: [{
          flightSKUs: [
            { prices: { totalPrices: [{ totalFare: 50 }] } }, // Outside range
            { prices: { totalPrices: [{ totalFare: 200 }] } }, // In range
            { prices: { totalPrices: [{ totalFare: 400 }] } } // Outside range
          ]
        }]
      };
      expect(shouldHideFlightByPriceRange(flight, '100-300')).toBe(false);
    });

    it('should hide when no prices in range', () => {
      const flight = {
        cabins: [{
          flightSKUs: [
            { prices: { totalPrices: [{ totalFare: 50 }] } },
            { prices: { totalPrices: [{ totalFare: 400 }] } }
          ]
        }]
      };
      expect(shouldHideFlightByPriceRange(flight, '100-300')).toBe(true);
    });
  });
  
  it('uses totalAmount fallback and ignores zero or non-numeric prices', () => {
      const flight = { cabins: [{ flightSKUs: [
        { prices: { totalPrices: [{ totalFare: 0, totalAmount: 180 }] } },
        { prices: { totalPrices: [{ totalFare: '220' }] } },
        {},
      ] }] }
      expect(shouldHideFlightByPriceRange(flight, '100-300')).toBe(false)
      expect(shouldHideFlightByPriceRange({ cabins: [{ flightSKUs: [null, {}] }] }, '100-300')).toBe(false)
    })

  describe('Edge Cases and Performance', () => {
    it('should handle very large numbers in price range', () => {
      const flight = {
        cabins: [{
          flightSKUs: [{
            prices: {
              totalPrices: [{ totalFare: 999999 }]
            }
          }]
        }]
      };
      expect(shouldHideFlightByPriceRange(flight, '100000-1000000')).toBe(false);
    });

    it('should handle decimal prices', () => {
      const flight = {
        cabins: [{
          flightSKUs: [{
            prices: {
              totalPrices: [{ totalFare: 299.99 }]
            }
          }]
        }]
      };
      expect(shouldHideFlightByPriceRange(flight, '200-300')).toBe(false);
    });

    it('should handle performance with many segments', () => {
      const manySegments = Array.from({ length: 100 }, (_, i) => ({ flightId: `FL${i}` }));
      const flight = { segments: manySegments };
      
      const start = performance.now();
      shouldHideFlight(flight, '2+ Stops');
      const end = performance.now();
      
      expect(end - start).toBeLessThan(10); // Should be fast
    });

    it('should handle concurrent filter operations', () => {
      const flights = Array.from({ length: 100 }, (_, i) => ({
        segments: Array.from({ length: i % 4 }, () => ({ flightId: 'FL' })),
        formattedDuration: `${i % 24}hr 30m`,
        cabins: [{
          flightSKUs: [{
            prices: { totalPrices: [{ totalFare: 100 + i * 10 }] }
          }]
        }]
      }));

      flights.forEach(flight => {
        shouldHideFlight(flight, 'Non stop');
        shouldHideFlightByDuration(flight, '6h - 12h');
        shouldHideFlightByPriceRange(flight, '200-500');
      });

      // Should complete without errors
      expect(flights).toHaveLength(100);
    });
  });
});
