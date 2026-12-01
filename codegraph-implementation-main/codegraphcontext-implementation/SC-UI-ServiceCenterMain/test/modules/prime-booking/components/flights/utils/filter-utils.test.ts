import {
  mapFiltersFromAPI,
  mapFilterArrayToOptions,
  mapFilterOptionsForUI,
  getConnectionDisplayText,
  getFlightOperators,
  getFormattedDeparture,
  getFormattedArrival,
  storeFiltersFromAPICall,
  extractAllPricesFromConnection,
  generateDynamicPriceRanges
} from '@/modules/prime-booking/components/flights/utils/filter-utils';

import {
  FiltersData,
  FilterOption
} from '@/modules/prime-booking/components/flights/models/FlightResultFilter/flightFilter.models';

// Mock data for testing
const mockAPIFilters = {
  cabin: ['Economy', 'Business', 'First'],
  stop: ['Non-stop', '1 stop', '2+ stops'],
  timeWindow: {
    departure: ['Morning', 'Afternoon', 'Evening'],
    arrival: ['Morning', 'Afternoon', 'Evening']
  },
  duration: ['Short (< 4h)', 'Medium (4-8h)', 'Long (> 8h)'],
  fareType: ['Basic Economy', 'Standard Economy', 'Premium Economy']
};

const mockFlightResults = [
  {
    id: 'flight1',
    price: { total: 350, currency: 'USD' },
    airline: 'American Airlines',
    stops: 0,
    duration: 240,
    departure: { time: '08:00' },
    arrival: { time: '12:00' },
    cabinClass: 'Economy'
  },
  {
    id: 'flight2', 
    price: { total: 525, currency: 'USD' },
    airline: 'Delta Airlines',
    stops: 1,
    duration: 360,
    departure: { time: '14:30' },
    arrival: { time: '20:30' },
    cabinClass: 'Business'
  }
];

