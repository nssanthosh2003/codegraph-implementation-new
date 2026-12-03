/**
 * FareFamily Utilities
 * Extracted utility functions from FareFamily.tsx to comply with coding standards
 * Merged functions from fareFamilyService.ts (API input builders)
 * Note: Cell renderers will be added dynamically in the component
 */

// Column configuration for FareFamily (base config, renderers added in component)
export const fareFamilyColumns = [
  {
    key: 'code',
    label: 'Code',
    searchable: true,
    filterable: false,
    width: '25%',
    editable: true,
    required: true,
    // cellRenderer will be added dynamically
  },
  {
    key: 'name',
    label: 'Name',
    searchable: true,
    filterable: false,
    width: '35%',
    editable: true,
    required: true,
    // cellRenderer will be added dynamically
  },
  {
    key: 'cabintypecode',
    label: 'Cabin Type',
    type: 'select',
    searchable: false,
    filterable: true,
    width: '40%',
    editable: true,
    required: true,
    // options, cellRenderer, and renderEditCell will be added dynamically
  },
];

// Add row placeholders configuration
export const addRowPlaceholders = {
  code: 'Enter Code',
  name: 'Enter Name',
  cabintypecode: 'Select cabin type',
};

// Create cabin type options for dropdown
export function createCabinTypeOptions(cabinTypes: any[]) {
  return cabinTypes.map((cabinType: any) => ({
    value: cabinType.code,
    label: `${cabinType.name} (${cabinType.code})`,
  }));
}

// Map cabin type label to code if needed
export function mapCabinTypeToCode(cabintypecode: string, cabinTypeOptions: any[]) {
  const match = cabinTypeOptions.find(opt => opt.label === cabintypecode);
  return match ? match.value : cabintypecode;
}

/**
 * Build fare family input for creation
 * Moved from fareFamilyService.ts
 */
export function buildFareFamilyInput(row: any, airlinecode: string) {
  return {
    code: typeof row.code === 'string' ? row.code.trim() : row.code,
    name: typeof row.name === 'string' ? row.name.trim() : row.name,
    airlinecode,
    cabintypecode: row.cabintypecode || '',
  };
}

/**
 * Build existing fare family input for updates/deletes
 * Moved from fareFamilyService.ts
 */
export function buildExistingFareFamilyInput(fareFamily: any, airlinecode: string) {
  return {
    code: fareFamily.code,
    airlinecode,
  };
}