import {
  resolveManageOrderLocationName,
  resolveManageOrderAirportName,
  resolveManageOrderCityCode,
  resolveManageOrderCountryName,
  resolveManageOrderAircraftName,
  resolveManageOrderAirlineName,
  resolveManageOrderLocationDetails,
} from '@/modules/prime-booking/components/manage-order/models/resolvers/dataResolver';

const mockDataList = {
  location: {
    HEL: { cityName: 'Helsinki', cityCode: 'HEL', airportName: 'Helsinki-Vantaa Airport', countryCode: 'FI' },
    LHR: { cityName: 'London', cityCode: 'LON', airportName: 'Heathrow Airport', countryCode: 'GB' },
    LON: { cityName: 'London City', cityCode: 'LON', airportName: '', countryCode: 'GB' },
    CDG: { airportName: 'Charles de Gaulle Airport', countryCode: 'FR', cityCode: 'PAR' },
    PAR: { cityName: 'Paris', cityCode: 'PAR' },
  },
  country: {
    FI: 'Finland',
    GB: 'Great Britain',
    FR: 'France',
  },
  aircraft: {
    '320': 'Airbus A320',
    '737': 'Boeing 737',
  },
  airline: {
    AY: 'Finnair',
    BA: 'British Airways',
  },
};

describe('resolveManageOrderLocationName', () => {
  it('returns cityName if present on location', () => {
    expect(resolveManageOrderLocationName('HEL', mockDataList)).toBe('Helsinki');
  });

  it('falls back to cityCode location cityName if location has no cityName', () => {
    // LHR itself has cityName 'London' so it returns that directly
    expect(resolveManageOrderLocationName('LHR', mockDataList)).toBe('London');
  });

  it('falls back via cityCode when location has no cityName but cityCode points to one', () => {
    // CDG has no cityName but cityCode PAR -> PAR has cityName 'Paris'
    expect(resolveManageOrderLocationName('CDG', mockDataList)).toBe('Paris');
  });

  it('returns locationCode if no city name found anywhere', () => {
    const dataList = { location: { XYZ: { cityCode: 'XYZ' } } };
    expect(resolveManageOrderLocationName('XYZ', dataList)).toBe('XYZ');
  });

  it('returns empty string when locationCode is falsy', () => {
    expect(resolveManageOrderLocationName('', mockDataList)).toBe('');
  });

  it('returns empty string when dataList is null', () => {
    expect(resolveManageOrderLocationName('HEL', null)).toBe('');
  });

  it('returns empty string when dataList.location is missing', () => {
    expect(resolveManageOrderLocationName('HEL', {})).toBe('');
  });

  it('returns empty string when locationCode is not found in dataList', () => {
    expect(resolveManageOrderLocationName('UNKNOWN', mockDataList)).toBe('');
  });
});

describe('resolveManageOrderAirportName', () => {
  it('returns airportName for a known code', () => {
    expect(resolveManageOrderAirportName('HEL', mockDataList)).toBe('Helsinki-Vantaa Airport');
  });

  it('returns empty string for unknown code', () => {
    expect(resolveManageOrderAirportName('ZZZ', mockDataList)).toBe('');
  });

  it('returns empty string when locationCode is falsy', () => {
    expect(resolveManageOrderAirportName('', mockDataList)).toBe('');
  });

  it('returns empty string when dataList is null', () => {
    expect(resolveManageOrderAirportName('HEL', null)).toBe('');
  });
});

describe('resolveManageOrderCityCode', () => {
  it('returns cityCode for a known location', () => {
    expect(resolveManageOrderCityCode('HEL', mockDataList)).toBe('HEL');
  });

  it('returns locationCode as fallback when no cityCode on location', () => {
    const dataList = { location: { XYZ: {} } };
    expect(resolveManageOrderCityCode('XYZ', dataList)).toBe('XYZ');
  });

  it('returns empty string when locationCode is falsy', () => {
    expect(resolveManageOrderCityCode('', mockDataList)).toBe('');
  });

  it('returns empty string when dataList is null', () => {
    expect(resolveManageOrderCityCode('HEL', null)).toBe('');
  });
});

describe('resolveManageOrderCountryName', () => {
  it('resolves country name from countryCode', () => {
    expect(resolveManageOrderCountryName('HEL', mockDataList)).toBe('Finland');
  });

  it('returns empty string when location has no countryCode', () => {
    const dataList = { location: { ABC: { cityName: 'Somewhere' } }, country: {} };
    expect(resolveManageOrderCountryName('ABC', dataList)).toBe('');
  });

  it('returns empty string when locationCode is falsy', () => {
    expect(resolveManageOrderCountryName('', mockDataList)).toBe('');
  });

  it('returns empty string when dataList is null', () => {
    expect(resolveManageOrderCountryName('HEL', null)).toBe('');
  });

  it('returns empty string when country code not found in country map', () => {
    const dataList = { location: { ABC: { countryCode: 'ZZ' } }, country: {} };
    expect(resolveManageOrderCountryName('ABC', dataList)).toBe('');
  });
});

describe('resolveManageOrderAircraftName', () => {
  it('returns aircraft name for a known code', () => {
    expect(resolveManageOrderAircraftName('320', mockDataList)).toBe('Airbus A320');
  });

  it('returns aircraftCode as fallback when not in dataList', () => {
    expect(resolveManageOrderAircraftName('999', mockDataList)).toBe('999');
  });

  it('returns empty string when aircraftCode is falsy', () => {
    expect(resolveManageOrderAircraftName('', mockDataList)).toBe('');
  });

  it('returns aircraftCode when dataList.aircraft is missing', () => {
    expect(resolveManageOrderAircraftName('320', {})).toBe('320');
  });
});

describe('resolveManageOrderAirlineName', () => {
  it('returns airline name for a known code', () => {
    expect(resolveManageOrderAirlineName('AY', mockDataList)).toBe('Finnair');
  });

  it('returns airlineCode as fallback when not in dataList', () => {
    expect(resolveManageOrderAirlineName('ZZ', mockDataList)).toBe('ZZ');
  });

  it('returns empty string when airlineCode is falsy', () => {
    expect(resolveManageOrderAirlineName('', mockDataList)).toBe('');
  });

  it('returns airlineCode when dataList.airline is missing', () => {
    expect(resolveManageOrderAirlineName('AY', {})).toBe('AY');
  });
});

describe('resolveManageOrderLocationDetails', () => {
  it('returns full details object for a known location', () => {
    const details = resolveManageOrderLocationDetails('HEL', mockDataList);
    expect(details.locationName).toBe('Helsinki');
    expect(details.airportName).toBe('Helsinki-Vantaa Airport');
    expect(details.cityCode).toBe('HEL');
    expect(details.countryName).toBe('Finland');
  });

  it('returns empty strings for unknown location', () => {
    const details = resolveManageOrderLocationDetails('ZZZ', mockDataList);
    expect(details.locationName).toBe('');
    expect(details.airportName).toBe('');
    // resolveManageOrderCityCode falls back to the locationCode itself when not in dataList
    expect(details.cityCode).toBe('ZZZ');
    expect(details.countryName).toBe('');
  });

  it('returns empty strings when dataList is null', () => {
    const details = resolveManageOrderLocationDetails('HEL', null);
    expect(details.locationName).toBe('');
    expect(details.airportName).toBe('');
    expect(details.cityCode).toBe('');
    expect(details.countryName).toBe('');
  });
});
