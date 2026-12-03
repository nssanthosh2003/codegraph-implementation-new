import {
  getCitiesByCountry,
  getAirportsByCity,
  getAirportsByCountry,
  getAirportsForCities,
  buildLocationHierarchy,
  getFlatLocationData,
  canDeleteCountry,
  canDeleteCity,
  searchLocations,
  getCountryOptions,
  getCityOptions,
  getAirportOptions,
  findParentCountry,
  findParentCity,
  getAirportHierarchyPath,
} from '@/shared/services/appconfig/Location/locationUtils'

import {
  ServicesErrorHandler,
  retryServiceOperation,
} from '@/shared/services/appconfig/SKUMapping/servicesErrorHandler'

import { ApolloError } from '@apollo/client'

// ─── Test data ────────────────────────────────────────────────────────────────
const countries = [
  { countrycode: 'FI', countryname: 'Finland', airline: { airlinecode: 'AY' } },
  { countrycode: 'GB', countryname: 'United Kingdom', airline: { airlinecode: 'BA' } },
]

const cities = [
  { citycode: 'HEL', cityname: 'Helsinki', country: { countrycode: 'FI', countryname: 'Finland' }, airline: { airlinecode: 'AY' } },
  { citycode: 'TMP', cityname: 'Tampere', country: { countrycode: 'FI', countryname: 'Finland' }, airline: { airlinecode: 'AY' } },
  { citycode: 'LON', cityname: 'London', country: { countrycode: 'GB', countryname: 'United Kingdom' }, airline: { airlinecode: 'BA' } },
]

const airports = [
  { airportcode: 'HEL', airportname: 'Helsinki Airport', city: { citycode: 'HEL', cityname: 'Helsinki', country: { countrycode: 'FI', countryname: 'Finland' } }, airline: { airlinecode: 'AY' } },
  { airportcode: 'LHR', airportname: 'Heathrow', city: { citycode: 'LON', cityname: 'London', country: { countrycode: 'GB', countryname: 'United Kingdom' } }, airline: { airlinecode: 'BA' } },
  { airportcode: 'LGW', airportname: 'Gatwick', city: { citycode: 'LON', cityname: 'London', country: { countrycode: 'GB', countryname: 'United Kingdom' } }, airline: { airlinecode: 'BA' } },
]

