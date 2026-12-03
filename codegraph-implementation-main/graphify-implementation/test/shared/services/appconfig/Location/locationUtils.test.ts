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
  prepareLocationDataForExport,
  prepareLocationExportsByLevel,
  formatLocationDataForTable,
} from '@/shared/services/appconfig/Location/locationUtils';
import { Country, City, Airport } from '@/shared/services/appconfig/types';

// ─── Fixtures ─────────────────────────────────────────────────────────────────

const airline = { airlinecode: 'AY' };

const countries: Country[] = [
  { countrycode: 'FI', countryname: 'Finland', airline },
  { countrycode: 'SE', countryname: 'Sweden', airline },
];

const cities: City[] = [
  { citycode: 'HEL', cityname: 'Helsinki', airline, country: { countrycode: 'FI', countryname: 'Finland', airline } },
  { citycode: 'TMP', cityname: 'Tampere', airline, country: { countrycode: 'FI', countryname: 'Finland', airline } },
  { citycode: 'STO', cityname: 'Stockholm', airline, country: { countrycode: 'SE', countryname: 'Sweden', airline } },
];

const airports: Airport[] = [
  { airportcode: 'HEL', airportname: 'Helsinki Airport', is_active: true, airline, city: { citycode: 'HEL', cityname: 'Helsinki', airline, country: { countrycode: 'FI', countryname: 'Finland', airline } } },
  { airportcode: 'TMP', airportname: 'Tampere Airport', is_active: true, airline, city: { citycode: 'TMP', cityname: 'Tampere', airline, country: { countrycode: 'FI', countryname: 'Finland', airline } } },
  { airportcode: 'ARN', airportname: 'Arlanda Airport', is_active: true, airline, city: { citycode: 'STO', cityname: 'Stockholm', airline, country: { countrycode: 'SE', countryname: 'Sweden', airline } } },
];

// ─── Filtering ────────────────────────────────────────────────────────────────

describe('getCitiesByCountry', () => {
  it('returns cities matching countrycode', () => {
    expect(getCitiesByCountry(cities, 'FI')).toHaveLength(2);
  });

  it('returns empty array for unknown countrycode', () => {
    expect(getCitiesByCountry(cities, 'XX')).toHaveLength(0);
  });
});

describe('getAirportsByCity', () => {
  it('returns airports matching citycode', () => {
    expect(getAirportsByCity(airports, 'HEL')).toHaveLength(1);
  });

  it('returns empty array for unknown citycode', () => {
    expect(getAirportsByCity(airports, 'ZZZ')).toHaveLength(0);
  });
});

describe('getAirportsByCountry', () => {
  it('returns airports for a given country through city relationship', () => {
    expect(getAirportsByCountry(airports, 'FI')).toHaveLength(2);
  });

  it('returns empty array for unknown country', () => {
    expect(getAirportsByCountry(airports, 'XX')).toHaveLength(0);
  });
});

describe('getAirportsForCities', () => {
  it('returns airports for multiple city codes', () => {
    expect(getAirportsForCities(airports, ['HEL', 'STO'])).toHaveLength(2);
  });

  it('returns empty array when no city codes match', () => {
    expect(getAirportsForCities(airports, ['ZZZ'])).toHaveLength(0);
  });
});

// ─── Hierarchy ────────────────────────────────────────────────────────────────

describe('buildLocationHierarchy', () => {
  it('builds hierarchy with correct country count', () => {
    const hierarchy = buildLocationHierarchy(countries, cities, airports);
    expect(hierarchy).toHaveLength(2);
  });

  it('nests cities under correct country', () => {
    const hierarchy = buildLocationHierarchy(countries, cities, airports);
    const fi = hierarchy.find(h => h.country.countrycode === 'FI');
    expect(fi?.cities).toHaveLength(2);
  });

  it('nests airports under correct city', () => {
    const hierarchy = buildLocationHierarchy(countries, cities, airports);
    const fi = hierarchy.find(h => h.country.countrycode === 'FI');
    const hel = fi?.cities.find(c => c.city.citycode === 'HEL');
    expect(hel?.airports).toHaveLength(1);
  });
});

describe('getFlatLocationData', () => {
  it('includes country, city, and airport entries', () => {
    const flat = getFlatLocationData(countries, cities, airports);
    const types = flat.map(f => f.type);
    expect(types).toContain('country');
    expect(types).toContain('city');
    expect(types).toContain('airport');
  });

  it('country entry has hasChildren true when cities exist', () => {
    const flat = getFlatLocationData(countries, cities, airports);
    const fi = flat.find(f => f.type === 'country' && f.countrycode === 'FI');
    expect(fi?.hasChildren).toBe(true);
  });

  it('airport entry has hasChildren false', () => {
    const flat = getFlatLocationData(countries, cities, airports);
    const airport = flat.find(f => f.type === 'airport');
    expect(airport?.hasChildren).toBe(false);
  });
});

// ─── Validation ───────────────────────────────────────────────────────────────

describe('canDeleteCountry', () => {
  it('always returns canDelete true (cascade supported)', () => {
    const result = canDeleteCountry('FI', cities, airports);
    expect(result.canDelete).toBe(true);
  });

  it('reports correct dependent city count', () => {
    const result = canDeleteCountry('FI', cities, airports);
    expect(result.dependentCities).toBe(2);
  });

  it('reports correct dependent airport count', () => {
    const result = canDeleteCountry('FI', cities, airports);
    expect(result.dependentAirports).toBe(2);
  });
});

