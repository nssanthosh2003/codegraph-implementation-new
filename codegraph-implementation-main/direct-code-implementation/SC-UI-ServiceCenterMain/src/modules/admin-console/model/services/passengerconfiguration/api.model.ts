/**
 * PassengerConfiguration API Models - Service Layer
 * 
 * Simplified API models that import from appconfig.
 * Aligned with actual PassengerConfiguration component usage.
 */

import type {
  PassengerTypes,
  PassengerTypesInput,
  Response,
  DeleteResponse
} from 'src/shared/services/appconfig/api.models';

// Re-export core appconfig API types
export type {
  PassengerTypes,
  PassengerTypesInput,
  Response,
  DeleteResponse
};

// Simplified Query Variables (matches actual usage)
export interface PassengerConfigurationQueryVariables {
  airlinecode: string;
}

export interface CreatePassengerTypeVariables {
  input: PassengerTypesInput;
}

export interface UpdatePassengerTypeVariables {
  input: PassengerTypesInput;
  existingData: PassengerTypesInput;
}

export interface DeletePassengerTypeVariables {
  input: PassengerTypesInput;
}