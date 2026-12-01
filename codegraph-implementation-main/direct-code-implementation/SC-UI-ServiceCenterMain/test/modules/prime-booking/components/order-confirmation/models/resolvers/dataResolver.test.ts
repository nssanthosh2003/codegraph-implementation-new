import {
  resolveLocationName,
  resolveAirportName,
  resolveCityCode,
  resolveCountryName,
  resolveAircraftName,
  resolveAirlineName,
  resolveGeneric,
  resolveLocationDetails,
} from '@/modules/prime-booking/components/order-confirmation/models/resolvers/dataResolver';

const makeDataList = () => ({
  location: {
    HEL: { cityName: 'Helsinki', cityCode: 'HEL', airportName: 'Helsinki-Vantaa Airport', countryCode: 'FI' },
    LHR: { cityName: 'London', cityCode: 'LON', airportName: 'Heathrow Airport', countryCode: 'GB' },
    LON: { cityName: 'London City', cityCode: 'LON', airportName: 'London City Airport', countryCode: 'GB' },
    JFK: { cityCode: 'NYC', airportName: 'John F. Kennedy Airport', countryCode: 'US' },
    NYC: { cityName: 'New York', cityCode: 'NYC', countryCode: 'US' },
    CDG: { cityName: null, cityCode: 'PAR', airportName: 'Charles de Gaulle', countryCode: 'FR' },
    PAR: { cityName: 'Paris', cityCode: 'PAR' },
  },
  country: { FI: 'Finland', GB: 'United Kingdom', US: 'United States', FR: 'France' },
  aircraft: { '320': 'Airbus A320', '77W': 'Boeing 777-300ER' },
  airline: { AY: 'Finnair', BA: 'British Airways' },
});

// ─── resolveLocationName ─────────────────────────────────────────────────────

describe('resolveLocationName', () => {
  it('returns cityName when available', () => {
    expect(resolveLocationName('HEL', makeDataList())).toBe('Helsinki');
  });

  it('falls back to cityCode lookup when cityName is missing', () => {
    expect(resolveLocationName('JFK', makeDataList())).toBe('New York');
  });

  it('returns locationCode when cityCode lookup also fails', () => {
    const dataList = makeDataList();
    dataList.location['XYZ' as any] = { cityCode: 'XYZ' } as any;
    expect(resolveLocationName('XYZ', dataList)).toBe('XYZ');
  });

  it('returns empty string when locationCode is empty', () => {
    expect(resolveLocationName('', makeDataList())).toBe('');
  });

  it('returns empty string when dataList is null', () => {
    expect(resolveLocationName('HEL', null)).toBe('');
  });

  it('returns empty string when dataList has no location', () => {
    expect(resolveLocationName('HEL', {})).toBe('');
  });

  it('returns empty string when location code not found', () => {
    expect(resolveLocationName('ZZZ', makeDataList())).toBe('');
  });

  it('resolves cityCode reference chain correctly', () => {
    expect(resolveLocationName('LHR', makeDataList())).toBe('London');
  });

  it('skips cityCode lookup when cityCode equals locationCode to avoid infinite loop', () => {
    expect(resolveLocationName('HEL', makeDataList())).toBe('Helsinki');
  });
});

// ─── resolveAirportName ──────────────────────────────────────────────────────

describe('resolveAirportName', () => {
  it('returns airportName for known location', () => {
    expect(resolveAirportName('HEL', makeDataList())).toBe('Helsinki-Vantaa Airport');
  });

  it('returns empty string for unknown location', () => {
    expect(resolveAirportName('ZZZ', makeDataList())).toBe('');
  });

  it('returns empty string when locationCode is empty', () => {
    expect(resolveAirportName('', makeDataList())).toBe('');
  });

  it('returns empty string when dataList is null', () => {
    expect(resolveAirportName('HEL', null)).toBe('');
  });

  it('returns empty string when location has no airportName', () => {
    const dataList = makeDataList();
    (dataList.location as any)['AAA'] = { cityName: 'Somewhere' };
    expect(resolveAirportName('AAA', dataList)).toBe('');
  });
});

// ─── resolveCityCode ─────────────────────────────────────────────────────────

describe('resolveCityCode', () => {
  it('returns cityCode for known location', () => {
    expect(resolveCityCode('LHR', makeDataList())).toBe('LON');
  });

  it('falls back to locationCode when cityCode is not set', () => {
    const dataList = makeDataList();
    (dataList.location as any)['NNN'] = { cityName: 'Nowhere' };
    expect(resolveCityCode('NNN', dataList)).toBe('NNN');
  });

  it('returns empty string when locationCode is empty', () => {
    expect(resolveCityCode('', makeDataList())).toBe('');
  });

  it('returns empty string when dataList is null', () => {
    expect(resolveCityCode('HEL', null)).toBe('');
  });

  it('returns the locationCode itself when location not found in dataList', () => {
    expect(resolveCityCode('ZZZ', makeDataList())).toBe('ZZZ');
  });
});

