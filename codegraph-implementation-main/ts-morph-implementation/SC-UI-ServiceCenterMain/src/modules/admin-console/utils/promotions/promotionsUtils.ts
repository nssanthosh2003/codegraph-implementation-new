/**
 * Promotions Utilities
 * Extracted utility functions from Promotions.tsx to comply with coding standards
 * Merged functions from promotionsService.ts (API input builders and validation)
 * Note: Cell renderers will be added dynamically in the component
 */
import type { PromocodeInput, PromocodeUpdateInput, Promocode } from 'src/shared/services/appconfig/types';
import { convertDateToBackend, convertTimestampToDate } from './dateUtils';

// Column configuration for Promotions (base config, renderers added in component)
export const promotionsColumns = [
  {
    key: 'code',
    label: 'Promo Code',
    searchable: true,
    filterable: false,
    width: '15%',
    editable: false,
    required: true,
  },
  {
    key: 'name',
    label: 'Name',
    searchable: true,
    filterable: false,
    width: '20%',
    editable: true,
    required: false,
  },
  {
    key: 'description',
    label: 'Description',
    searchable: false,
    filterable: false,
    width: '25%',
    editable: true,
    required: false,
  },
  {
    key: 'passengertypes',
    label: 'Passenger Type',
    type: 'select',
    searchable: false,
    filterable: true,
    width: '15%',
    editable: true,
    required: true,
  },
  {
    key: 'startdate',
    label: 'Start Date',
    type: 'date',
    searchable: false,
    filterable: false,
    width: '12%',
    editable: true,
    required: true,
  },
  {
    key: 'enddate',
    label: 'End Date',
    type: 'date',
    searchable: false,
    filterable: false,
    width: '12%',
    editable: true,
    required: true,
  },
  {
    key: 'isactive',
    label: 'Status',
    type: 'toggle',
    searchable: false,
    filterable: true,
    showToggleLabel: true,
    width: '8%',
    editable: true,
    required: false,
    options: [
      { value: true, label: 'Active' },
      { value: false, label: 'Inactive' }
    ],
  },
];

// Add row placeholders configuration
export const addRowPlaceholders = {
  code: 'Add Code',
  name: 'Add Name',
  description: 'Add Description',
  passengertypes: 'Select passenger type',
  startdate: '',
  enddate: '',
  isactive: 'true',
};

// Create passenger type options for dropdown
export function createPassengerTypeOptions(passengerTypes: any[]) {
  return passengerTypes.map((type: any) => ({
    value: type.code,
    label: `${type.name} (${type.code})`,
  }));
}

// Map passenger type to code for backend
export function mapPassengerTypeToCode(value: any): string {
  if (typeof value === 'object' && value?.code) {
    return value.code;
  }
  return value || '';
}

/**
 * Build promocode input for creation
 * Moved from promotionsService.ts
 */
export function buildPromocodeInput(row: any, airlinecode: string): PromocodeInput {
  // Ensure only the code is sent for passengertypes
  let passengertypeCode = row.passengertypes;
  if (typeof passengertypeCode === 'string') {
    // If value is like 'Adult (ADT)', extract code inside parentheses
    const match = passengertypeCode.match(/\(([^)]+)\)$/);
    if (match) {
      passengertypeCode = match[1];
    }
  } else if (typeof passengertypeCode === 'object' && passengertypeCode?.code) {
    passengertypeCode = passengertypeCode.code;
  }
  return {
    code: row.code,
    name: row.name || '',
    description: row.description || '',
    passengertypes: passengertypeCode || undefined,
    startdate: convertDateToBackend(row.startdate),
    enddate: convertDateToBackend(row.enddate),
    isactive: row.isactive !== undefined ? row.isactive : true,
  };
}

/**
 * Build promocode update input
 * Moved from promotionsService.ts
 */
export function buildPromocodeUpdateInput(row: any): PromocodeUpdateInput {
  return {
    name: row.name || '',
    description: row.description || '',
    startdate: convertDateToBackend(row.startdate),
    enddate: convertDateToBackend(row.enddate),
    isactive: row.isactive !== undefined ? row.isactive : true,
  };
}

/**
 * Build existing promocode input for display
 * Moved from promotionsService.ts
 */
export function buildExistingPromocodeInput(promocode: Promocode): any {
  return {
    code: promocode.code,
    name: promocode.name || '',
    description: promocode.description || '',
    passengertypes: promocode.passengertypes?.code || '',
    startdate: convertTimestampToDate(promocode.startdate),
    enddate: convertTimestampToDate(promocode.enddate),
    isactive: promocode.isactive !== undefined ? promocode.isactive : true,
    _dbData: promocode,
  };
}

/**
 * Find existing promocode by ID
 * Moved from promotionsService.ts
 */
export function findExistingPromocode(promocodes: Promocode[], id: string): Promocode | undefined {
  return promocodes.find(p => {
    const existingId = `${p.code}_${p.passengertypes?.code || 'null'}`;
    return existingId === id;
  });
}

/**
 * Generate promocode ID
 * Moved from promotionsService.ts
 */
export function generatePromocodeId(promocode: Promocode): string {
  return `${promocode.code}_${promocode.passengertypes?.code || 'null'}`;
}