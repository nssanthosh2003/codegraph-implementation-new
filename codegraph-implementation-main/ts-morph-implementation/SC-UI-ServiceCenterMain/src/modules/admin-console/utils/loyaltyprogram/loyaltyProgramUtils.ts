/**
 * LoyaltyProgram Table Configuration and Utilities
 * Column definitions, placeholders, and helper functions
 * Merged functions from loyaltyProgramService.ts (API input builders and validation)
 */
import type { FrequentFlyerPrograms } from 'src/shared/services/appconfig/types';

export interface LoyaltyProgramPayload {
  companycode: string;
  name: string;
  airlinecode: string;
  is_active?: boolean;
}

/**
 * Table columns configuration for LoyaltyProgram
 */
export const loyaltyProgramColumns = [
  {
    key: 'companycode',
    label: 'Company Code',
    searchable: true,
    filterable: false,
    placeholder: 'Add company code',
    width: '33%',
    editable: true,
    required: true
  },
  {
    key: 'name',
    label: 'Name',
    searchable: true,
    filterable: false,
    placeholder: 'Add name',
    width: '33%',
    editable: true,
    required: true
  },
  {
    key: 'is_active',
    label: 'Status',
    type: 'toggle',
    searchable: false,
    filterable: true,
    showToggleLabel: true,
    width: '10%',
    editable: true,
    required: false,
    options: [
      { value: true, label: 'Active' },
      { value: false, label: 'Inactive' }
    ],
    filterRenderer: ({ value, onChange }: { value: any, onChange: (v: any) => void }) => {
      return null; // Handled by TravelConfigurationTable component
    },
  }
];

/**
 * Add row placeholders for new loyalty programs
 */
export const addRowPlaceholders = {
  companycode: 'Enter Company code',
  name: 'Enter Name',
  is_active: 'Status',
};

/**
 * Build input for new LoyaltyProgram creation
 * Moved from loyaltyProgramService.ts
 */
export function buildLoyaltyProgramInput(row: any, airlinecode: string): LoyaltyProgramPayload {
  return {
    companycode: row.companycode,
    name: row.name,
    airlinecode: airlinecode,
    is_active: typeof row.is_active === 'boolean' ? row.is_active : true,
  };
}

/**
 * Build existing LoyaltyProgram data for updates
 * Moved from loyaltyProgramService.ts
 */
export function buildExistingLoyaltyProgramInput(existingProgram: FrequentFlyerPrograms, airlinecode: string): LoyaltyProgramPayload {
  return {
    companycode: existingProgram.companycode,
    name: existingProgram.name,
    airlinecode: airlinecode,
    is_active: existingProgram.is_active,
  };
}

/**
 * Validate required LoyaltyProgram fields
 * Moved from loyaltyProgramService.ts
 */
export function validateLoyaltyProgramRow(row: any): string | null {
  if (!row.companycode || !row.name) {
    return 'Company code and name are required';
  }
  return null;
}