/**
 * TripType API Models - Service Layer
 * 
 * Simplified API models that import from appconfig.
 * Aligned with actual TripType component usage.
 */

import type {
  TripTypes,
  TripTypesInput,
  Response,
  DeleteResponse
} from 'src/shared/services/appconfig/api.models';

// Re-export core appconfig API types
export type {
  TripTypes,
  TripTypesInput,
  Response,
  DeleteResponse
};

// Simplified Query Variables (matches actual usage)
export interface TripTypeQueryVariables {
  airlinecode: string;
}

export interface CreateTripTypeVariables {
  input: TripTypesInput;
}

export interface UpdateTripTypeVariables {
  input: TripTypesInput;
  existingData: TripTypesInput;
}

export interface DeleteTripTypeVariables {
  input: TripTypesInput;
}