// ─── locationUtils ────────────────────────────────────────────────────────────
describe('locationUtils', () => {

  describe('getCitiesByCountry', () => {
    it('returns cities for a given country', () => {
      expect(getCitiesByCountry(cities as any, 'FI')).toHaveLength(2)
    })

    it('returns empty array when no cities match', () => {
      expect(getCitiesByCountry(cities as any, 'XX')).toHaveLength(0)
    })
  })

  describe('getAirportsByCity', () => {
    it('returns airports for a given city', () => {
      expect(getAirportsByCity(airports as any, 'LON')).toHaveLength(2)
    })

    it('returns empty array when no airports match', () => {
      expect(getAirportsByCity(airports as any, 'TMP')).toHaveLength(0)
    })
  })

  describe('getAirportsByCountry', () => {
    it('returns airports for a given country', () => {
      expect(getAirportsByCountry(airports as any, 'GB')).toHaveLength(2)
    })

    it('returns empty array when no airports match', () => {
      expect(getAirportsByCountry(airports as any, 'XX')).toHaveLength(0)
    })
  })

  describe('getAirportsForCities', () => {
    it('returns airports for multiple city codes', () => {
      expect(getAirportsForCities(airports as any, ['HEL', 'LON'])).toHaveLength(3)
    })

    it('returns empty array when no cities match', () => {
      expect(getAirportsForCities(airports as any, ['TMP'])).toHaveLength(0)
    })
  })

  describe('buildLocationHierarchy', () => {
    it('builds hierarchy with correct structure', () => {
      const hierarchy = buildLocationHierarchy(countries as any, cities as any, airports as any)
      expect(hierarchy).toHaveLength(2)
      const finland = hierarchy.find(h => h.country.countrycode === 'FI')
      expect(finland?.cities).toHaveLength(2)
    })

    it('includes airports under correct cities', () => {
      const hierarchy = buildLocationHierarchy(countries as any, cities as any, airports as any)
      const uk = hierarchy.find(h => h.country.countrycode === 'GB')
      const london = uk?.cities.find(c => c.city.citycode === 'LON')
      expect(london?.airports).toHaveLength(2)
    })
  })

  describe('getFlatLocationData', () => {
    it('includes country, city, and airport entries', () => {
      const flat = getFlatLocationData(countries as any, cities as any, airports as any)
      const types = flat.map(f => f.type)
      expect(types).toContain('country')
      expect(types).toContain('city')
      expect(types).toContain('airport')
    })

    it('sets hasChildren correctly for countries with cities', () => {
      const flat = getFlatLocationData(countries as any, cities as any, airports as any)
      const fi = flat.find(f => f.type === 'country' && f.countrycode === 'FI')
      expect(fi?.hasChildren).toBe(true)
    })

    it('sets hasChildren false for airports', () => {
      const flat = getFlatLocationData(countries as any, cities as any, airports as any)
      const airportEntries = flat.filter(f => f.type === 'airport')
      airportEntries.forEach(a => expect(a.hasChildren).toBe(false))
    })
  })

  describe('canDeleteCountry', () => {
    it('returns canDelete true with dependent counts', () => {
      const result = canDeleteCountry('FI', cities as any, airports as any)
      expect(result.canDelete).toBe(true)
      expect(result.dependentCities).toBe(2)
    })

    it('returns zero dependents for unknown country', () => {
      const result = canDeleteCountry('XX', cities as any, airports as any)
      expect(result.dependentCities).toBe(0)
      expect(result.dependentAirports).toBe(0)
    })
  })

  describe('canDeleteCity', () => {
    it('returns canDelete true with dependent airport count', () => {
      const result = canDeleteCity('LON', airports as any)
      expect(result.canDelete).toBe(true)
      expect(result.dependentAirports).toBe(2)
    })

    it('returns zero dependents for city with no airports', () => {
      const result = canDeleteCity('TMP', airports as any)
      expect(result.dependentAirports).toBe(0)
    })
  })

  describe('searchLocations', () => {
    it('finds countries by name', () => {
      const result = searchLocations(countries as any, cities as any, airports as any, 'finland')
      expect(result.countries).toHaveLength(1)
      expect(result.countries[0].countrycode).toBe('FI')
    })

    it('finds cities by code', () => {
      const result = searchLocations(countries as any, cities as any, airports as any, 'hel')
      expect(result.cities.some(c => c.citycode === 'HEL')).toBe(true)
    })

    it('finds airports by name', () => {
      const result = searchLocations(countries as any, cities as any, airports as any, 'heathrow')
      expect(result.airports).toHaveLength(1)
      expect(result.airports[0].airportcode).toBe('LHR')
    })

    it('returns empty arrays when no match', () => {
      const result = searchLocations(countries as any, cities as any, airports as any, 'zzz')
      expect(result.countries).toHaveLength(0)
      expect(result.cities).toHaveLength(0)
      expect(result.airports).toHaveLength(0)
    })
  })

  describe('getCountryOptions', () => {
    it('returns formatted options with value and label', () => {
      const options = getCountryOptions(countries as any)
      expect(options[0].value).toBe('FI')
      expect(options[0].label).toContain('Finland')
    })
  })

  describe('getCityOptions', () => {
    it('returns all cities when no country filter', () => {
      expect(getCityOptions(cities as any)).toHaveLength(3)
    })

    it('filters cities by country code', () => {
      const options = getCityOptions(cities as any, 'FI')
      expect(options).toHaveLength(2)
      expect(options.every(o => o.countrycode === 'FI')).toBe(true)
    })
  })

  describe('getAirportOptions', () => {
    it('returns all airports when no city filter', () => {
      expect(getAirportOptions(airports as any)).toHaveLength(3)
    })

    it('filters airports by city code', () => {
      const options = getAirportOptions(airports as any, 'LON')
      expect(options).toHaveLength(2)
    })
  })

  describe('findParentCountry', () => {
    it('returns parent country for a city', () => {
      const country = findParentCountry('HEL', cities as any, countries as any)
      expect(country?.countrycode).toBe('FI')
    })

    it('returns undefined for unknown city', () => {
      expect(findParentCountry('XXX', cities as any, countries as any)).toBeUndefined()
    })
  })

  describe('findParentCity', () => {
    it('returns parent city for an airport', () => {
      const city = findParentCity('LHR', airports as any, cities as any)
      expect(city?.citycode).toBe('LON')
    })

    it('returns undefined for unknown airport', () => {
      expect(findParentCity('XXX', airports as any, cities as any)).toBeUndefined()
    })
  })

  describe('getAirportHierarchyPath', () => {
    it('returns full hierarchy for a known airport', () => {
      const path = getAirportHierarchyPath('LHR', airports as any, cities as any, countries as any)
      expect(path.airport?.airportcode).toBe('LHR')
      expect(path.city?.citycode).toBe('LON')
      expect(path.country?.countrycode).toBe('GB')
    })

    it('returns empty object for unknown airport', () => {
      const path = getAirportHierarchyPath('XXX', airports as any, cities as any, countries as any)
      expect(path).toEqual({})
    })
  })
})

