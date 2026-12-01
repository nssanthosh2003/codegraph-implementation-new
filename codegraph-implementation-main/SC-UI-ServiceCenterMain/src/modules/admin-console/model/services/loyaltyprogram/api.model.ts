/**
 * LoyaltyProgram API Models - Service Layer
 * 
 * Simplified API models that import from appconfig.
 * Aligned with actual LoyaltyProgram component usage.
 */

import type {
  FrequentFlyerPrograms,
  FrequentflyerprogramsInput,
  Response,
  DeleteResponse
} from 'src/shared/services/appconfig/api.models';

// Re-export core appconfig API types
export type {
  FrequentFlyerPrograms,
  FrequentflyerprogramsInput,
  Response,
  DeleteResponse
};

// Simplified Query Variables (matches actual usage)
export interface LoyaltyProgramQueryVariables {
  airlinecode: string;
}

export interface CreateLoyaltyProgramVariables {
  input: FrequentflyerprogramsInput;
}

export interface UpdateLoyaltyProgramVariables {
  input: FrequentflyerprogramsInput;
  existingData: FrequentflyerprogramsInput;
}

export interface DeleteLoyaltyProgramVariables {
  input: FrequentflyerprogramsInput;
}