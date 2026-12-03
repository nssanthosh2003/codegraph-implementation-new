/**
 * FareTypes API Models - Service Layer
 * 
 * Simplified API models that import from appconfig.
 * Aligned with actual FareTypes component usage.
 */

import type {
  FareType,
  FareTypeInput,
  Country,
  Response,
  DeleteResponse
} from 'src/shared/services/appconfig/api.models';

// Re-export core appconfig API types
export type {
  FareType,
  FareTypeInput,
  Country,
  Response,
  DeleteResponse
};

// Simplified Query Variables (matches actual usage)
export interface FareTypesQueryVariables {
  airlinecode: string;
}

export interface CreateFareTypeVariables {
  input: FareTypeInput;
}

export interface UpdateFareTypeVariables {
  input: FareTypeInput;
  existingData: FareTypeInput;
}

export interface DeleteFareTypeVariables {
  input: FareTypeInput;
}