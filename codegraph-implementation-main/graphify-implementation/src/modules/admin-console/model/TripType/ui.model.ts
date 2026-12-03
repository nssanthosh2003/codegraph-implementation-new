/**
 * TripType UI Models - Complete Component Layer
 * 
 * Consolidated models for the TripType component.
 * Based on the actual TripType.tsx implementation.
 * Everything needed for this table component is included here.
 */

import type { BaseComponentProps, BaseLoadingStates, ValidationResult } from '../common.model';

// Main TripType Component Props (matches actual component)
export interface TripTypeProps extends BaseComponentProps {
  airlinecode: string;
}

// TripType Data Structure (matches actual component and API)
export interface TripTypeData {
  id: string; // Uses code as ID
  code: string;
  name: string;
  isactive: boolean; // UI field name
  is_active?: boolean; // API field name
  airline: string;
  _dbData?: any; // Original database object reference
}

// Form Data for TripType Operations (matches actual component)
export interface TripTypeFormData {
  code: string;
  name: string;
  airlinecode: string;
  is_active: boolean; // API format
}

// TripType State (matches actual component state)
export interface TripTypeState extends BaseLoadingStates {
  // Data states
  tripTypes: TripTypeData[];
  
  // UI states
  searchTerm: string;
  selectedTripType: TripTypeData | null;
  
  // Loading states for different operations
  loadingTripTypes: boolean;
  savingTripType: boolean;
  deletingTripType: boolean;
  
  // Error states
  fetchError: string | null;
}

// TripType Actions (matches actual component functionality)
export interface TripTypeActions {
  // CRUD operations
  createTripType: (data: TripTypeFormData) => Promise<void>;
  updateTripType: (existingData: TripTypeFormData, newData: TripTypeFormData) => Promise<void>;
  deleteTripType: (input: TripTypeFormData) => Promise<void>;
  
  // UI actions
  setSearchTerm: (term: string) => void;
  selectTripType: (tripType: TripTypeData | null) => void;
  
  // Data loading
  refetchTripTypes: () => Promise<void>;
}

// Form Validation (matches actual usage)
export interface TripTypeValidation {
  validateCode: (code: string, existingCodes: string[], editingCode?: string) => ValidationResult;
  validateName: (name: string) => ValidationResult;
  validateForm: (data: TripTypeFormData, existingCodes: string[], editingCode?: string) => ValidationResult;
}

// Table Configuration (matches TravelConfigurationTable usage)
export interface TripTypeTableColumn {
  key: string;
  label: string;
  type?: 'text' | 'toggle';
  searchable: boolean;
  filterable: boolean;
  width: string;
  editable: boolean;
  required: boolean;
  cellRenderer?: React.ComponentType<any>;
  showToggleLabel?: boolean;
  options?: Array<{ value: any; label: string }>;
  filterRenderer?: React.ComponentType<any>;
}

// Custom Cell Renderer Props (matches trim renderer)
export interface TrimCellRendererProps {
  value: string;
  onChange: (value: string) => void;
}

// Hook Return Type (matches actual component usage)
export interface UseTripTypeReturn {
  // State
  state: TripTypeState;
  
  // Processed data
  filteredTripTypes: TripTypeData[];
  tableColumns: TripTypeTableColumn[];
  
  // Actions
  actions: TripTypeActions;
  
  // Validation
  validation: TripTypeValidation;
  
  // Table handlers
  handleRowUpdate: (updatedRow: any) => Promise<void>;
  handleRowDelete: (rowData: any) => Promise<void>;
  handleRowCreate: (newRow: any) => Promise<void>;
  
  // Search
  handleSearch: (term: string) => void;
  
  // Utility functions
  buildTripTypeInput: (row: any, airlinecode: string) => TripTypeFormData;
}

// Table Data Processing (matches useTripTypeTableData hook)
export interface TripTypeTableData {
  processTableData: (tripTypes: any[], searchTerm: string, airlinecode: string) => TripTypeData[];
  sortTripTypes: (tripTypes: TripTypeData[]) => TripTypeData[];
  filterTripTypes: (tripTypes: TripTypeData[], searchTerm: string) => TripTypeData[];
}

// Predefined Columns (matches component column definition)
export interface TripTypeColumns {
  code: TripTypeTableColumn;
  name: TripTypeTableColumn;
  isactive: TripTypeTableColumn;
}

// Input Builder Function Type (matches component function)
export interface TripTypeInputBuilder {
  (row: any, airlinecode: string): TripTypeFormData;
}