import type { PtcDiscountCodesInput, PTCDiscountCodes } from 'src/shared/services/appconfig/types';
import { convertDateToBackend, convertTimestampToDate } from './dateUtils';

/**
 * Discounts Utilities
 * Extracted utility functions from Discounts.tsx to comply with coding standards
 * Matches FareFamily pattern for consistency
 * Merged functions from discountsService.ts (API input builders)
 */

// Column configuration for Discounts (base config, renderers added in component)
export const discountsColumns = [
  { 
    key: 'discountcode', 
    label: 'Discount Code', 
    searchable: true, 
    filterable: false,
    placeholder: 'Add discount code',
    width: '12%',
    editable: false,
    required: true
  },
  { 
    key: 'name', 
    label: 'Name', 
    searchable: true, 
    filterable: false,
    placeholder: 'Add name',
    width: '18%',
    editable: true,
    required: true
  },
  { 
    key: 'description', 
    label: 'Description', 
    searchable: false, 
    filterable: false,
    placeholder: 'Add description',
    width: '30%',
    editable: true,
    required: false
  },
  { 
    key: 'passengertype', 
    label: 'Passenger Type', 
    type: 'select',
    searchable: false, 
    filterable: true,
    placeholder: 'Select passenger type',
    width: '15%',
    editable: false,
    required: false
  },
  { 
    key: 'startdate', 
    label: 'Start Date', 
    type: 'date',
    searchable: false, 
    filterable: false,
    placeholder: 'YYYY-MM-DD',
    width: '10%',
    editable: true,
    required: false
  },
  { 
    key: 'enddate', 
    label: 'End Date', 
    type: 'date',
    searchable: false, 
    filterable: false,
    placeholder: 'YYYY-MM-DD',
    width: '10%',
    editable: true,
    required: false
  },
  { 
    key: 'isactive', 
    label: 'Status', 
    type: 'toggle',
    searchable: false, 
    filterable: true,
    showToggleLabel: true,
    placeholder: 'true/false',
    width: '8%',
    editable: true,
    required: false,
    options: [
      { value: true, label: 'Active' },
      { value: false, label: 'Inactive' }
    ]
  }
];

// Add row placeholders for new rows
export const addRowPlaceholders = {
  discountcode: '',
  name: '',
  description: '',
  passengertype: '',
  startdate: '',
  enddate: '',
  isactive: true
};

// Create passenger type options from API data
export function createPassengerTypeOptions(passengerTypes: any[]): { value: string; label: string }[] {
  return passengerTypes.map((type: any) => ({
    value: type.code,
    label: `${type.name} (${type.code})`
  }));
}

// Find existing discount by ID
export function findExistingDiscount(discountCodes: any[], id: string): any | undefined {
  return discountCodes.find((d: any) => {
    const existingId = `${d.discountcode}_${d.passengertypes?.code || 'null'}`;
    return existingId === id;
  });
}

/**
 * Build discount input for creation (matches FareFamily pattern)
 * Moved from discountsService.ts
 */
export function buildDiscountInput(row: any, airlinecode: string): PtcDiscountCodesInput {
  // Ensure only the code is sent for passengertype
  let passengertypeCode = row.passengertype;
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
    discountcode: row.discountcode,
    name: row.name,
    description: row.description || '',
    passengertype: passengertypeCode || '',
    startdate: convertDateToBackend(row.startdate),
    enddate: convertDateToBackend(row.enddate),
    isactive: row.isactive !== undefined ? row.isactive : true,
    airlinecode,
  };
}

/**
 * Build discount update input (matches FareFamily pattern)
 * Moved from discountsService.ts
 */
export function buildDiscountUpdateInput(row: any): PtcDiscountCodesInput {
  // Process passengertype code
  let passengertypeCode = row.passengertype;
  if (typeof passengertypeCode === 'string') {
    const match = passengertypeCode.match(/\(([^)]+)\)$/);
    if (match) {
      passengertypeCode = match[1];
    }
  } else if (typeof passengertypeCode === 'object' && passengertypeCode?.code) {
    passengertypeCode = passengertypeCode.code;
  }

  return {
    discountcode: row.discountcode,
    name: row.name,
    description: row.description || '',
    passengertype: passengertypeCode || '',
    startdate: convertDateToBackend(row.startdate),
    enddate: convertDateToBackend(row.enddate),
    isactive: row.isactive !== undefined ? row.isactive : true,
  };
}

/**
 * Build existing discount input for updates/deletes (matches FareFamily pattern)
 * Moved from discountsService.ts
 */
export function buildExistingDiscountInput(discount: PTCDiscountCodes, airlinecode: string): PtcDiscountCodesInput {
  return {
    discountcode: discount.discountcode,
    name: discount.name,
    description: discount.description,
    startdate: convertTimestampToDate(discount.startdate),
    enddate: convertTimestampToDate(discount.enddate),
    isactive: discount.isactive,
    passengertype: discount.passengertypes?.code,
    airlinecode,
  };
}