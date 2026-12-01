/**
 * FareFamily API Models - Service Layer
 * 
 * Simplified API models that import from appconfig.
 * Aligned with actual FareFamily component usage.
 */

import type {
  FareFamily,
  FareFamilyInput,
  FareFamilyDeleteInput,
  CabinTypes,
  Response,
  DeleteResponse
} from 'src/shared/services/appconfig/api.models';

// Re-export core appconfig API types
export type {
  FareFamily,
  FareFamilyInput,
  FareFamilyDeleteInput,
  CabinTypes,
  Response,
  DeleteResponse
};

// Simplified Query Variables (matches actual usage)
export interface FareFamilyQueryVariables {
  airlinecode: string;
}

export interface CreateFareFamilyVariables {
  input: FareFamilyInput;
}

export interface UpdateFareFamilyVariables {
  input: FareFamilyInput;
  existingData: FareFamilyDeleteInput;
}

export interface DeleteFareFamilyVariables {
  input: FareFamilyDeleteInput;
}