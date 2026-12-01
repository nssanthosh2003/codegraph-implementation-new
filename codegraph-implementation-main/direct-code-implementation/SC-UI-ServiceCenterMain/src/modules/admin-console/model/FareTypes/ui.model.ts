/**
 * FareTypes UI Models - Complete Component Layer
 * 
 * Consolidated models for the FareTypes component.
 * Based on the actual FareTypes.tsx implementation.
 * Everything needed for this table component is included here.
 */

import type { BaseComponentProps, BaseLoadingStates, ValidationResult } from '../common.model';

// Main FareTypes Component Props (matches actual component)
export interface FareTypesProps extends BaseComponentProps {
  airlinecode: string;
}

// FareType Data Structure (matches actual component and API)
export interface FareTypeData {
  id: string; // Uses cffcode as ID
  cffcode: string;
  farename: string;
  countrycode: string;
  countryname?: string;
  ranking?: number;
  isactive: boolean;
  airline?: string;
  _dbData?: any; // Original database object reference
}

// Form Data for FareType Operations (matches actual component)
export interface FareTypeFormData {
  cffcode: string;
  farename: string;
  airlinecode: string;
  countrycode: string;
  ranking?: number;
  isactive: boolean;
}

// Country Option (for dropdowns - matches component usage)
export interface CountryOption {
  value: string; // countrycode
  label: string; // "Country Name (countrycode)" format
  countrycode?: string;
  countryname?: string;
}

// FareTypes State (matches actual component state)
export interface FareTypesState extends BaseLoadingStates {
  // Data states
  fareTypes: FareTypeData[];
  countries: CountryOption[];
  
  // UI states
  searchTerm: string;
  selectedFareType: FareTypeData | null;
  
  // File upload states
  uploadProgress: string | null;
  
  // Loading states for different operations
  loadingFareTypes: boolean;
  loadingCountries: boolean;
  savingFareType: boolean;
  deletingFareType: boolean;
  
  // Error states
  fetchError: string | null;
  countriesError: string | null;
}

// FareTypes Actions (matches actual component functionality)
export interface FareTypesActions {
  // CRUD operations
  createFareType: (data: FareTypeFormData) => Promise<void>;
  updateFareType: (existingData: FareTypeFormData, newData: FareTypeFormData) => Promise<void>;
  deleteFareType: (input: FareTypeFormData) => Promise<void>;
  
  // UI actions
  setSearchTerm: (term: string) => void;
  selectFareType: (fareType: FareTypeData | null) => void;
  
  // Data loading
  refetchFareTypes: () => Promise<void>;
  loadCountries: () => Promise<void>;
  
  // Excel operations
  exportToExcel: (data: FareTypeData[], filename: string) => void;
  importFromExcel: (file: File) => Promise<void>;
  setUploadProgress: (progress: string | null) => void;
}

// Form Validation (matches actual usage)
export interface FareTypesValidation {
  validateCFFCode: (code: string, existingCodes: string[], editingCode?: string) => ValidationResult;
  validateFareName: (name: string) => ValidationResult;
  validateCountryCode: (countryCode: string) => ValidationResult;
  validateForm: (data: FareTypeFormData, existingCodes: string[], editingCode?: string) => ValidationResult;
}

// Table Configuration (matches TravelConfigurationTable usage)
export interface FareTypesTableColumn {
  key: string;
  label: string;
  type?: 'text' | 'select' | 'toggle';
  searchable: boolean;
  filterable: boolean;
  width: string;
  editable: boolean;
  required: boolean;
  placeholder?: string;
  options?: Array<{ value: any; label: string }>;
  showToggleLabel?: boolean;
  filterRenderer?: React.ComponentType<any>;
}

// Add Row Placeholders (matches component usage)
export interface AddRowPlaceholders {
  cffcode: string;
  farename: string;
  countrycode: string;
  isactive: string;
}

// Hook Return Type (matches actual component usage)
export interface UseFareTypesReturn {
  // State
  state: FareTypesState;
  
  // Processed data
  filteredFareTypes: FareTypeData[];
  countryOptions: CountryOption[];
  tableColumns: FareTypesTableColumn[];
  addRowPlaceholders: AddRowPlaceholders;
  
  // Actions
  actions: FareTypesActions;
  
  // Validation
  validation: FareTypesValidation;
  
  // Table handlers
  handleRowUpdate: (updatedRow: any) => Promise<void>;
  handleRowDelete: (rowData: any) => Promise<void>;
  handleRowCreate: (newRow: any) => Promise<void>;
  
  // Search
  handleSearch: (term: string) => void;
  
  // File operations
  handleFileUpload: (file: File) => Promise<void>;
  handleExport: () => void;
  
  // Refs
  fileInputRef: React.RefObject<HTMLInputElement>;
}

// Table Data Processing
export interface FareTypesTableData {
  processTableData: (fareTypes: any[], searchTerm: string, airlinecode: string) => FareTypeData[];
  sortFareTypes: (fareTypes: FareTypeData[]) => FareTypeData[];
  filterFareTypes: (fareTypes: FareTypeData[], searchTerm: string) => FareTypeData[];
  prepareFareTypesForExport: (fareTypes: FareTypeData[]) => any[];
}

// Excel Operations
export interface FareTypesExcelOps {
  exportColumns: string[];
  validateExcelData: (data: any[]) => ValidationResult;
  processExcelImport: (data: any[], airlinecode: string) => FareTypeFormData[];
}