// ─── resolveCountryName ──────────────────────────────────────────────────────

describe('resolveCountryName', () => {
  it('returns country name for known location', () => {
    expect(resolveCountryName('HEL', makeDataList())).toBe('Finland');
  });

  it('returns empty string when locationCode is empty', () => {
    expect(resolveCountryName('', makeDataList())).toBe('');
  });

  it('returns empty string when dataList has no country mapping', () => {
    const dataList = makeDataList();
    delete (dataList as any).country;
    expect(resolveCountryName('HEL', dataList)).toBe('');
  });

  it('returns empty string when location has no countryCode', () => {
    const dataList = makeDataList();
    (dataList.location as any)['NNN'] = { cityName: 'Nowhere' };
    expect(resolveCountryName('NNN', dataList)).toBe('');
  });

  it('returns empty string when countryCode not found in country map', () => {
    const dataList = makeDataList();
    (dataList.location as any)['ZZZ'] = { countryCode: 'XX' };
    expect(resolveCountryName('ZZZ', dataList)).toBe('');
  });

  it('returns empty string when dataList is null', () => {
    expect(resolveCountryName('HEL', null)).toBe('');
  });
});

// ─── resolveAircraftName ─────────────────────────────────────────────────────

describe('resolveAircraftName', () => {
  it('returns aircraft name for known code', () => {
    expect(resolveAircraftName('320', makeDataList())).toBe('Airbus A320');
  });

  it('returns aircraftCode when not found in dataList', () => {
    expect(resolveAircraftName('999', makeDataList())).toBe('999');
  });

  it('returns empty string when aircraftCode is empty', () => {
    expect(resolveAircraftName('', makeDataList())).toBe('');
  });

  it('returns aircraftCode when dataList is null', () => {
    expect(resolveAircraftName('320', null)).toBe('320');
  });

  it('returns aircraftCode when dataList has no aircraft key', () => {
    expect(resolveAircraftName('320', {})).toBe('320');
  });
});

// ─── resolveAirlineName ──────────────────────────────────────────────────────

describe('resolveAirlineName', () => {
  it('returns airline name for known code', () => {
    expect(resolveAirlineName('AY', makeDataList())).toBe('Finnair');
  });

  it('returns airlineCode when not found in dataList', () => {
    expect(resolveAirlineName('XX', makeDataList())).toBe('XX');
  });

  it('returns empty string when airlineCode is empty', () => {
    expect(resolveAirlineName('', makeDataList())).toBe('');
  });

  it('returns airlineCode when dataList is null', () => {
    expect(resolveAirlineName('AY', null)).toBe('AY');
  });

  it('returns airlineCode when dataList has no airline key', () => {
    expect(resolveAirlineName('AY', {})).toBe('AY');
  });
});

// ─── resolveGeneric ──────────────────────────────────────────────────────────

describe('resolveGeneric', () => {
  it('resolves a known code from a dataListType', () => {
    const dataList = { aircraft: { '320': 'Airbus A320' } };
    expect(resolveGeneric('320', 'aircraft', dataList)).toBe('Airbus A320');
  });

  it('returns fallback when code not found', () => {
    expect(resolveGeneric('XXX', 'aircraft', makeDataList(), 'Unknown')).toBe('Unknown');
  });

  it('returns default fallback (empty string) when not provided', () => {
    expect(resolveGeneric('XXX', 'aircraft', makeDataList())).toBe('');
  });

  it('returns fallback when code is empty', () => {
    expect(resolveGeneric('', 'airline', makeDataList(), 'N/A')).toBe('N/A');
  });

  it('returns fallback when dataList is null', () => {
    expect(resolveGeneric('AY', 'airline', null, 'fallback')).toBe('fallback');
  });

  it('returns fallback when dataListType not in dataList', () => {
    expect(resolveGeneric('AY', 'nonExistentType', makeDataList(), 'default')).toBe('default');
  });
});

// ─── resolveLocationDetails ──────────────────────────────────────────────────

describe('resolveLocationDetails', () => {
  it('returns all location details for a known code', () => {
    const result = resolveLocationDetails('HEL', makeDataList());
    expect(result.locationName).toBe('Helsinki');
    expect(result.airportName).toBe('Helsinki-Vantaa Airport');
    expect(result.cityCode).toBe('HEL');
    expect(result.countryName).toBe('Finland');
  });

  it('returns empty values for unknown code', () => {
    const result = resolveLocationDetails('ZZZ', makeDataList());
    expect(result.locationName).toBe('');
    expect(result.airportName).toBe('');
    expect(result.countryName).toBe('');
  });

  it('handles null dataList gracefully', () => {
    const result = resolveLocationDetails('HEL', null);
    expect(result.locationName).toBe('');
    expect(result.airportName).toBe('');
    expect(result.cityCode).toBe('');
    expect(result.countryName).toBe('');
  });

  it('handles empty locationCode', () => {
    const result = resolveLocationDetails('', makeDataList());
    expect(result.locationName).toBe('');
    expect(result.cityCode).toBe('');
  });
});
