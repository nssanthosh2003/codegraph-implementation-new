/**
 * Discounts API Models - Service Layer
 * 
 * Simplified API models that import from appconfig.
 * Aligned with actual Discounts component usage.
 */

import type {
  PtcDiscountCodes,
  PtcDiscountCodesInput,
  PassengerTypes,
  Response,
  DeleteResponse
} from 'src/shared/services/appconfig/api.models';

// Re-export core appconfig API types
export type {
  PtcDiscountCodes,
  PtcDiscountCodesInput,
  PassengerTypes,
  Response,
  DeleteResponse
};

// Simplified Query Variables (matches actual usage)
export interface DiscountsQueryVariables {
  airlinecode: string;
}

export interface CreateDiscountVariables {
  input: PtcDiscountCodesInput;
}

export interface UpdateDiscountVariables {
  input: PtcDiscountCodesInput;
  existingData: PtcDiscountCodesInput;
}

export interface DeleteDiscountVariables {
  input: PtcDiscountCodesInput;
}