/**
 * Excel Processing Utilities for LocationTable
 * Handles Excel import/export operations
 */

// Excel column configuration
export const excelImportConfig = [
  { key: 'airportcode', header: 'Airport Code', required: true },
  { key: 'airportname', header: 'Airport Name', required: true },
  { key: 'citycode', header: 'City Code', required: true },
  { key: 'countrycode', header: 'Country Code', required: false }
];

export const excelExportConfig = [
  { key: 'airportname', header: 'Airport' },
  { key: 'airportcode', header: 'Airport Code' },
  { key: 'countrycode', header: 'Country Code' },
  { key: 'countryname', header: 'Country Name' },
  { key: 'citycode', header: 'City Code' },
  { key: 'cityname', header: 'City Name' },
  { key: 'isactive', header: 'Status' }
];

// Generate Excel filename with timestamp
export function generateExcelFilename(prefix: string = 'airports'): string {
  const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
  return `${prefix}_${timestamp}.xlsx`;
}