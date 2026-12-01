/**
 * SKUMapping UI Models - Complete Component Layer
 * 
 * Consolidated models for the SKUMapping component.
 * Based on the actual SKUMapping.tsx implementation.
 * Everything needed for this complex hierarchical table component is included here.
 */

import type { BaseComponentProps, BaseLoadingStates, ValidationResult } from '../common.model';

// Main SKUMapping Component Props (matches actual component)
export interface SKUMappingProps extends BaseComponentProps {
  airlinecode: string;
  width?: string | number;
  height?: string | number;
}

// SKU Mapping Data Structure (matches actual component transformation)
export interface SKUMappingData {
  id: number; // Original ID from API
  code: string; // SKU code
  description: string; // SKU description
  sku_type: string; // Flattened type name (from sku_category.sku_type.name)
  sku_category: string; // Flattened category name (from sku_category.name)
  capping: number; // Capping limit
  ranking: number; // Display order ranking
  level: 'Bound' | 'Flight'; // Service level
  is_enabled: boolean; // Converted from 'Y'/'N' to boolean
  is_quick_action: boolean; // Converted from 'Y'/'N' to boolean
  sku_category_id?: number; // Original category ID
  created_at?: string;
  created_by?: string;
  updated_at?: string;
  applicable_ptc?: any[]; // Applicable passenger type codes
}

// SKU Type Data Structure (matches component usage)
export interface SKUTypeData {
  id?: number;
  name: string; // Display name
  capping?: number; // Type-level capping
}

// SKU Category Data Structure (matches component usage)
export interface SKUCategoryData {
  id?: number;
  name: string; // Display name
  ranking?: number;
  skuTypeName: string; // Parent type name (backend uses this field)
  sku_type_id?: number;
}

// Hierarchy Configuration (matches LocationTable pattern)
export interface SKUMappingHierarchyConfig {
  parent: 'sku_type';
  child: 'sku_category';
}

// Dropdown Options (matches component logic)
export interface SKUTypeOption {
  value: string;
  label: string;
}

export interface SKUCategoryOption {
  value: string;
  label: string;
  parentValue: string; // Maps to skuTypeName
}

// Form Data for Operations (matches actual component)
export interface SKUMappingFormData {
  code: string;
  description: string;
  sku_type: string; // UI field
  sku_category: string; // UI field
  capping: number;
  ranking: number;
  level: 'Bound' | 'Flight';
  is_enabled: boolean;
  is_quick_action: boolean;
}

// Update Data Structure (matches actual mutation)
export interface SKUMappingUpdateData {
  id?: number;
  sku_category_id?: number;
  code: string;
  newCode?: string;
  description?: string;
  is_quick_action?: 'Y' | 'N'; // Backend expects Y/N
  is_enabled?: 'Y' | 'N'; // Backend expects Y/N
  ranking?: number;
  capping?: number;
  level?: 'Bound' | 'Flight';
  categoryName?: string; // For category association
}

// SKUMapping State (matches actual component state)
export interface SKUMappingState extends BaseLoadingStates {
  // Data states
  skuMappingData: SKUMappingData[];
  skuTypes: SKUTypeData[];
  skuCategories: SKUCategoryData[];
  
  // Search and filter
  searchTerm: string;
  filteredData: SKUMappingData[];
  
  // Selected items
  selectedSku: SKUMappingData | null;
  
  // Loading states for different operations
  loadingServicesMapping: boolean;
  loadingSkuTypes: boolean;
  loadingSkuCategories: boolean;
  savingSku: boolean;
  creating: boolean;
  
  // Upload functionality
  uploadProgress: string | null;
  
  // Error states
  queryError: string | null;
  updateError: string | null;
  uploadError: string | null;
  
  // Hierarchical data
  hierarchyData: any; // For new item creation
  options: {
    sku_type: SKUTypeOption[];
    sku_category: SKUCategoryOption[];
  };
}

// SKUMapping Actions (matches actual component functionality)
export interface SKUMappingActions {
  // Primary operations
  createSku: (skuDetails: any[]) => Promise<void>;
  updateSku: (id: string, row: any) => Promise<void>;
  deleteSku: (id: string) => Promise<void>;
  
  // SKU Type operations (for Add New functionality)
  createSkuType: (typeData: SKUTypeData) => Promise<void>;
  
