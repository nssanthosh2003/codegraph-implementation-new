import {
  mapAPIResponseToFiltersModel,
  mapStringArrayToFilterOptions,
  mapFiltersModelToUI,
  createEmptyFiltersData,
  storeMultipleConnectionFilters,
  hasSelectedFilters,
  clearAllFilters,
  getConnectionDisplayText,
  extractFareTypesWithCodes,
  extractFareTypesByCabinSelection,
  generateDynamicPriceRanges,
} from '@/modules/prime-booking/components/flights/utils/filter-operations';
import { generateDynamicPriceRanges as utilsGenerateDynamicPriceRanges } from '@/modules/prime-booking/components/flights/utils/filter-utils';

describe('filter-operations', () => {
  it('re-exports generateDynamicPriceRanges from filter-utils', () => {
    expect(generateDynamicPriceRanges).toBe(utilsGenerateDynamicPriceRanges);
  });

  describe('createEmptyFiltersData', () => {
    it('should return empty arrays for all filter types', () => {
      const result = createEmptyFiltersData();
      expect(result.cabin).toEqual([]);
      expect(result.stop).toEqual([]);
      expect(result.price).toEqual([]);
      expect(result.timeWindow).toEqual({ departure: [], arrival: [] });
      expect(result.duration).toEqual([]);
      expect(result.fareType).toEqual([]);
    });
  });

  describe('mapStringArrayToFilterOptions', () => {
    it('should map string array to filter options', () => {
      const result = mapStringArrayToFilterOptions(['Economy', 'Business', 'First']);
      expect(result).toHaveLength(3);
      expect(result[0]).toEqual({ label: 'Economy', value: 'Economy' });
      expect(result[1]).toEqual({ label: 'Business', value: 'Business' });
      expect(result[2]).toEqual({ label: 'First', value: 'First' });
    });

    it('should return empty array for empty input', () => {
      const result = mapStringArrayToFilterOptions([]);
      expect(result).toEqual([]);
    });

    it('should use same value for label and value', () => {
      const result = mapStringArrayToFilterOptions(['NonStop']);
      expect(result[0].label).toBe('NonStop');
      expect(result[0].value).toBe('NonStop');
    });

    it('should handle object payload by mapping object values', () => {
      const result = mapStringArrayToFilterOptions({
        first: 'Economy',
        second: 'Business',
      });

      expect(result).toEqual([
        { label: 'Economy', value: 'Economy' },
        { label: 'Business', value: 'Business' },
      ]);
    });

    it('should handle scalar payloads safely', () => {
      expect(mapStringArrayToFilterOptions('Economy')).toHaveLength(7);
      expect(mapStringArrayToFilterOptions(1)).toEqual([]);
    });

    it('should map named objects and stringify unnamed values', () => {
      expect(mapStringArrayToFilterOptions([
        { name: 'Economy', code: 'Y' },
        4,
      ])).toEqual([
        { label: 'Economy', value: 'Economy' },
        { label: '4', value: '4' },
      ]);
    });
  });

  describe('mapAPIResponseToFiltersModel', () => {
    it('should map filters from dataLists.filters', () => {
      const apiResponse = {
        dataLists: {
          filters: {
            cabin: ['Economy', 'Business'],
            stop: ['0', '1'],
            price: ['0-500', '500-1000'],
            timeWindow: {
              departure: ['Morning (00:00 - 11:59)'],
              arrival: ['Afternoon (12:00 - 17:59)'],
            },
            duration: ['0-5h', '5-10h'],
            fareType: ['Flexible', 'Regular'],
          },
        },
      };

      const result = mapAPIResponseToFiltersModel(apiResponse);
      expect(result.cabin).toHaveLength(2);
      expect(result.stop).toHaveLength(2);
      expect(result.price).toHaveLength(2);
      expect(result.timeWindow.departure).toEqual([{
        label: 'Morning Departure',
        value: 'Morning (00:00 - 11:59)',
        timeRange: '00:00 - 11:59 h',
      }]);
      expect(result.timeWindow.arrival).toEqual([{
        label: 'Afternoon Arrival',
        value: 'Afternoon (12:00 - 17:59)',
        timeRange: '12:00 - 17:59 h',
      }]);
      expect(result.duration).toHaveLength(2);
      expect(result.fareType).toHaveLength(2);
    });

    it('should map filters from nested getOffers response', () => {
      const apiResponse = {
        data: {
          getOffers: {
            response: {
              dataLists: {
                filters: {
                  cabin: ['Economy'],
                  stop: ['0'],
                  price: [],
                  timeWindow: [],
                  duration: [],
                  fareType: [],
                },
              },
            },
          },
        },
      };

      const result = mapAPIResponseToFiltersModel(apiResponse);
      expect(result.cabin).toHaveLength(1);
      expect(result.cabin[0].value).toBe('Economy');
    });

    it('should return empty filters when no filters in response', () => {
      const result = mapAPIResponseToFiltersModel({});
      expect(result).toEqual(createEmptyFiltersData());
    });

    it('should return empty filters for null response', () => {
      const result = mapAPIResponseToFiltersModel(null);
      expect(result).toEqual(createEmptyFiltersData());
    });

    it('should handle partial filter data', () => {
      const apiResponse = {
        dataLists: {
          filters: {
            cabin: ['Economy'],
          },
        },
      };

      const result = mapAPIResponseToFiltersModel(apiResponse);
      expect(result.cabin).toHaveLength(1);
      expect(result.stop).toEqual([]);
    });

    it('should handle empty arrays in filter data', () => {
      const apiResponse = {
        dataLists: {
          filters: {
            cabin: [],
            stop: [],
            price: [],
            timeWindow: [],
            duration: [],
            fareType: [],
          },
        },
      };

      const result = mapAPIResponseToFiltersModel(apiResponse);
      expect(result.cabin).toEqual([]);
    });

    it('should handle non-array filter values without throwing', () => {
      const apiResponse = {
        dataLists: {
          filters: {
            cabin: { first: 'Economy', second: 'Business' },
            stop: '0',
            price: 100,
            timeWindow: null,
            duration: undefined,
            fareType: false,
          },
        },
      };

      const result = mapAPIResponseToFiltersModel(apiResponse);

      expect(result.cabin).toEqual([
        { label: 'Economy', value: 'Economy' },
        { label: 'Business', value: 'Business' },
      ]);
      expect(result.stop).toEqual([{ label: '0', value: '0' }]);
      expect(result.price).toEqual([]);
      expect(result.timeWindow).toEqual({ departure: [], arrival: [] });
      expect(result.duration).toEqual([]);
      expect(result.fareType).toEqual([]);
    });

    it('uses cabin lookup data and parses unformatted time windows', () => {
      const result = mapAPIResponseToFiltersModel({
        dataLists: {
          cabins: {
            Y: { name: 'Economy', code: 'Y' },
            J: { name: 'Business', code: 'J' },
          },
          filters: {
            cabin: ['Ignored'],
            timeWindow: { departure: ['Anytime'], arrival: [] },
          },
        },
      });

      expect(result.cabin).toEqual([
        { label: 'Economy', value: 'Economy' },
        { label: 'Business', value: 'Business' },
      ]);
      expect(result.timeWindow.departure).toEqual([
        { label: 'Anytime Departure', value: 'Anytime' },
      ]);
    });
  });

  describe('mapFiltersModelToUI', () => {
    it('should prepend default option to cabin filter', () => {
      const filterOptions = [
        { label: 'Economy', value: 'Economy' },
        { label: 'Business', value: 'Business' },
      ];

      const result = mapFiltersModelToUI(filterOptions, 'cabin');
      expect(result.length).toBe(3);
      expect(result[1].value).toBe('Economy');
      expect(result[2].value).toBe('Business');
    });

    it('should prepend default option to stop filter', () => {
      const filterOptions = [{ label: '0', value: '0' }];
      const result = mapFiltersModelToUI(filterOptions, 'stop');
      expect(result.length).toBe(2);
    });

    it('should prepend default option to price filter', () => {
      const filterOptions = [{ label: '0-500', value: '0-500' }];
      const result = mapFiltersModelToUI(filterOptions, 'price');
      expect(result.length).toBe(2);
    });

    it('should prepend default option to timeWindow filter', () => {
      const filterOptions = [{ label: 'Morning', value: 'Morning' }];
      const result = mapFiltersModelToUI(filterOptions, 'timeWindow');
      expect(result.length).toBe(2);
    });

    it('should prepend default option to duration filter', () => {
      const filterOptions = [{ label: '0-5h', value: '0-5h' }];
      const result = mapFiltersModelToUI(filterOptions, 'duration');
      expect(result.length).toBe(2);
    });

    it('should prepend default option to fareType filter', () => {
      const filterOptions = [{ label: 'Flexible', value: 'Flexible' }];
      const result = mapFiltersModelToUI(filterOptions, 'fareType');
      expect(result.length).toBe(2);
    });

    it('should return only default option for empty filter array', () => {
      const result = mapFiltersModelToUI([], 'cabin');
      expect(result.length).toBe(1);
    });

    it('should preserve label and value from filter options', () => {
      const filterOptions = [{ label: 'Business Class', value: 'Business' }];
      const result = mapFiltersModelToUI(filterOptions, 'cabin');
      expect(result[1].label).toBe('Business Class');
      expect(result[1].value).toBe('Business');
    });

    it('preserves a time range when present', () => {
      const result = mapFiltersModelToUI([
        { label: 'Morning Departure', value: 'Morning', timeRange: '00:00 - 11:59 h' },
      ], 'timeWindow');

      expect(result[1]).toEqual({
        label: 'Morning Departure',
        value: 'Morning',
        timeRange: '00:00 - 11:59 h',
      });
    });
  });

  it('stores filters for multiple connections', () => {
    const result = storeMultipleConnectionFilters([
      { dataLists: { filters: { cabin: ['Economy'] } } },
      {},
    ]);

    expect(result.filter).toHaveLength(2);
    expect(result.filter[0].cabin[0].value).toBe('Economy');
    expect(result.filter[1]).toEqual(createEmptyFiltersData());
  });

  it('detects and clears selected filters', () => {
    expect(hasSelectedFilters({ cabin: '', stop: '' })).toBe(false);
    expect(hasSelectedFilters({ cabin: 'Economy', stop: '' })).toBe(true);
    expect(clearAllFilters()).toEqual({
      cabin: '',
      stop: '',
      price: '',
      timeWindow: '',
      duration: '',
      fareType: '',
    });
  });

  it('formats connection display text safely', () => {
    expect(getConnectionDisplayText('jfk', 'lax')).toBe('JFK - LAX');
    expect(getConnectionDisplayText(undefined as any, null as any)).toBe(' - ');
  });

  describe('fare type extraction', () => {
    const connection = {
      response: [
        {
          cabins: [
            {
              cabinClass: 'Economy Class',
              flightSKUs: [
                { SKUName: 'Basic', SKUCode: 'B' },
                { SKUName: 'Flex', SKUCode: 'F' },
                { SKUName: 'Basic', SKUCode: 'B2' },
                { SKUName: '', SKUCode: 'X' },
              ],
            },
            {
              cabinClass: 'Business',
              flightSKUs: [{ SKUName: 'Business Flex' }],
            },
          ],
        },
        { cabins: undefined },
      ],
    } as any;

    it('extracts unique fare types with the default option', () => {
      const result = extractFareTypesWithCodes(connection);

      expect(result.slice(1)).toEqual([
        { label: 'Basic', value: 'Basic' },
        { label: 'Flex', value: 'Flex' },
      ]);
    });

    it('returns only the default fare type without a response', () => {
      expect(extractFareTypesWithCodes(undefined)).toHaveLength(1);
    });

    it('extracts all unique fare families when no cabin is selected', () => {
      expect(extractFareTypesByCabinSelection(connection, [])).toEqual([
        { label: 'Basic', value: 'Basic' },
        { label: 'Flex', value: 'Flex' },
        { label: 'Business Flex', value: 'Business Flex' },
      ]);
    });

    it('filters fare families by normalized cabin name', () => {
      expect(extractFareTypesByCabinSelection(connection, ['economy'])).toEqual([
        { label: 'Basic', value: 'Basic' },
        { label: 'Flex', value: 'Flex' },
      ]);
    });

    it('returns no fare families for missing flights or an unmatched cabin', () => {
      expect(extractFareTypesByCabinSelection(undefined, [])).toEqual([]);
      expect(extractFareTypesByCabinSelection({ response: [] } as any, [])).toEqual([]);
      expect(extractFareTypesByCabinSelection(connection, ['First'])).toEqual([]);
    });

    it('skips missing cabins, SKU arrays, and incomplete fare codes', () => {
      expect(extractFareTypesWithCodes({
        response: [
          null,
          {},
          { cabins: [null, {}, { flightSKUs: null }, { flightSKUs: [{ SKUName: 'No Code' }, {}] }] },
        ]
      })).toHaveLength(1)
      expect(extractFareTypesByCabinSelection({ response: [{ cabins: [{ flightSKUs: undefined }] }] } as any, []))
        .toEqual([])
    })
  });
});
