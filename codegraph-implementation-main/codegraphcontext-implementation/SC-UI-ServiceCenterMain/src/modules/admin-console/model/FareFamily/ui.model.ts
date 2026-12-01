/**
 * FareFamily UI Models - Complete Component Layer
 * 
 * Consolidated models for the FareFamily component.
 * Based on the actual FareFamily.tsx implementation.
 * Everything needed for this table component is included here.
 */

import type { BaseComponentProps, BaseLoadingStates, ValidationResult } from '../common.model';

// Main FareFamily Component Props (matches actual component)
export interface FareFamilyProps extends BaseComponentProps {
  airlinecode: string;
}

// FareFamily Data Structure (matches actual component)
export interface FareFamilyData {
  id: string; // Uses code as ID
  code: string;
  name: string;
  cabintypecode: string;
  cabintypename: string;
  airline: string;
  _dbData?: any; // Original database object reference
}

// Form Data for FareFamily Operations (matches actual service)
export interface FareFamilyFormData {
  code: string;
  name: string;
  airlinecode: string;
  cabintypecode: string;
}

// Cabin Type Option (for dropdowns)
export interface CabinTypeOption {
  code: string;
  name: string;
}

// FareFamily State (matches actual component state)
export interface FareFamilyState extends BaseLoadingStates {
  // Data states
  fareFamilies: FareFamilyData[];
  cabinTypes: CabinTypeOption[];
  
  // UI states
  searchTerm: string;
  selectedFareFamily: FareFamilyData | null;
  
  // Loading states for different operations
  loadingFareFamilies: boolean;
  loadingCabinTypes: boolean;
  savingFareFamily: boolean;
  deletingFareFamily: boolean;
  
  // Error states
  fetchError: string | null;
}

// FareFamily Actions (matches actual component functionality)
export interface FareFamilyActions {
  // CRUD operations
  createFareFamily: (data: FareFamilyFormData) => Promise<void>;
  updateFareFamily: (existingData: any, newData: FareFamilyFormData) => Promise<void>;
  deleteFareFamily: (code: string, airlinecode: string) => Promise<void>;
  
  // UI actions
  setSearchTerm: (term: string) => void;
  selectFareFamily: (fareFamily: FareFamilyData | null) => void;
  
  // Data loading
  refetchFareFamilies: () => Promise<void>;
  loadCabinTypes: () => Promise<void>;
}

// Form Validation (matches actual usage)
export interface FareFamilyValidation {
  validateCode: (code: string, existingCodes: string[], editingCode?: string) => ValidationResult;
  validateName: (name: string) => ValidationResult;
  validateCabinType: (cabinTypeCode: string) => ValidationResult;
  validateForm: (data: FareFamilyFormData, existingCodes: string[], editingCode?: string) => ValidationResult;
}

// Table Configuration (matches TravelConfigurationTable usage)
export interface FareFamilyTableColumn {
  key: string;
  title: string;
  dataKey: keyof FareFamilyData;
  editable?: boolean;
  required?: boolean;
  type?: 'text' | 'select';
  options?: Array<{ value: string; label: string }>;
  cellRenderer?: React.ComponentType<any>;
}

// Hook Return Type (matches actual component usage)
export interface UseFareFamilyReturn {
  // State
  state: FareFamilyState;
  
  // Processed data
  filteredFareFamilies: FareFamilyData[];
  cabinTypeOptions: Array<{ value: string; label: string }>;
  tableColumns: FareFamilyTableColumn[];
  
  // Actions
  actions: FareFamilyActions;
  
  // Validation
  validation: FareFamilyValidation;
  
  // Table handlers
  handleRowUpdate: (updatedRow: any) => Promise<void>;
  handleRowDelete: (rowData: any) => Promise<void>;
  handleRowCreate: (newRow: any) => Promise<void>;
  
  // Search
  handleSearch: (term: string) => void;
}

// Table Data Processing (matches useFareFamilyTableData hook)
export interface FareFamilyTableData {
  processTableData: (fareFamilies: any[], searchTerm: string, airlinecode: string) => FareFamilyData[];
  sortFareFamilies: (fareFamilies: FareFamilyData[]) => FareFamilyData[];
  filterFareFamilies: (fareFamilies: FareFamilyData[], searchTerm: string) => FareFamilyData[];
}