import {
  ensureFiltersFromApiResponse,
  verifyConnectionFilters,
  logFilterState,
  syncFiltersAfterApiUpdate,
} from '@/modules/prime-booking/components/flights/utils/filter-sync'
import { mapAPIResponseToFiltersModel } from '@/modules/prime-booking/components/flights/utils/filter-operations'

jest.mock('@/modules/prime-booking/components/flights/utils/filter-operations', () => ({
  mapAPIResponseToFiltersModel: jest.fn(),
}))

const mockedMapFilters = mapAPIResponseToFiltersModel as jest.MockedFunction<typeof mapAPIResponseToFiltersModel>

const emptyFilters: any = {
  cabin: [], stop: [], price: [], duration: [], fareType: [],
  timeWindow: { departure: [], arrival: [] },
}

const connection = (filters?: any): any => ({
  refresh: false,
  origin: 'JFK',
  destination: 'LAX',
  response: [],
  filters,
})

describe('filter-sync', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('ensureFiltersFromApiResponse', () => {
    it('stores extracted cabin filters on the connection', () => {
      mockedMapFilters.mockReturnValue({ ...emptyFilters, cabin: [{ label: 'Economy', value: 'Economy' }] })

      const result = ensureFiltersFromApiResponse(connection(), { dataLists: {} })

      expect(mockedMapFilters).toHaveBeenCalledWith({ dataLists: {} })
      expect(result.filters?.cabin).toHaveLength(1)
      expect(result.origin).toBe('JFK')
    })

    it('stores extracted stop filters on the connection', () => {
      mockedMapFilters.mockReturnValue({ ...emptyFilters, stop: [{ label: 'Nonstop', value: '0' }] })

      const result = ensureFiltersFromApiResponse(connection(), {})

      expect(result.filters?.stop).toHaveLength(1)
    })

    it('stores extracted filters for every supported filter category', () => {
      mockedMapFilters.mockReturnValue({
        cabin: [{ label: 'C', value: 'C' }],
        stop: [{ label: 'S', value: 'S' }],
        price: [{ label: 'P', value: 'P' }],
        duration: [{ label: 'D', value: 'D' }],
        fareType: [{ label: 'F', value: 'F' }],
        timeWindow: {
          departure: [{ label: 'AM', value: 'AM' }],
          arrival: [{ label: 'PM', value: 'PM' }],
        },
      })

      const result = ensureFiltersFromApiResponse(connection(), { data: true })

      expect(result.filters?.price).toHaveLength(1)
      expect(result.filters?.duration).toHaveLength(1)
      expect(result.filters?.fareType).toHaveLength(1)
      expect(result.filters?.timeWindow.departure).toHaveLength(1)
      expect(result.filters?.timeWindow.arrival).toHaveLength(1)
    })

    it('stores empty filters when the API response has none', () => {
      mockedMapFilters.mockReturnValue(emptyFilters)

      const result = ensureFiltersFromApiResponse(connection('old'), null)

      expect(result.filters).toEqual(emptyFilters)
    })

    it('handles a null mapper result safely', () => {
      mockedMapFilters.mockReturnValue(null as any)

      const result = ensureFiltersFromApiResponse(connection(), {})

      expect(result.filters).toBeNull()
    })
  })

  describe('verifyConnectionFilters', () => {
    it('reports filter status and counts for a populated connection', () => {
      const populated = connection({
        ...emptyFilters,
        cabin: [{ label: 'Economy', value: 'Economy' }],
        stop: [{ label: '1 stop', value: '1' }],
        price: [{ label: 'Under 500', value: '0-500' }],
        duration: [{ label: '5h', value: '5' }],
        fareType: [{ label: 'Flexible', value: 'FLEX' }],
        timeWindow: { departure: [{ label: 'AM', value: 'AM' }], arrival: [{ label: 'PM', value: 'PM' }] },
      })

      const [result] = verifyConnectionFilters([populated])

      expect(result.hasFilters).toBe(true)
      expect(result.filterCounts).toEqual({
        cabin: 1,
        stop: 1,
        price: 1,
        duration: 1,
        fareType: 1,
        timeWindowDep: 1,
        timeWindowArr: 1,
      })
    })

    it('reports false and zero counts for a connection without filters', () => {
      const [result] = verifyConnectionFilters([connection()])

      expect(result.hasFilters).toBeFalsy()
      expect(result.filterCounts.cabin).toBe(0)
      expect(result.filterCounts.stop).toBe(0)
      expect(result.filterCounts.timeWindowDep).toBe(0)
      expect(result.filterCounts.timeWindowArr).toBe(0)
    })

    it('handles an explicitly empty filter model', () => {
      const [result] = verifyConnectionFilters([connection(emptyFilters)])

      expect(result.hasFilters).toBe(false)
      expect(result.filterCounts.fareType).toBe(0)
    })

    it('reports filters from the first available category when no others exist', () => {
      const filtered = connection({ ...emptyFilters, price: [{ label: 'Price', value: '1' }] })

      expect(verifyConnectionFilters([filtered])[0].hasFilters).toBe(true)
    })

    it('handles an empty connections array', () => {
      expect(verifyConnectionFilters([])).toEqual([])
    })
  })

  describe('logFilterState and syncFiltersAfterApiUpdate', () => {
    it('logs without throwing for valid connections', () => {
      expect(() => logFilterState([connection(emptyFilters)], 0, 'FilterTest')).not.toThrow()
      expect(() => logFilterState([connection(emptyFilters)], 99)).not.toThrow()
    })

    it('handles an empty connection list', () => {
      expect(() => logFilterState([], 0)).not.toThrow()
    })

    it('syncs updated connections with and without previous connections', () => {
      const populated = connection({ ...emptyFilters, cabin: [{ label: 'Economy', value: 'Economy' }] })
      const unfiltered = connection(emptyFilters)

      expect(() => syncFiltersAfterApiUpdate([populated, unfiltered])).not.toThrow()
      expect(() => syncFiltersAfterApiUpdate([populated], [unfiltered])).not.toThrow()
      expect(() => syncFiltersAfterApiUpdate([unfiltered], [connection(undefined)])).not.toThrow()
    })

    it('syncs cabin and stop filter transitions', () => {
      const previous = connection({ ...emptyFilters, cabin: [{ label: 'Economy', value: 'Economy' }] })
      const updated = connection({ ...emptyFilters, stop: [{ label: 'Nonstop', value: '0' }] })

      expect(() => syncFiltersAfterApiUpdate([updated], [previous])).not.toThrow()
    })

    it('handles an empty updated list', () => {
      expect(() => syncFiltersAfterApiUpdate([], [connection(emptyFilters)])).not.toThrow()
    })
  })
})
