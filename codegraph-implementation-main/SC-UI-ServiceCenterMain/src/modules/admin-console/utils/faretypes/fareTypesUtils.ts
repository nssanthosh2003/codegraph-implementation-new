/**
 * FareTypes Table Configuration and Utilities
 * Column definitions, placeholders, and helper functions
 * Merged functions from fareTypesService.ts (API input builders and validation)
 */
import type { Country, FareTypeInput, FareType } from 'src/shared/services/appconfig/types';

export type FareTypePayload = FareTypeInput;

/**
 * Table columns configuration for FareTypes
 */
export function createFareTypesColumns(countryOptions: Array<{value: string; label: string}>) {
  return [
    { 
      key: 'CFF Code', 
      label: 'CFF Code', 
      searchable: true, 
      filterable: false, 
      width: '20%', 
      editable: true, 
      required: true 
    },
    { 
      key: 'Fare Name', 
      label: 'Fare Name', 
      searchable: true, 
      filterable: false, 
      width: '25%', 
      editable: true, 
      required: true 
    },
    { 
      key: 'Country Code', 
      label: 'Country Code', 
      type: 'select',
      searchable: false, 
      filterable: true,
      width: '20%', 
      editable: true, 
      required: true,
      options: countryOptions,
    },
    {
      key: 'ranking',
      label: 'Ranking',
      type: 'number',
      searchable: false,
      filterable: false,
      width: '15%',
      editable: true,
      required: true,
    },
    {
      key: 'isactive',
      label: 'Status',
      type: 'toggle',
      searchable: false,
      filterable: true,
      width: '10%',
      editable: true,
      required: false,
      showToggleLabel: true,
      options: [
        { value: true, label: 'Active' },
        { value: false, label: 'Inactive' }
      ],
      filterRenderer: ({ value, onChange }: { value: any, onChange: (v: any) => void }) => {
        return null; // Handled by TravelConfigurationTable component
      },
    },
  ];
}

/**
 * Add row placeholders for new fare types
 */
export const addRowPlaceholders = {
  'CFF Code': 'Enter CFF Code',
  'Fare Name': 'Enter Fare Name',
  'Country Code': 'Select Country Code',
  ranking: 'Enter Ranking',
  isactive: 'Status',
};

/**
 * Excel export columns configuration
 */
export const FARETYPES_EXPORT_COLUMNS = [
  { key: 'cffcode', header: 'CFF Code' },
  { key: 'farename', header: 'Fare Name' },
  { key: 'countrycode', header: 'Country Code' },
  { key: 'ranking', header: 'Ranking' }
];

/**
 * Excel import columns configuration
 */
export const FARETYPES_IMPORT_COLUMNS = [
  { key: 'cffcode', header: 'CFF Code', required: true },
  { key: 'farename', header: 'Fare Name', required: true },
  { key: 'countrycode', header: 'Country Code', required: true },
  { key: 'ranking', header: 'Ranking', required: true }
];

/**
 * Create country options for dropdown
 */
export function createCountryOptions(countries: Country[]): Array<{value: string; label: string}> {
  return countries.map(country => ({
    value: country.countrycode,
    label: `${country.countryname} (${country.countrycode})`
  }));
}

/**
 * Build input for new FareType creation
 * Moved from fareTypesService.ts
 */
export function buildFareTypeInput(row: any, airlinecode: string): FareTypePayload {
  return {
    cffcode: row['CFF Code'] || row.cffcode,
    farename: row['Fare Name'] || row.farename,
    countrycode: row['Country Code'] || row.countrycode,
    ranking: parseInt(row.ranking) || 0,
    airlinecode: airlinecode,
    isactive: typeof row.isactive === 'boolean' ? row.isactive : true,
  };
}

/**
 * Build existing FareType data for updates
 * Moved from fareTypesService.ts
 */
export function buildExistingFareTypeInput(existingFareType: FareType, airlinecode: string): FareTypePayload {
  return {
    cffcode: existingFareType.cffcode,
    farename: existingFareType.farename,
    countrycode: existingFareType.country?.countrycode || existingFareType.countrycode,
    ranking: existingFareType.ranking || 0,
    airlinecode: airlinecode,
  };
}

/**
 * Map country code from dropdown label to actual code
 * Moved from fareTypesService.ts
 */
export function mapCountryCodeFromLabel(countryCode: string, countryOptions: Array<{value: string; label: string}>): string {
  const match = countryOptions.find(opt => opt.label === countryCode);
  return match ? match.value : countryCode;
}

/**
 * Validate required FareType fields
 * Moved from fareTypesService.ts
 */
export function validateFareTypeRow(row: any): string | null {
  if (!row['CFF Code'] || !row['Fare Name']) {
    return 'CFF Code and Fare Name are required fields';
  }
  if (row.ranking && isNaN(Number(row.ranking))) {
    return 'Ranking must be a valid number';
  }
  return null;
}