// ─── ServicesErrorHandler ─────────────────────────────────────────────────────
describe('ServicesErrorHandler', () => {

  describe('handleGraphQLError', () => {
    it('extracts message from graphQLErrors', () => {
      const error = new ApolloError({ graphQLErrors: [{ message: 'Validation failed', extensions: { code: 'BAD_INPUT', statusCode: 400 } } as any] })
      const result = ServicesErrorHandler.handleGraphQLError(error)
      expect(result.message).toBe('Validation failed')
      expect(result.code).toBe('BAD_INPUT')
      expect(result.statusCode).toBe(400)
    })

    it('returns NETWORK_ERROR when networkError is present', () => {
      const error = new ApolloError({ networkError: new Error('Connection refused') })
      const result = ServicesErrorHandler.handleGraphQLError(error)
      expect(result.code).toBe('NETWORK_ERROR')
      expect(result.statusCode).toBe(500)
    })

    it('returns UNKNOWN_ERROR as fallback', () => {
      const error = new ApolloError({ errorMessage: 'Something went wrong' })
      const result = ServicesErrorHandler.handleGraphQLError(error)
      expect(result.code).toBe('UNKNOWN_ERROR')
    })
  })

  describe('handleServiceError', () => {
    it('extracts message from Error instance', () => {
      const result = ServicesErrorHandler.handleServiceError(new Error('Service down'))
      expect(result.message).toBe('Service down')
      expect(result.code).toBe('SERVICE_ERROR')
    })

    it('handles string error', () => {
      const result = ServicesErrorHandler.handleServiceError('Something failed')
      expect(result.message).toBe('Something failed')
    })

    it('handles unknown error type', () => {
      const result = ServicesErrorHandler.handleServiceError({ weird: true })
      expect(result.message).toBe('Unknown service error')
    })
  })

  describe('formatUserError', () => {
    it('returns user-friendly message for NETWORK_ERROR', () => {
      const msg = ServicesErrorHandler.formatUserError({ message: 'err', code: 'NETWORK_ERROR' })
      expect(msg).toContain('Unable to connect')
    })

    it('returns user-friendly message for UNAUTHORIZED', () => {
      const msg = ServicesErrorHandler.formatUserError({ message: 'err', code: 'UNAUTHORIZED' })
      expect(msg).toContain('not authorized')
    })

    it('returns user-friendly message for NOT_FOUND', () => {
      const msg = ServicesErrorHandler.formatUserError({ message: 'err', code: 'NOT_FOUND' }, 'delete')
      expect(msg).toContain('not found')
    })

    it('returns error message for unknown code', () => {
      const msg = ServicesErrorHandler.formatUserError({ message: 'Custom error', code: 'CUSTOM' })
      expect(msg).toBe('Custom error')
    })
  })
})

// ─── retryServiceOperation ────────────────────────────────────────────────────
describe('retryServiceOperation', () => {
  it('returns result on first successful attempt', async () => {
    const op = jest.fn().mockResolvedValue('success')
    const result = await retryServiceOperation(op, { maxAttempts: 3, delay: 0 })
    expect(result).toBe('success')
    expect(op).toHaveBeenCalledTimes(1)
  })

  it('retries and succeeds on second attempt', async () => {
    const op = jest.fn()
      .mockRejectedValueOnce(new Error('fail'))
      .mockResolvedValueOnce('success')
    const result = await retryServiceOperation(op, { maxAttempts: 3, delay: 0, backoff: false })
    expect(result).toBe('success')
    expect(op).toHaveBeenCalledTimes(2)
  })

  it('throws after all attempts are exhausted', async () => {
    const op = jest.fn().mockRejectedValue(new Error('always fails'))
    await expect(
      retryServiceOperation(op, { maxAttempts: 3, delay: 0, backoff: false })
    ).rejects.toThrow('always fails')
    expect(op).toHaveBeenCalledTimes(3)
  })
})
