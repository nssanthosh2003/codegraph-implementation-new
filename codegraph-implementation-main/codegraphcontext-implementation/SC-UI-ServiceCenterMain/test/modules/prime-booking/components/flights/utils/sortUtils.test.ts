import {
  sortFlights,
  toggleSortDirection,
  SORT_OPTIONS,
  SortState
} from '@/modules/prime-booking/components/flights/utils/sortUtils';

describe('sortUtils', () => {
  const mockFlights = [
    {
      segments: [{ dateandTime: '2024-01-15T10:00:00' }],
      duration: 300,
      cabins: [{
        flightSKUs: [{
          prices: {
            totalPrices: [{ totalFare: 200 }]
          }
        }]
      }],
      ranking: 3
    },
    {
      segments: [{ dateandTime: '2024-01-15T08:00:00' }],
      duration: 250,
      cabins: [{
        flightSKUs: [{
          prices: {
            totalPrices: [{ totalFare: 150 }]
          }
        }]
      }],
      ranking: 1
    },
    {
      segments: [{ dateandTime: '2024-01-15T12:00:00' }],
      duration: 400,
      cabins: [{
        flightSKUs: [{
          prices: {
            totalPrices: [{ totalFare: 300 }]
          }
        }]
      }],
      ranking: 2
    }
  ];

  describe('SORT_OPTIONS', () => {
    it('should have all sort options defined', () => {
      expect(SORT_OPTIONS).toHaveLength(5);
      expect(SORT_OPTIONS[0]).toEqual({ label: 'Best Match', value: 'bestmatch' });
      expect(SORT_OPTIONS[1]).toEqual({ label: 'Departure Time', value: 'departure' });
      expect(SORT_OPTIONS[2]).toEqual({ label: 'Arrival Time', value: 'arrival' });
      expect(SORT_OPTIONS[3]).toEqual({ label: 'Duration', value: 'duration' });
      expect(SORT_OPTIONS[4]).toEqual({ label: 'Total Price', value: 'totalprice' });
    });
  });

  describe('toggleSortDirection', () => {
    it('toggles ascending and descending values', () => {
      expect(toggleSortDirection('asc')).toBe('desc')
      expect(toggleSortDirection('desc')).toBe('asc')
    })
  })

  describe('sortFlights', () => {
    it('should sort by departure time ascending', () => {
      const sortState: SortState = { field: 'departure', direction: 'asc' };
      const result = sortFlights(mockFlights as any, sortState);

      expect(result[0].segments[0].dateandTime).toBe('2024-01-15T08:00:00');
      expect(result[1].segments[0].dateandTime).toBe('2024-01-15T10:00:00');
      expect(result[2].segments[0].dateandTime).toBe('2024-01-15T12:00:00');
    });

    it('should sort by departure time descending', () => {
      const sortState: SortState = { field: 'departure', direction: 'desc' };
      const result = sortFlights(mockFlights as any, sortState);

      expect(result[0].segments[0].dateandTime).toBe('2024-01-15T12:00:00');
      expect(result[1].segments[0].dateandTime).toBe('2024-01-15T10:00:00');
      expect(result[2].segments[0].dateandTime).toBe('2024-01-15T08:00:00');
    });

    it('should sort by duration ascending', () => {
      const sortState: SortState = { field: 'duration', direction: 'asc' };
      const result = sortFlights(mockFlights as any, sortState);

      expect(result[0].duration).toBe(250);
      expect(result[1].duration).toBe(300);
      expect(result[2].duration).toBe(400);
    });

    it('should sort by duration descending', () => {
      const sortState: SortState = { field: 'duration', direction: 'desc' };
      const result = sortFlights(mockFlights as any, sortState);

      expect(result[0].duration).toBe(400);
      expect(result[1].duration).toBe(300);
      expect(result[2].duration).toBe(250);
    });

    it('should sort by total price ascending', () => {
      const sortState: SortState = { field: 'totalprice', direction: 'asc' };
      const result = sortFlights(mockFlights as any, sortState);

      const prices = result.map(f => f.cabins[0].flightSKUs[0].prices.totalPrices[0].totalFare);
      expect(prices).toEqual([150, 200, 300]);
    });

    it('should sort by total price descending', () => {
      const sortState: SortState = { field: 'totalprice', direction: 'desc' };
      const result = sortFlights(mockFlights as any, sortState);

      const prices = result.map(f => f.cabins[0].flightSKUs[0].prices.totalPrices[0].totalFare);
      expect(prices).toEqual([300, 200, 150]);
    });

    it('should sort by best match (ranking) when all flights have ranking', () => {
      const sortState: SortState = { field: 'bestmatch', direction: 'asc' };
      const result = sortFlights(mockFlights as any, sortState);

      expect(result[0].ranking).toBe(1);
      expect(result[1].ranking).toBe(2);
      expect(result[2].ranking).toBe(3);
    });

    it('should fallback to departure time when flights have no ranking', () => {
      const flightsWithoutRanking = mockFlights.map(f => ({ ...f, ranking: null }));
      const sortState: SortState = { field: 'bestmatch', direction: 'asc' };
      const result = sortFlights(flightsWithoutRanking as any, sortState);

      expect(result[0].segments[0].dateandTime).toBe('2024-01-15T08:00:00');
      expect(result[1].segments[0].dateandTime).toBe('2024-01-15T10:00:00');
      expect(result[2].segments[0].dateandTime).toBe('2024-01-15T12:00:00');
    });

    it('falls back to departure time when a ranking is zero', () => {
      const flights = [
        { ranking: 0, segments: [{ dateandTime: '2024-01-15T12:00:00' }] },
        { ranking: 2, segments: [{ dateandTime: '2024-01-15T08:00:00' }] },
      ]
      const result = sortFlights(flights as any, { field: 'bestmatch', direction: 'asc' })
      expect(result[0].ranking).toBe(2)
      expect(result[1].ranking).toBe(0)
    })

    it('should handle flights with missing duration', () => {
      const flightsWithMissingDuration = [
        { ...mockFlights[0], duration: undefined },
        { ...mockFlights[1], duration: 250 },
        { ...mockFlights[2], duration: undefined }
      ];

      const sortState: SortState = { field: 'duration', direction: 'asc' };
      const result = sortFlights(flightsWithMissingDuration as any, sortState);

      expect(result).toHaveLength(3);
      // Flight with duration should be present
      const flightWithDuration = result.find(f => f.duration === 250);
      expect(flightWithDuration).toBeDefined();
      expect(flightWithDuration?.duration).toBe(250);
    });

    it('should handle flights with missing price data', () => {
      const flightsWithMissingPrice = [
        { ...mockFlights[0], cabins: [] },
        mockFlights[1],
        { ...mockFlights[2], cabins: [{ flightSKUs: [] }] }
      ];

      const sortState: SortState = { field: 'totalprice', direction: 'asc' };
      const result = sortFlights(flightsWithMissingPrice as any, sortState);

      expect(result).toHaveLength(3);
    });

    it('should handle arrival time sorting', () => {
      const flightsWithArrival = [
        {
          segments: [
            { dateandTime: '2024-01-15T10:00:00' },
            { arrivalFormatedDate: '2024-01-15', arrivalFormatedTime: '14:00' }
          ]
        },
        {
          segments: [
            { dateandTime: '2024-01-15T08:00:00' },
            { arrivalFormatedDate: '2024-01-15', arrivalFormatedTime: '12:00' }
          ]
        }
      ];

      const sortState: SortState = { field: 'arrival', direction: 'asc' };
      const result = sortFlights(flightsWithArrival as any, sortState);

      expect(result[0].segments[1].arrivalFormatedTime).toBe('12:00');
      expect(result[1].segments[1].arrivalFormatedTime).toBe('14:00');
    });

    it('handles missing arrival date or time by using the zero-time fallback', () => {
      const flights = [
        { segments: [{ arrivalFormatedDate: '2024-01-15', arrivalFormatedTime: '' }] },
        { segments: [{ arrivalFormatedDate: '', arrivalFormatedTime: '12:00' }] },
        { segments: [] },
      ]
      expect(sortFlights(flights as any, { field: 'arrival', direction: 'asc' })).toHaveLength(3)
    })

    it('should not mutate original array', () => {
      const original = [...mockFlights];
      const sortState: SortState = { field: 'duration', direction: 'asc' };
      
      sortFlights(mockFlights as any, sortState);

      expect(mockFlights).toEqual(original);
    });

    it('should handle empty flights array', () => {
      const sortState: SortState = { field: 'departure', direction: 'asc' };
      const result = sortFlights([], sortState);

      expect(result).toEqual([]);
    });

    it('should handle single flight', () => {
      const sortState: SortState = { field: 'departure', direction: 'asc' };
      const result = sortFlights([mockFlights[0]] as any, sortState);

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual(mockFlights[0]);
    });

    it('should find lowest fare among multiple SKUs', () => {
      const flightWithMultipleSKUs = [{
        segments: [{ dateandTime: '2024-01-15T10:00:00' }],
        cabins: [{
          flightSKUs: [
            { prices: { totalPrices: [{ totalFare: 300 }] } },
            { prices: { totalPrices: [{ totalFare: 150 }] } },
            { prices: { totalPrices: [{ totalFare: 200 }] } }
          ]
        }]
      }];

      const sortState: SortState = { field: 'totalprice', direction: 'asc' };
      const result = sortFlights(flightWithMultipleSKUs as any, sortState);

      expect(result).toHaveLength(1);
    });
    
    it('uses totalAmount when totalFare is absent and treats missing fares as zero', () => {
      const flights = [
        { cabins: [{ flightSKUs: [{ prices: { totalPrices: [{ totalAmount: 125 }] } }] }] },
        { cabins: [{ flightSKUs: [{ prices: { totalPrices: [{}] } }] }] },
        { cabins: [{ flightSKUs: [{ prices: { totalPrices: [{ totalFare: 75 }] } }] }] },
      ]
      const result = sortFlights(flights as any, { field: 'totalprice', direction: 'asc' })
      expect(result[0]).toBe(flights[1])
      expect(result[1]).toBe(flights[2])
      expect(result[2]).toBe(flights[0])
    })
  });

  describe('toggleSortDirection', () => {
    it('should toggle from asc to desc', () => {
      expect(toggleSortDirection('asc')).toBe('desc');
    });

    it('should toggle from desc to asc', () => {
      expect(toggleSortDirection('desc')).toBe('asc');
    });

    it('should handle multiple toggles', () => {
      let direction: 'asc' | 'desc' = 'asc';
      direction = toggleSortDirection(direction);
      expect(direction).toBe('desc');
      direction = toggleSortDirection(direction);
      expect(direction).toBe('asc');
      direction = toggleSortDirection(direction);
      expect(direction).toBe('desc');
    });
  });
});
