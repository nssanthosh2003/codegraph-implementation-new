// types.ts for SKU, SKU Category, and SKU Type - Hierarchical relationship

// Dropdown types
export interface SkuTypeDropdown {
  id?: number;
  name: string;
  capping?: number;
}

export interface SkuCategoryDropdown {
  name: string;
  skuTypeName: string;
  ranking?: number;
}

export interface ServicesDropDown {
  skuTypes: SkuTypeDropdown[];
  skuCategories: SkuCategoryDropdown[];
}

// Response types
export interface SkuTypeResponse {
  id?: number;
  name?: string;
  capping?: number;
}

export interface SkuCategoryResponse {
  id?: number;
  name?: string;
  ranking?: number;
  sku_type_id?: number;
  sku_type?: {
    id?: number;
    name?: string;
    capping?: number;
  };
}

export interface SkuResponse {
  id?: number;
  code?: string;
  description?: string;
  is_quick_action?: string;
  is_enabled?: string;
  ranking?: number;
  capping?: number;
  level?: string;
  sku_category_id?: number;
  sku_category?: {
    id?: number;
    name?: string;
    ranking?: number;
    sku_type?: {
      name?: string;
      capping?: number;
    };
  };
}

// Input types for mutations
export interface SkuTypeInput {
  id?: number;
  oldName?: string;
  newName?: string;
  name?: string;
  capping?: number;
}

export interface SkuCategoryDetailsInput {
  id?: number;
  name: string;
  ranking?: number;
  sku_type_id?: number;
  skuTypeId?: number;
}

export interface SkuCategoryInput {
  skuType: string; // Type name to link with
  skuCategories: SkuCategoryDetailsInput[];
}

export interface SkuCategoryUpdateInput {
  name: string; // Current category name
  newName?: string;
  ranking?: number;
  skuType?: string; // New type name if changing
}

export interface SkuDetailsInput {
  code: string;
  description?: string;
  is_quick_action?: string;
  is_enabled?: string;
  ranking?: number;
  capping?: number;
  level?: string;
  sku_category_id?: number;
}

export interface SKUInput {
  skuCategory: string; // Category name to link with
  skuDetails: SkuDetailsInput[];
}

export interface SKUUpdateInput {
  code: string; // Current SKU code
  newCode?: string;
  description?: string;
  is_quick_action?: string;
  is_enabled?: string;
  ranking?: number;
  capping?: number;
  level?: string;
  categoryName?: string; // New category name if changing
}

export interface SKUDeleteInput {
  input: string[];
}

// Error types
export interface ServiceError {
  message: string;
  type: 'VALIDATION_ERROR' | 'RECORD_NOT_FOUND' | 'DB_CONNECTION_ERROR' | 'INTERNAL_SERVER_ERROR';
  statusCode: number;
}

// Operation result types
export interface OperationResult<T> {
  success: boolean;
  data?: T;
  error?: ServiceError;
}

// Hierarchical creation types
export interface CreateServiceHierarchyInput {
  skuType: {
    name: string;
    capping?: number;
  };
  skuCategory: {
    name: string;
    ranking?: number;
  };
  skuDetails: SkuDetailsInput[];
}