  // SKU Category operations (for Add New functionality)
  createSkuCategory: (categoryData: any) => Promise<void>;
  
  // Data refresh
  refetchServicesMapping: () => Promise<void>;
  refetchSkuTypes: () => Promise<void>;
  refetchSkuCategories: () => Promise<void>;
  
  // Search and UI
  setSearchTerm: (term: string) => void;
  selectSku: (sku: SKUMappingData | null) => void;
  
  // File upload (Excel functionality)
  handleFileUpload: (file: File) => Promise<void>;
  
  // Hierarchy management (like LocationTable)
  updateHierarchyData: (field: string, value: string) => void;
}

// Form Validation (matches actual usage)
export interface SKUMappingValidation {
  validateCode: (code: string) => ValidationResult;
  validateDescription: (description: string) => ValidationResult;
  validateCapping: (capping: number) => ValidationResult;
  validateRanking: (ranking: number) => ValidationResult;
  validateLevel: (level: string) => ValidationResult;
  validateHierarchy: (skuType: string, skuCategory: string) => ValidationResult;
  validateRow: (row: SKUMappingData) => ValidationResult;
}

// Table Configuration (matches TravelConfigurationTable usage)
export interface SKUMappingTableColumn {
  key: string;
  label: string;
  type?: 'text' | 'select' | 'number' | 'toggle';
  searchable: boolean;
  filterable: boolean;
  width: string;
  editable: boolean;
  required: boolean;
  options?: any[];
  displayKey?: string;
  cellRenderer?: any; // For custom renderers like trimOnEditCellRenderer
}

// Data Transformation (matches actual component logic)
export interface SKUMappingTransform {
  transformApiToTableData: (skusData: any[]) => SKUMappingData[];
  transformRowToUpdateInput: (id: string, row: any) => SKUMappingUpdateData;
  transformFormToCreateInput: (formData: SKUMappingFormData, categoryData: SKUCategoryData[]) => any;
  transformBooleanToYN: (value: boolean) => 'Y' | 'N';
  transformYNToBoolean: (value: string) => boolean;
}

// Upload Functionality (matches Excel upload feature)
export interface SKUMappingUpload {
  supportedFormats: string[];
  maxFileSize: number;
  validateFile: (file: File) => ValidationResult;
  parseExcelData: (file: File) => Promise<SKUMappingFormData[]>;
  processBulkUpload: (data: SKUMappingFormData[]) => Promise<void>;
}

// Hook Return Type (matches actual component usage)
export interface UseSKUMappingReturn {
  // State
  state: SKUMappingState;
  
  // Processed data
  tableColumns: SKUMappingTableColumn[];
  
  // Actions
  actions: SKUMappingActions;
  
  // Validation
  validation: SKUMappingValidation;
  
  // Transform utilities
  transform: SKUMappingTransform;
  
  // Upload functionality
  upload: SKUMappingUpload;
  
  // Table handlers
  handleSaveRow: (id: string, row: any) => Promise<void>;
  handleDeleteRow: (id: string) => Promise<void>;
  handleAddRow: () => Promise<void>;
  
  // Hierarchical handlers (like LocationTable)
  handleParentChange: (parentValue: string, childField: string) => void;
}

// Predefined Columns (matches component column definition)
export interface SKUMappingColumns {
  code: SKUMappingTableColumn;
  description: SKUMappingTableColumn;
  sku_type: SKUMappingTableColumn;
  sku_category: SKUMappingTableColumn;
  capping: SKUMappingTableColumn;
  ranking: SKUMappingTableColumn;
  level: SKUMappingTableColumn;
  is_enabled: SKUMappingTableColumn;
  is_quick_action: SKUMappingTableColumn;
}

// Level Options (matches component definition)
export interface SKUMappingLevelOptions {
  bound: { value: 'Bound'; label: 'Bound' };
  flight: { value: 'Flight'; label: 'Flight' };
}

// Hierarchy Configuration Constants (matches LocationTable pattern)
export interface SKUMappingHierarchyConstants {
  hierarchyConfig: SKUMappingHierarchyConfig[];
  hierarchicalFields: string[];
  parentChildMapping: {
    sku_type: 'sku_category';
  };
}