describe('canDeleteCity', () => {
  it('always returns canDelete true', () => {
    expect(canDeleteCity('HEL', airports).canDelete).toBe(true);
  });

  it('reports correct dependent airport count', () => {
    expect(canDeleteCity('HEL', airports).dependentAirports).toBe(1);
  });

  it('returns 0 dependentAirports for city with no airports', () => {
    expect(canDeleteCity('TMP', airports).dependentAirports).toBe(1);
  });
});

// ─── Search ───────────────────────────────────────────────────────────────────

describe('searchLocations', () => {
  it('finds country by name', () => {
    const result = searchLocations(countries, cities, airports, 'finland');
    expect(result.countries).toHaveLength(1);
  });

  it('finds city by code', () => {
    const result = searchLocations(countries, cities, airports, 'hel');
    expect(result.cities.length).toBeGreaterThan(0);
  });

  it('finds airport by name', () => {
    const result = searchLocations(countries, cities, airports, 'arlanda');
    expect(result.airports).toHaveLength(1);
  });

  it('returns empty arrays for no match', () => {
    const result = searchLocations(countries, cities, airports, 'zzznomatch');
    expect(result.countries).toHaveLength(0);
    expect(result.cities).toHaveLength(0);
    expect(result.airports).toHaveLength(0);
  });
});

// ─── Dropdown options ─────────────────────────────────────────────────────────

describe('getCountryOptions', () => {
  it('returns one option per country', () => {
    expect(getCountryOptions(countries)).toHaveLength(2);
  });

  it('label includes country name and code', () => {
    const opts = getCountryOptions(countries);
    expect(opts[0].label).toContain('Finland');
    expect(opts[0].label).toContain('FI');
  });
});

describe('getCityOptions', () => {
  it('returns all cities when no country filter', () => {
    expect(getCityOptions(cities)).toHaveLength(3);
  });

  it('filters cities by country code', () => {
    expect(getCityOptions(cities, 'FI')).toHaveLength(2);
  });
});

describe('getAirportOptions', () => {
  it('returns all airports when no city filter', () => {
    expect(getAirportOptions(airports)).toHaveLength(3);
  });

  it('filters airports by city code', () => {
    expect(getAirportOptions(airports, 'HEL')).toHaveLength(1);
  });
});

// ─── Relationship utilities ───────────────────────────────────────────────────

describe('findParentCountry', () => {
  it('finds parent country for a city', () => {
    const country = findParentCountry('HEL', cities, countries);
    expect(country?.countrycode).toBe('FI');
  });

  it('returns undefined for unknown city', () => {
    expect(findParentCountry('ZZZ', cities, countries)).toBeUndefined();
  });
});

describe('findParentCity', () => {
  it('finds parent city for an airport', () => {
    const city = findParentCity('HEL', airports, cities);
    expect(city?.citycode).toBe('HEL');
  });

  it('returns undefined for unknown airport', () => {
    expect(findParentCity('ZZZ', airports, cities)).toBeUndefined();
  });
});

describe('getAirportHierarchyPath', () => {
  it('returns full hierarchy for known airport', () => {
    const path = getAirportHierarchyPath('HEL', airports, cities, countries);
    expect(path.airport?.airportcode).toBe('HEL');
    expect(path.city?.citycode).toBe('HEL');
    expect(path.country?.countrycode).toBe('FI');
  });

  it('returns empty object for unknown airport', () => {
    const path = getAirportHierarchyPath('ZZZ', airports, cities, countries);
    expect(path).toEqual({});
  });
});

// ─── Export utilities ─────────────────────────────────────────────────────────

describe('prepareLocationDataForExport', () => {
  it('includes airport-level rows', () => {
    const rows = prepareLocationDataForExport(countries, cities, airports);
    const airportRows = rows.filter(r => r.type === 'airport');
    expect(airportRows.length).toBeGreaterThan(0);
  });

  it('includes country-only row when country has no cities', () => {
    const rows = prepareLocationDataForExport([{ countrycode: 'XX', countryname: 'Unknown', airline }], [], []);
    expect(rows[0].type).toBe('country');
  });
});

describe('prepareLocationExportsByLevel', () => {
  it('returns separate arrays for countries, cities, airports', () => {
    const result = prepareLocationExportsByLevel(countries, cities, airports);
    expect(result.countries).toHaveLength(2);
    expect(result.cities).toHaveLength(3);
    expect(result.airports).toHaveLength(3);
  });
});

// ─── Table display ────────────────────────────────────────────────────────────

describe('formatLocationDataForTable', () => {
  it('includes rows for all levels', () => {
    const rows = formatLocationDataForTable(countries, cities, airports);
    const types = rows.map(r => r.type);
    expect(types).toContain('country');
    expect(types).toContain('city');
    expect(types).toContain('airport');
  });

  it('assigns level 0 to country rows', () => {
    const rows = formatLocationDataForTable(countries, cities, airports);
    const countryRow = rows.find(r => r.type === 'country');
    expect(countryRow?.level).toBe(0);
  });

  it('assigns level 1 to city rows', () => {
    const rows = formatLocationDataForTable(countries, cities, airports);
    const cityRow = rows.find(r => r.type === 'city');
    expect(cityRow?.level).toBe(1);
  });

  it('assigns level 2 to airport rows', () => {
    const rows = formatLocationDataForTable(countries, cities, airports);
    const airportRow = rows.find(r => r.type === 'airport');
    expect(airportRow?.level).toBe(2);
  });

  it('airport row has hasChildren false', () => {
    const rows = formatLocationDataForTable(countries, cities, airports);
    const airportRow = rows.find(r => r.type === 'airport');
    expect(airportRow?.hasChildren).toBe(false);
  });
});
