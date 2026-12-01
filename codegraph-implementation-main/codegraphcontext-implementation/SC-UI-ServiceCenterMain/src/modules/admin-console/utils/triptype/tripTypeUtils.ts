import type { TripTypes } from 'src/shared/services/appconfig/types';

// Add row placeholders
export const addRowPlaceholders = {
  code: 'Enter Code',
  name: 'Enter Name',
};

/**
 * Build trip type input for creation
 * Moved from tripTypeService.ts
 */
export function buildTripTypeInput(row: any, airlinecode: string) {
  return {
    code: typeof row.code === 'string' ? row.code.trim() : row.code,
    name: typeof row.name === 'string' ? row.name.trim() : row.name,
    airlinecode,
    is_active: typeof row.isactive === 'boolean' ? row.isactive : true,
  };
}

/**
 * Build existing trip type input for updates/deletes
 * Moved from tripTypeService.ts
 */
export function buildExistingTripTypeInput(tripType: TripTypes, airlinecode: string) {
  return {
    code: tripType.code,
    name: tripType.name,
    airlinecode,
  };
}

/**
 * Validate trip type row data
 * Moved from tripTypeService.ts
 */
export function validateTripTypeRow(row: any): string | null {
  if (!row.code || !row.code.trim()) {
    return 'Code is required';
  }
  if (!row.name || !row.name.trim()) {
    return 'Name is required';
  }
  return null;
}