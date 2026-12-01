/**
 * PassengerConfiguration Table Configuration and Utilities
 * Column definitions, placeholders, and helper functions
 * Merged functions from passengerConfigurationService.ts (API input builders and validation)
 */
import type { PassengerTypes } from 'src/shared/services/appconfig/types';

export interface PassengerConfigurationPayload {
  code: string;
  name: string;
  age_lower_bound: number;
  age_upper_bound: number;
  count: number;
  airlinecode: string;
}

export const passengerConfigurationColumns = [
  { 
    key: 'type', 
    label: 'Type', 
    searchable: true, 
    filterable: false, 
    editable: true,
    required: true
  },
  { 
    key: 'minAge', 
    label: 'Min Age Limit', 
    searchable: false, 
    filterable: false, 
    editable: true,
    required: true 
  },
  { 
    key: 'maxAge', 
    label: 'Max Age Limit', 
    searchable: false, 
    filterable: false, 
    editable: true,
    required: true
  },
  { 
    key: 'count', 
    label: 'Count', 
    searchable: false, 
    filterable: false, 
    editable: true,
    required: true
  }
];

export const addRowPlaceholders = {
  type: 'Enter passenger type',
  minAge: '0',
  maxAge: '150',
  count: '1'
};

/**
 * Build input for updating passenger type
 * Moved from passengerConfigurationService.ts
 */
export function buildPassengerTypeInput(
  row: any,
  existingPassenger: PassengerTypes,
  airlinecode: string
): PassengerConfigurationPayload {
  return {
    code: existingPassenger.code,
    name: row.type || existingPassenger.name,
    age_lower_bound: parseInt(row.minAge) || 0,
    age_upper_bound: parseInt(row.maxAge) || 0,
    count: parseInt(row.count) || 0,
    airlinecode: airlinecode
  };
}

/**
 * Build existing data structure for passenger type update
 * Moved from passengerConfigurationService.ts
 */
export function buildExistingPassengerTypeInput(
  existingPassenger: PassengerTypes,
  airlinecode: string
): PassengerConfigurationPayload {
  return {
    code: existingPassenger.code,
    name: existingPassenger.name,
    age_lower_bound: existingPassenger.age_lower_bound,
    age_upper_bound: existingPassenger.age_upper_bound,
    count: existingPassenger.count,
    airlinecode: airlinecode
  };
}

/**
 * Validate passenger type row data
 * Moved from passengerConfigurationService.ts
 */
export function validatePassengerTypeRow(row: any): string | null {
  if (!row.type || row.type.trim() === '') {
    return 'Type is required';
  }
  
  const minAge = parseInt(row.minAge);
  const maxAge = parseInt(row.maxAge);
  
  if (isNaN(minAge) || minAge < 0) {
    return 'Valid minimum age is required';
  }
  
  if (isNaN(maxAge) || maxAge < 0) {
    return 'Valid maximum age is required';
  }
  
  if (minAge > maxAge) {
    return 'Minimum age cannot be greater than maximum age';
  }
  
  const count = parseInt(row.count);
  if (isNaN(count) || count < 0) {
    return 'Valid count is required';
  }
  
  return null;
}