describe('Flight Filter Utils', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('mapFiltersFromAPI', () => {
    it('should map API filters to FiltersData structure', () => {
      const result = mapFiltersFromAPI(mockAPIFilters);
      
      expect(result).toMatchObject({
        cabin: expect.arrayContaining([
          expect.objectContaining({ label: 'Economy', value: 'Economy' }),
          expect.objectContaining({ label: 'Business', value: 'Business' }),
          expect.objectContaining({ label: 'First', value: 'First' })
        ]),
        stop: expect.arrayContaining([
          expect.objectContaining({ label: 'Non-stop', value: 'Non-stop' }),
          expect.objectContaining({ label: '1 stop', value: '1 stop' }),
          expect.objectContaining({ label: '2+ stops', value: '2+ stops' })
        ]),
        price: [], // Price filter is generated dynamically from UI
        timeWindow: {
          departure: expect.arrayContaining([
          expect.objectContaining({ label: 'Morning', value: 'Morning' }),
          expect.objectContaining({ label: 'Afternoon', value: 'Afternoon' }),
          expect.objectContaining({ label: 'Evening', value: 'Evening' })
        ]),
        arrival: expect.arrayContaining([
            expect.objectContaining({ label: 'Morning', value: 'Morning' }),
            expect.objectContaining({ label: 'Afternoon', value: 'Afternoon' }),
            expect.objectContaining({ label: 'Evening', value: 'Evening' })
          ])
        },
        duration: expect.arrayContaining([
          expect.objectContaining({ label: 'Short (< 4h)', value: 'Short (< 4h)' }),
          expect.objectContaining({ label: 'Medium (4-8h)', value: 'Medium (4-8h)' }),
          expect.objectContaining({ label: 'Long (> 8h)', value: 'Long (> 8h)' })
        ]),
        fareType: expect.arrayContaining([
          expect.objectContaining({ label: 'Basic Economy', value: 'Basic Economy' }),
          expect.objectContaining({ label: 'Standard Economy', value: 'Standard Economy' }),
          expect.objectContaining({ label: 'Premium Economy', value: 'Premium Economy' })
        ])
      });
    });

    it('should handle empty API filters', () => {
      const result = mapFiltersFromAPI({});
      
      expect(result).toMatchObject({
        cabin: [],
        stop: [],
        price: [],
        timeWindow: { departure: [], arrival: [] },
        duration: [],
        fareType: []
      });
    });

    it('should handle null/undefined API filters', () => {
      const result1 = mapFiltersFromAPI(null);
      const result2 = mapFiltersFromAPI(undefined);
      
      [result1, result2].forEach(result => {
        expect(result).toMatchObject({
          cabin: [],
          stop: [],
          price: [],
          timeWindow: { departure: [], arrival: [] },
          duration: [],
          fareType: []
        });
      });
    });

    it('should handle partial API filters', () => {
      const partialFilters = {
        cabin: ['Economy', 'Business'],
        stop: ['Non-stop']
        // Missing timeWindow, duration, fareType
      };
      
      const result = mapFiltersFromAPI(partialFilters);
      
      expect(result.cabin).toHaveLength(2);
      expect(result.stop).toHaveLength(1);
      expect(result.timeWindow).toEqual({ departure: [], arrival: [] });
      expect(result.duration).toEqual([]);
      expect(result.fareType).toEqual([]);
    });

    it('should handle incomplete filter properties', () => {
      // Test case: When API returns partial data
      const incompleteFilters = {
        cabin: ['Economy', 'Business'], // Valid array
        // stop is missing (undefined)
        timeWindow: [], // Empty array
        duration: ['Short', 'Medium'] // Valid array
        // fareType is missing
      };
      
      const result = mapFiltersFromAPI(incompleteFilters);
      
      expect(result.cabin).toEqual([
        { label: 'Economy', value: 'Economy' },
        { label: 'Business', value: 'Business' }
      ]);
      expect(result.stop).toEqual([]); // undefined becomes empty array due to || []
      expect(result.timeWindow).toEqual({ departure: [], arrival: [] });
      expect(result.duration).toEqual([
        { label: 'Short', value: 'Short' },
        { label: 'Medium', value: 'Medium' }
      ]);
      expect(result.fareType).toEqual([]); // undefined becomes empty array due to || []
    });

    it('should preserve filter order from API', () => {
      const orderedFilters = {
        cabin: ['First', 'Business', 'Economy'] // Reverse order
      };
      
      const result = mapFiltersFromAPI(orderedFilters);
      
      expect(result.cabin[0].value).toBe('First');
      expect(result.cabin[1].value).toBe('Business');
      expect(result.cabin[2].value).toBe('Economy');
    });
  });

  describe('mapFilterArrayToOptions', () => {
    it('should convert string array to FilterOption array', () => {
      const filterValues = ['Economy', 'Business', 'First'];
      const result = mapFilterArrayToOptions(filterValues);
      
      expect(result).toEqual([
        { label: 'Economy', value: 'Economy' },
        { label: 'Business', value: 'Business' },
        { label: 'First', value: 'First' }
      ]);
    });

    it('should handle empty array', () => {
      const result = mapFilterArrayToOptions([]);
      expect(result).toEqual([]);
    });

    it('should handle array with empty/null values', () => {
      const filterValues = ['Economy', '', null, undefined, 'Business'];
      const result = mapFilterArrayToOptions(filterValues);
      
      expect(result).toEqual([
        { label: 'Economy', value: 'Economy' },
        { label: '', value: '' },
        { label: null, value: null },
        { label: undefined, value: undefined },
        { label: 'Business', value: 'Business' }
      ]);
    });

    it('should handle non-string values', () => {
      const filterValues = [123, true, { object: 'value' }];
      const result = mapFilterArrayToOptions(filterValues as any);
      
      expect(result).toEqual([
        { label: 123, value: 123 },
        { label: true, value: true },
        { label: { object: 'value' }, value: { object: 'value' } }
      ]);
    });

    it('should handle large arrays efficiently', () => {
      const largeArray = Array.from({ length: 1000 }, (_, i) => `Option${i}`);
      
      const start = performance.now();
      const result = mapFilterArrayToOptions(largeArray);
      const end = performance.now();
      
      expect(result).toHaveLength(1000);
      expect(end - start).toBeLessThan(100); // Should complete within 100ms
      expect(result[0]).toEqual({ label: 'Option0', value: 'Option0' });
      expect(result[999]).toEqual({ label: 'Option999', value: 'Option999' });
    });

    it('should handle special characters and unicode', () => {
      const specialValues = ['Café', '中文', 'Español', '🛩️ Flight', 'A&B Airlines'];
      const result = mapFilterArrayToOptions(specialValues);
      
      specialValues.forEach((value, index) => {
        expect(result[index]).toEqual({ label: value, value: value });
      });
    });
  });

  describe('mapFilterOptionsForUI', () => {
    const mockFilterOptions: FilterOption[] = [
      { label: 'Economy Class', value: 'economy' },
      { label: 'Business Class', value: 'business' },
      { label: 'First Class', value: 'first' }
    ];

    it('should map FilterOptions to UI dropdown format', () => {
      const result = mapFilterOptionsForUI(mockFilterOptions);
      
      expect(result).toEqual([
        { label: 'Economy Class', value: 'economy' },
        { label: 'Business Class', value: 'business' },
        { label: 'First Class', value: 'first' }
      ]);
    });

    it('should handle empty FilterOption array', () => {
      const result = mapFilterOptionsForUI([]);
      expect(result).toEqual([]);
    });

    it('should preserve label-value structure', () => {
      const complexOptions: FilterOption[] = [
        { label: 'Display Name', value: 'internal_value' },
        { label: 'Localized Text', value: 'KEY_1' }
      ];
      
      const result = mapFilterOptionsForUI(complexOptions);
      
      expect(result).toEqual([
        { label: 'Display Name', value: 'internal_value' },
        { label: 'Localized Text', value: 'KEY_1' }
      ]);
    });

    it('should handle missing label/value properties gracefully', () => {
      const incompleteOptions = [
        { label: 'Has Label' } as FilterOption,
        { value: 'has_value' } as FilterOption,
        {} as FilterOption
      ];
      
      const result = mapFilterOptionsForUI(incompleteOptions);
      
      expect(result).toEqual([
        { label: 'Has Label', value: undefined },
        { label: undefined, value: 'has_value' },
        { label: undefined, value: undefined }
      ]);
    });

    it('should maintain order of options', () => {
      const orderedOptions: FilterOption[] = [
        { label: 'Z Option', value: 'z' },
        { label: 'A Option', value: 'a' },
        { label: 'M Option', value: 'm' }
      ];
      
      const result = mapFilterOptionsForUI(orderedOptions);
      
      expect(result[0].label).toBe('Z Option');
      expect(result[1].label).toBe('A Option');
      expect(result[2].label).toBe('M Option');
    });

    it('should handle large options arrays efficiently', () => {
      const largeOptions: FilterOption[] = Array.from({ length: 500 }, (_, i) => ({
        label: `Option Label ${i}`,
        value: `option_${i}`
      }));
      
      const start = performance.now();
      const result = mapFilterOptionsForUI(largeOptions);
      const end = performance.now();
      
      expect(result).toHaveLength(500);
      expect(end - start).toBeLessThan(50); // Should complete within 50ms
    });

    it('should handle special characters in labels and values', () => {
      const specialOptions: FilterOption[] = [
        { label: 'Price: $100 - $500', value: 'price_range_1' },
        { label: 'Duration: 2h 30m', value: 'duration_150' },
        { label: 'Stops: 1+', value: 'stops_1_plus' }
      ];
      
      const result = mapFilterOptionsForUI(specialOptions);
      
      expect(result).toEqual(specialOptions);
    });
  });

  describe('Integration Tests', () => {
    it('should work end-to-end from API to UI', () => {
      // Simulate API response -> FiltersData -> UI Options
      const apiResponse = {
        cabin: ['Economy', 'Business'],
        stop: ['Non-stop', '1 stop']
      };
      
      const filtersData = mapFiltersFromAPI(apiResponse);
      const cabinUIOptions = mapFilterOptionsForUI(filtersData.cabin);
      const stopUIOptions = mapFilterOptionsForUI(filtersData.stop);
      
      expect(cabinUIOptions).toEqual([
        { label: 'Economy', value: 'Economy' },
        { label: 'Business', value: 'Business' }
      ]);
      
      expect(stopUIOptions).toEqual([
        { label: 'Non-stop', value: 'Non-stop' },
        { label: '1 stop', value: '1 stop' }
      ]);
    });

    it('should handle complete filter transformation pipeline', () => {
      const fullAPIFilters = mockAPIFilters;
      const filtersData = mapFiltersFromAPI(fullAPIFilters);
      
      // Test each filter type transformation
      const allFilterTypes = ['cabin', 'stop', 'timeWindow', 'duration', 'fareType'] as const;
      
      allFilterTypes.forEach(filterType => {
        if (filterType !== 'price' && filterType !== 'timeWindow') { // Object-shaped filters are handled separately
          const uiOptions = mapFilterOptionsForUI(filtersData[filterType]);
          
          expect(uiOptions).toHaveLength(fullAPIFilters[filterType].length);
          expect(uiOptions[0]).toHaveProperty('label');
          expect(uiOptions[0]).toHaveProperty('value');
        }
      });
    });

    it('should maintain referential integrity through transformations', () => {
      const testData = ['Option A', 'Option B', 'Option C'];
      
      const filterOptions = mapFilterArrayToOptions(testData);
      const uiOptions = mapFilterOptionsForUI(filterOptions);
      
      // Values should be preserved through the transformation chain
      testData.forEach((originalValue, index) => {
        expect(filterOptions[index].value).toBe(originalValue);
        expect(uiOptions[index].value).toBe(originalValue);
        expect(filterOptions[index].label).toBe(originalValue);
        expect(uiOptions[index].label).toBe(originalValue);
      });
    });
  });

  describe('Error Handling and Edge Cases', () => {
    it('should handle circular references', () => {
      const circular: any = { name: 'circular' };
      circular.self = circular;
      
      expect(() => mapFilterArrayToOptions([circular])).not.toThrow();
    });

    it('should handle memory pressure scenarios', () => {
      const memoryBefore = (performance as any).memory?.usedJSHeapSize || 0;
      
      // Create and process large filter sets
      for (let i = 0; i < 100; i++) {
        const largeApiFilters = {
          cabin: Array.from({ length: 100 }, (_, j) => `Cabin${i}_${j}`),
          stop: Array.from({ length: 50 }, (_, j) => `Stop${i}_${j}`)
        };
        
        const filtersData = mapFiltersFromAPI(largeApiFilters);
        mapFilterOptionsForUI(filtersData.cabin);
        mapFilterOptionsForUI(filtersData.stop);
      }
      
      const memoryAfter = (performance as any).memory?.usedJSHeapSize || 0;
      const memoryUsed = memoryAfter - memoryBefore;
      
      expect(memoryUsed).toBeLessThan(10000000); // Less than 10MB
    });

    it('should handle concurrent operations', async () => {
      const promises = Array.from({ length: 50 }, (_, i) => 
        Promise.resolve(mapFiltersFromAPI({
          cabin: [`Cabin${i}A`, `Cabin${i}B`],
          stop: [`Stop${i}A`]
        }))
      );
      
      const results = await Promise.all(promises);
      
      expect(results).toHaveLength(50);
      results.forEach((result, index) => {
        expect(result.cabin).toHaveLength(2);
        expect(result.stop).toHaveLength(1);
        expect(result.cabin[0].value).toBe(`Cabin${index}A`);
      });
    });

    it('should validate function immutability', () => {
      const originalApiFilters = {
        cabin: ['Economy', 'Business'],
        stop: ['Non-stop']
      };
      
      const originalCabinArray = [...originalApiFilters.cabin];
      const originalStopArray = [...originalApiFilters.stop];
      
      mapFiltersFromAPI(originalApiFilters);
      
      // Original data should not be mutated
      expect(originalApiFilters.cabin).toEqual(originalCabinArray);
      expect(originalApiFilters.stop).toEqual(originalStopArray);
    });

    it('should handle function composition', () => {
      const testValues = ['A', 'B', 'C'];
      
      // Test composing the functions
      const composed = (values: string[]) => 
        mapFilterOptionsForUI(mapFilterArrayToOptions(values));
      
      const result = composed(testValues);
      
      expect(result).toEqual([
        { label: 'A', value: 'A' },
        { label: 'B', value: 'B' },
        { label: 'C', value: 'C' }
      ]);
    });
  });

  describe('getConnectionDisplayText', () => {
    it('should format origin and destination correctly', () => {
      const result = getConnectionDisplayText('HEL', 'JFK');
      expect(result).toBe('HEL - JFK');
    });

    it('should handle different airport codes', () => {
      expect(getConnectionDisplayText('LAX', 'SFO')).toBe('LAX - SFO');
      expect(getConnectionDisplayText('LHR', 'CDG')).toBe('LHR - CDG');
      expect(getConnectionDisplayText('NYC', 'BOS')).toBe('NYC - BOS');
    });

    it('should handle empty or undefined codes', () => {
      expect(getConnectionDisplayText('', '')).toBe(' - ');
      expect(getConnectionDisplayText('JFK', '')).toBe('JFK - ');
      expect(getConnectionDisplayText('', 'LAX')).toBe(' - LAX');
    });

    it('should handle special characters', () => {
      expect(getConnectionDisplayText('A-1', 'B/2')).toBe('A-1 - B/2');
      expect(getConnectionDisplayText('ÄÖÅ', 'ÇÑ')).toBe('ÄÖÅ - ÇÑ');
    });
  });

  describe('getFlightOperators', () => {
    const mockFlightsData = {
      'FL123': {
        operatingAirlineCode: 'AA',
        marketingAirlineCode: 'AA', 
        marketingFlightNumber: '123'
      },
      'FL456': {
        operatingAirlineCode: 'DL',
        marketingAirlineCode: 'KL',
        marketingFlightNumber: '456'
      },
      'FL789': {
        operatingAirlineCode: 'UA'
      }
    };

    it('should return operator info for valid flight', () => {
      const result = getFlightOperators('FL123', mockFlightsData);
      expect(result).toEqual([{
        operatorName: 'AA',
        operatorCode: 'AA',
        marketingNumber: '123'
      }]);
    });

    it('should return empty array for invalid flight ID', () => {
      const result = getFlightOperators('INVALID', mockFlightsData);
      expect(result).toEqual([]);
    });

    it('should handle null/undefined flights data', () => {
      expect(getFlightOperators('FL123', null)).toEqual([]);
      expect(getFlightOperators('FL123', undefined)).toEqual([]);
      expect(getFlightOperators('FL123', {})).toEqual([]);
    });

    it('should handle partial flight data', () => {
      const result = getFlightOperators('FL789', mockFlightsData);
      expect(result).toEqual([{
        operatorName: 'UA',
        operatorCode: undefined,
        marketingNumber: undefined
      }]);
    });
  });

  describe('getFormattedDeparture', () => {
    const mockFlightsData = {
      'FL123': {
        departure: {
          locationCode: 'JFK',
          dateTime: '2024-01-15T08:30:00.000Z'
        }
      }
    };

    it('should format departure correctly', () => {
      const result = getFormattedDeparture('FL123', mockFlightsData);
      expect(result).toMatchObject({
        locationCode: 'JFK',
        formattedDate: expect.any(String),
        formattedTime: expect.any(String)
      });
    });

    it('should return empty for invalid flight', () => {
      expect(getFormattedDeparture('INVALID', mockFlightsData)).toEqual({});
    });

    it('should handle null data', () => {
      expect(getFormattedDeparture('FL123', null)).toEqual({});
      expect(getFormattedDeparture('FL123', undefined)).toEqual({});
    });

    it('should handle flight without departure', () => {
      const noDepData = { 'FL999': { arrival: { locationCode: 'LAX' } } };
      expect(getFormattedDeparture('FL999', noDepData)).toEqual({});
    });
  });

  describe('getFormattedArrival', () => {
    const mockFlightsData = {
      'FL123': {
        arrival: {
          locationCode: 'LAX',
          dateTime: '2024-01-15T12:30:00.000Z'
        }
      }
    };

    it('should format arrival correctly', () => {
      const result = getFormattedArrival('FL123', mockFlightsData);
      expect(result).toMatchObject({
        locationCode: 'LAX',
        formattedDate: expect.any(String),
        formattedTime: expect.any(String)
      });
    });

    it('should return empty for invalid flight', () => {
      expect(getFormattedArrival('INVALID', mockFlightsData)).toEqual({});
    });

    it('should handle null data', () => {
      expect(getFormattedArrival('FL123', null)).toEqual({});
      expect(getFormattedArrival('FL123', undefined)).toEqual({});
    });
  });

  describe('storeFiltersFromAPICall', () => {
    const mockResponse = {
      data: {
        getOffers: {
          response: {
            dataLists: {
              filters: {
                cabin: ['Economy', 'Business'],
                stop: ['Non-stop'],
                timeWindow: { departure: ['Morning'], arrival: [] },
                duration: ['Short'],
                fareType: ['Basic']
              }
            }
          }
        }
      }
    };

    it('should extract filters from API response', () => {
      const result = storeFiltersFromAPICall(mockResponse, 0);
      expect(result).toMatchObject({
        cabin: [{ label: 'Economy', value: 'Economy' }, { label: 'Business', value: 'Business' }],
        stop: [{ label: 'Non-stop', value: 'Non-stop' }],
        price: [],
        timeWindow: { departure: [{ label: 'Morning', value: 'Morning' }], arrival: [] },
        duration: [{ label: 'Short', value: 'Short' }],
        fareType: [{ label: 'Basic', value: 'Basic' }]
      });
    });

    it('should handle missing filters', () => {
      const emptyResponse = { data: { getOffers: { response: { dataLists: {} } } } };
      const result = storeFiltersFromAPICall(emptyResponse, 0);
      expect(result).toEqual({
        cabin: [],
        stop: [],
        price: [],
        timeWindow: [],
        duration: [],
        fareType: []
      });
    });

    it('should handle malformed response', () => {
      expect(storeFiltersFromAPICall(null, 0)).toEqual({
        cabin: [],
        stop: [],
        price: [],
        timeWindow: [],
        duration: [],
        fareType: []
      });
    });

    it('defaults every absent filter category to an empty list', () => {
      expect(storeFiltersFromAPICall({ data: { getOffers: { response: { dataLists: { filters: {} } } } } }, 1)).toEqual({
        cabin: [], stop: [], price: [],
        timeWindow: { departure: [], arrival: [] },
        duration: [], fareType: [],
      })
    })
  });

  describe('extractAllPricesFromConnection', () => {
    const mockConnection = {
      response: [
        {
          cabins: [
            {
              flightSKUs: [
                { prices: { totalPrices: [{ totalFare: 350 }] } },
                { prices: { totalPrices: [{ totalFare: 525.50 }] } }
              ]
            }
          ]
        }
      ]
    };

    it('should extract all prices', () => {
      const result = extractAllPricesFromConnection(mockConnection);
      expect(result).toEqual([350, 525.50]);
    });

    it('should filter out invalid prices', () => {
      const badConnection = {
        response: [{
          cabins: [{
            flightSKUs: [
              { prices: { totalPrices: [{ totalFare: 100 }] } }, // Valid
              { prices: { totalPrices: [{ totalFare: 0 }] } }, // Invalid: zero
              { prices: { totalPrices: [{ totalFare: null }] } }, // Invalid: null
              { prices: { totalPrices: [{ totalFare: 'invalid' }] } } // Invalid: not number
            ]
          }]
        }]
      };
      
      const result = extractAllPricesFromConnection(badConnection);
      expect(result).toEqual([100]);
    });

    it('should handle empty connection', () => {
      expect(extractAllPricesFromConnection({})).toEqual([]);
      expect(extractAllPricesFromConnection(null)).toEqual([]);
      expect(extractAllPricesFromConnection(undefined)).toEqual([]);
    });

    it('skips missing flights, cabins, SKUs, and total price records', () => {
      expect(extractAllPricesFromConnection({ response: [null, {}, { cabins: [null, {}, { flightSKUs: [null, {}, { prices: { totalPrices: [] } }] }] }] })).toEqual([])
    })
  });

  describe('generateDynamicPriceRanges', () => {
    const mockConnection = {
      response: [{
        cabins: [{
          flightSKUs: [
            { prices: { totalPrices: [{ totalFare: 300, curCode: 'USD' }] } },
            { prices: { totalPrices: [{ totalFare: 600, curCode: 'USD' }] } },
            { prices: { totalPrices: [{ totalFare: 900, curCode: 'USD' }] } }
          ]
        }]
      }]
    };

    it('should generate price ranges with USD', () => {
      const result = generateDynamicPriceRanges(mockConnection);
      expect(result).toHaveLength(3);
      expect(result[0].label).toMatch(/^USD/);
      expect(result[0].value).toMatch(/^\d+-\d+$/);
    });

    it('should handle EUR currency', () => {
      const eurConnection = {
        response: [{
          cabins: [{
            flightSKUs: [
              { prices: { totalPrices: [{ totalFare: 250, curCode: 'EUR' }] } },
              { prices: { totalPrices: [{ totalFare: 500, curCode: 'EUR' }] } }
            ]
          }]
        }]
      };
      
      const result = generateDynamicPriceRanges(eurConnection);
      expect(result[0].label).toMatch(/^EUR/);
    });

    it('should handle single price', () => {
      const singleConnection = {
        response: [{
          cabins: [{
            flightSKUs: [
              { prices: { totalPrices: [{ totalFare: 400, curCode: 'USD' }] } }
            ]
          }]
        }]
      };
      
      const result = generateDynamicPriceRanges(singleConnection);
      expect(result).toHaveLength(1);
      expect(result[0].label).toBe('USD400');
      expect(result[0].value).toBe('400-400');
    });

    it('should handle empty connection', () => {
      expect(generateDynamicPriceRanges(null)).toEqual([]);
      expect(generateDynamicPriceRanges(undefined)).toEqual([]);
      expect(generateDynamicPriceRanges({ response: [] })).toEqual([]);
    });

    it('handles valid prices when currency data is absent', () => {
      const connection = { response: [{ cabins: [{ flightSKUs: [
        { prices: { totalPrices: [{ totalFare: 10 }] } },
        { prices: { totalPrices: [{ totalFare: 20 }] } },
      ] }] }] }
      expect(generateDynamicPriceRanges(connection)).toHaveLength(3)
    })
  });
});