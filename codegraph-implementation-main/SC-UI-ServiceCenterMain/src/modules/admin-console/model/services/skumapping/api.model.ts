/**
 * SKUMapping API Models - Service Layer
 * 
 * Simplified API models that import from appconfig.
 * Aligned with actual SKUMapping component usage.
 */

import type {
  // SKU Mapping (Service Mapping) types
  GetSkuResponse,
  SkuInput,
  SkuDetailInput,
  SkuUpdateInput,
  SkuResponse,
  
  // SKU Type types
  SkuType,
  SkuTypeInput,
  SkuTypeResponse,
  
  // SKU Category types
  Sku_Category,
  SkuCategoryInput,
  SkuCategoryDetailsInput,
  SkuCategoryUpdateInput,
  SkucategoryResponse,
  
  // Common response types
  Response,
  DeleteResponse
} from 'src/shared/services/appconfig/api.models';

// Re-export core appconfig API types
export type {
  GetSkuResponse,
  SkuInput,
  SkuDetailInput,
  SkuUpdateInput,
  SkuResponse,
  SkuType,
  SkuTypeInput,
  SkuTypeResponse,
  Sku_Category,
  SkuCategoryInput,
  SkuCategoryDetailsInput,
  SkuCategoryUpdateInput,
  SkucategoryResponse,
  Response,
  DeleteResponse
};

// Simplified Query Variables (matches actual usage)
export interface SKUMappingQueryVariables {
  airlinecode: string;
}

// SKU Operations
export interface CreateSkuVariables {
  input: SkuInput;
}

export interface UpdateSkuVariables {
  input: SkuUpdateInput;
}

export interface DeleteSkuVariables {
  code: string;
  skuCategory: string;
}

// SKU Type Operations  
export interface CreateSkuTypeVariables {
  input: SkuTypeInput;
}

export interface UpdateSkuTypeVariables {
  input: SkuTypeInput;
}

export interface DeleteSkuTypeVariables {
  name: string;
}

// SKU Category Operations
export interface CreateSkuCategoryVariables {
  input: SkuCategoryInput;
}

export interface UpdateSkuCategoryVariables {
  input: SkuCategoryUpdateInput;
}

export interface DeleteSkuCategoryVariables {
  name: string;
  skuType: string;
}