/**
 * LocationTable Utilities
 * Extracted utility functions from LocationTable.tsx to comply with coding standards
 * Note: Cell renderers will be added dynamically in the component
 */

  export const locationTableColumns = [
  {
    key: 'airportname',
    label: 'Airport',
    searchable: true,
    filterable: false,
    width: '35%',
    editable: true,
    required: true,
    // cellRenderer will be added dynamically
  },
  {
    key: 'airportcode',
    label: 'Airport Code',
    searchable: true,
    filterable: false,
    width: '25%',
    editable: true,
    required: true,
    // cellRenderer will be added dynamically
  },
  {
    key: 'countrycode',
    label: 'Country',
    type: 'select',
    filterable: true,
    editable: false,
    required: true,
    // options, cellRenderer, and renderEditCell will be added dynamically
  },
  {
    key: 'citycode',
    label: 'City',
    type: 'select',
    filterable: true,
    editable: true,
    required: true,
    // options, cellRenderer, and renderEditCell will be added dynamically
  },
  {
    key: 'isactive',
    label: 'Status',
    type: 'toggle',
    showToggleLabel: true,
    searchable: false,
    filterable: true,
    width: '5%',
    editable: true,
    required: false,
    // options and filterRenderer will be added dynamically
  }
];

// Add row placeholders configuration
export const addRowPlaceholders = {
  airportcode: 'Enter Airport Code',
  airportname: 'Enter Airport Name',
  citycode: 'Select city',
  countrycode: 'Select country',
};

// Hierarchical configuration
export const hierarchyConfig = [
  { parent: 'countrycode', child: 'citycode' }
];

export const hierarchicalFields = ['airportname', 'airportcode', 'countrycode', 'citycode'];

// Dynamic fields configuration for the offcanvas edit panel (mirrors SKUMapping pattern)
export const dynamicFields = [
  { label: 'Airport Name', key: 'airportname', inputType: 'text', required: true },
  { label: 'Airport Code', key: 'airportcode', inputType: 'text', required: true },
  { label: 'Country', key: 'countrycode', required: true, showCode: true, hierarchicalInputs: [
    { fieldKey: 'countrycode', label: 'Country Code', placeholder: 'Enter country code', required: true },
    { fieldKey: 'countryname', label: 'Country Name', placeholder: 'Enter country name', required: true }
  ]},
  { label: 'City', key: 'citycode', required: true, showCode: true, hierarchicalInputs: [
    { fieldKey: 'citycode', label: 'City Code', placeholder: 'Enter city code', required: true },
    { fieldKey: 'cityname', label: 'City Name', placeholder: 'Enter city name', required: true }
  ]},
  { label: 'Status', key: 'isactive', inputType: 'toggle', required: false },
];

// Upload progress message helpers
export function getUploadSuccessMessage(successCount: number, errorCount: number): string {
  if (errorCount === 0) {
    return `Successfully created ${successCount} airports`;
  } else {
    return `Created ${successCount} airports, ${errorCount} failed`;
  }
}

export function getUploadErrorMessage(error: unknown): string {
  return `Upload failed: ${error instanceof Error ? error.message : 'Unknown error'}`;
}

// ─── Functions migrated from services/locationTable/locationTableService.ts ───

import type { Country, City, Airport, CountryInput, CityInput } from 'src/shared/services/appconfig/types';

export function transformAirportsToTableData(airports: Airport[], searchTerm?: string) {
  const filteredAirports = searchTerm
    ? airports.filter(airport =>
        airport.airportcode.toLowerCase().includes(searchTerm.toLowerCase()) ||
        airport.airportname.toLowerCase().includes(searchTerm.toLowerCase()) ||
        airport.city?.cityname?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        airport.city?.country?.countryname?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : airports;

  const sortedAirports = [...filteredAirports].sort((a, b) => a.airportname.localeCompare(b.airportname));

  return sortedAirports.map(airport => ({
    id: airport.airportcode,
    airportcode: airport.airportcode,
    airportname: airport.airportname,
    citycode: airport.city?.citycode || '',
    cityname: airport.city?.cityname || '',
    countrycode: airport.city?.country?.countrycode || '',
    countryname: airport.city?.country?.countryname || '',
    isactive: airport.is_active,
    statusLabel: airport.is_active ? 'Active' : 'Inactive'
  }));
}

export function createCountryOptions(countries: Country[]): { value: string; label: string }[] {
  return countries.map((country: Country) => ({
    value: country.countrycode,
    label: `${country.countryname} (${country.countrycode})`,
  }));
}

export function createCityOptions(cities: City[]): { value: string; label: string; parentValue?: string }[] {
  return cities.map((city: City) => ({
    value: city.citycode,
    label: `${city.cityname} (${city.citycode})`,
    parentValue: city.country?.countrycode,
  }));
}

export function createAirportOptions(airports: Airport[]): { value: string; label: string; parentValue?: string }[] {
  return airports.map((airport: Airport) => ({
    value: airport.airportcode,
    label: `${airport.airportname} (${airport.airportcode})`,
    parentValue: airport.city?.citycode,
  }));
}

export function buildCountryInput(countrycode: string, countryname: string, airlinecode: string): CountryInput {
  return {
    airlinecode,
    countrycode,
    countryname: countryname || countrycode
  };
}

export function buildCityInput(citycode: string, cityname: string, countrycode: string, airlinecode: string): CityInput {
  return {
    airlinecode,
    citycode,
    cityname: cityname || citycode,
    countrycode
  };
}

export function buildAirportInput(airportcode: string, airportname: string, citycode: string, airlinecode: string, isactive: boolean = true) {
  return {
    airportcode,
    airportname,
    citycode,
    airlinecode,
    is_active: isactive,
  };
}

export function buildExistingAirportInput(existingAirport: Airport, airlinecode: string) {
  return {
    airportcode: existingAirport.airportcode,
    airportname: existingAirport.airportname,
    citycode: existingAirport.city?.citycode,
    airlinecode: airlinecode,
    is_active: existingAirport.is_active,
  };
}

export function buildDeleteAirportInput(airportcodes: string[], airlinecode: string) {
  return {
    airportcodes,
    airlinecode,
  };
}

export function extractCodeFromLabel(value: string): { name: string; code: string } {
  if (value && value.includes('(') && value.includes(')')) {
    const match = value.match(/^(.+)\s*\(([^)]+)\)$/);
    if (match) {
      return {
        name: match[1].trim(),
        code: match[2].trim()
      };
    }
  }
  return { name: value || '', code: value || '' };
}

export function validateAirportRow(row: any): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  const airportcode = row.airportcode?.trim();
  const airportname = row.airportname?.trim();

  if (!airportcode) errors.push('Airport Code is required');
  if (!airportname) errors.push('Airport Name is required');

  return { valid: errors.length === 0, errors };
}

export function processLocationHierarchyData(cities: City[]) {
  const hierarchyData: any = {};

  cities.forEach(city => {
    if (city.country) {
      const countryKey = `country_${city.country.countrycode}`;
      hierarchyData[countryKey] = {
        code: city.country.countrycode,
        name: city.country.countryname
      };
    }

    const cityKey = `city_${city.citycode}`;
    hierarchyData[cityKey] = {
      code: city.citycode,
      name: city.cityname,
      parentValue: city.country?.countrycode
    };
  });

  return hierarchyData;
}