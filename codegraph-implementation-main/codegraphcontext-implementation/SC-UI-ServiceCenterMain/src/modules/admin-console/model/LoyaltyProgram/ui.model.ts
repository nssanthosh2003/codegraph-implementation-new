/**
 * LoyaltyProgram UI Models - Complete Component Layer
 * 
 * Consolidated models for the LoyaltyProgram component.
 * Based on the actual LoyaltyProgram.tsx implementation.
 * Everything needed for this table component is included here.
 */

import type { BaseComponentProps, BaseLoadingStates, ValidationResult } from '../common.model';

// Main LoyaltyProgram Component Props (matches actual component)
export interface LoyaltyProgramProps extends BaseComponentProps {
  airlinecode: string;
}

// LoyaltyProgram Data Structure (matches actual component and API)
export interface LoyaltyProgramData {
  id: string; // Uses companycode as ID
  companycode: string;
  name: string;
  is_active: boolean;
  airline?: string;
  _dbData?: any; // Original database object reference
}

// Form Data for LoyaltyProgram Operations (matches actual component)
export interface LoyaltyProgramFormData {
  companycode: string;
  name: string;
  airlinecode: string;
  is_active: boolean;
}

// LoyaltyProgram State (matches actual component state)
export interface LoyaltyProgramState extends BaseLoadingStates {
  // Data states
  loyaltyPrograms: LoyaltyProgramData[];
  
  // UI states
  searchTerm: string;
  selectedLoyaltyProgram: LoyaltyProgramData | null;
  
  // Loading states for different operations
  loadingPrograms: boolean;
  savingProgram: boolean;
  deletingProgram: boolean;
  
  // Error states
  queryError: string | null;
}

// LoyaltyProgram Actions (matches actual component functionality)
export interface LoyaltyProgramActions {
  // CRUD operations
  createLoyaltyProgram: (data: LoyaltyProgramFormData) => Promise<void>;
  updateLoyaltyProgram: (existingData: LoyaltyProgramFormData, newData: LoyaltyProgramFormData) => Promise<void>;
  deleteLoyaltyProgram: (input: LoyaltyProgramFormData) => Promise<void>;
  
  // UI actions
  setSearchTerm: (term: string) => void;
  selectLoyaltyProgram: (program: LoyaltyProgramData | null) => void;
  
  // Data loading
  refetchLoyaltyPrograms: () => Promise<void>;
}

// Form Validation (matches actual usage)
export interface LoyaltyProgramValidation {
  validateCompanyCode: (code: string, existingCodes: string[], editingCode?: string) => ValidationResult;
  validateName: (name: string) => ValidationResult;
  validateForm: (data: LoyaltyProgramFormData, existingCodes: string[], editingCode?: string) => ValidationResult;
}

// Table Configuration (matches TravelConfigurationTable usage)
export interface LoyaltyProgramTableColumn {
  key: string;
  label: string;
  type?: 'text' | 'toggle';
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

// Hook Return Type (matches actual component usage)
export interface UseLoyaltyProgramReturn {
  // State
  state: LoyaltyProgramState;
  
  // Processed data
  filteredLoyaltyPrograms: LoyaltyProgramData[];
  tableColumns: LoyaltyProgramTableColumn[];
  
  // Actions
  actions: LoyaltyProgramActions;
  
  // Validation
  validation: LoyaltyProgramValidation;
  
  // Table handlers
  handleRowUpdate: (updatedRow: any) => Promise<void>;
  handleRowDelete: (rowData: any) => Promise<void>;
  handleRowCreate: (newRow: any) => Promise<void>;
  
  // Search
  handleSearch: (term: string) => void;
}

// Table Data Processing
export interface LoyaltyProgramTableData {
  processTableData: (programs: any[], searchTerm: string, airlinecode: string) => LoyaltyProgramData[];
  sortLoyaltyPrograms: (programs: LoyaltyProgramData[]) => LoyaltyProgramData[];
  filterLoyaltyPrograms: (programs: LoyaltyProgramData[], searchTerm: string) => LoyaltyProgramData[];
}

// Predefined Columns (matches component column definition)
export interface LoyaltyProgramColumns {
  companycode: LoyaltyProgramTableColumn;
  name: LoyaltyProgramTableColumn;
  is_active: LoyaltyProgramTableColumn;
}