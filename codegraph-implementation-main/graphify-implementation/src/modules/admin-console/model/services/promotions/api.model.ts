/**
 * Promotions API Models - Service Layer
 * 
 * Simplified API models that import from appconfig.
 * Aligned with actual Promotions component usage.
 */

import type {
  Promocode,
  PromocodeInput,
  PromocodeUpdateInput,
  PassengerTypes,
  Response,
  DeleteResponse
} from 'src/shared/services/appconfig/api.models';

// Re-export core appconfig API types
export type {
  Promocode,
  PromocodeInput,
  PromocodeUpdateInput,
  PassengerTypes,
  Response,
  DeleteResponse
};

// Simplified Query Variables (matches actual usage)
export interface PromotionsQueryVariables {
  airlinecode: string;
}

export interface CreatePromocodeVariables {
  airlinecode: string;
  input: PromocodeInput;
}

export interface UpdatePromocodeVariables {
  id: number;
  input: PromocodeUpdateInput;
}

export interface DeletePromocodeVariables {
  id: number;
}