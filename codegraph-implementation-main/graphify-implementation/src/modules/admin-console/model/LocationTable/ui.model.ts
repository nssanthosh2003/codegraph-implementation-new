/**
 * LocationTable UI Models - Complete Component Layer
 * 
 * Consolidated models for the LocationTable component.
 * Based on the actual LocationTable.tsx implementation for Airport management.
 * Everything needed for this simple form component is included here.
 */

import type { BaseComponentProps, BaseLoadingStates, ValidationResult } from '../common.model';

// Main LocationTable Component Props (matches actual component)
export interface LocationTableProps extends BaseComponentProps {
  airlinecode: string;
}

// Country Selection (matches actual component structure)
export interface CountryOption {
  code: string;
  name: string;
}

// City Selection (hierarchical under country)
export interface CityOption {
  code: string;
  name: string;
  countrycode: string;
}

// Airport Data (main focus of the component)
export interface AirportData {
  code: string;
  name: string;
  citycode: string;
  countrycode: string;
  timezone?: string;
  isActive: boolean;
}

// Form Data for Airport Operations
export interface AirportFormData {
  code: string;
  name: string;
  citycode: string;
  timezone?: string;
  isActive: boolean;
}

// LocationTable State (matches actual component state)
export interface LocationTableState extends BaseLoadingStates {
  // Selection states
  selectedCountry: string;
  selectedCity: string;
  
  // Data states
  countries: CountryOption[];
  cities: CityOption[];
  airports: AirportData[];
  
  // UI states
  showAddForm: boolean;
  editingAirport: AirportData | null;
  searchQuery: string;
  
  // Loading states for different operations
  loadingCountries: boolean;
  loadingCities: boolean;
  loadingAirports: boolean;
  savingAirport: boolean;
  deletingAirport: boolean;
}

// LocationTable Actions (matches actual component functionality)
export interface LocationTableActions {
  // Selection actions
  selectCountry: (countryCode: string) => void;
  selectCity: (cityCode: string) => void;
  
  // Airport CRUD actions
  addAirport: (airportData: AirportFormData) => Promise<void>;
  updateAirport: (code: string, airportData: Partial<AirportFormData>) => Promise<void>;
  deleteAirport: (code: string) => Promise<void>;
  
  // UI actions
  showAddAirportForm: () => void;
  hideAddAirportForm: () => void;
  editAirport: (airport: AirportData) => void;
  cancelEdit: () => void;
  searchAirports: (query: string) => void;
  
  // Data loading actions
  loadCountries: () => Promise<void>;
  loadCities: (countryCode: string) => Promise<void>;
  loadAirports: (cityCode: string) => Promise<void>;
  refreshData: () => Promise<void>;
}

// Form Validation (simplified for actual usage)
export interface LocationTableValidation {
  validateAirportCode: (code: string) => ValidationResult;
  validateAirportName: (name: string) => ValidationResult;
  validateForm: (data: AirportFormData) => ValidationResult;
}

// Hook Return Type (matches actual component usage)
export interface UseLocationTableReturn {
  // State
  state: LocationTableState;
  
  // Available options
  countryOptions: CountryOption[];
  cityOptions: CityOption[];
  filteredAirports: AirportData[];
  
  // Current selections
  selectedCountry: CountryOption | null;
  selectedCity: CityOption | null;
  
  // Actions
  actions: LocationTableActions;
  
  // Validation
  validation: LocationTableValidation;
  
  // Form state
  isFormValid: boolean;
  formErrors: Record<string, string>;
}

// Simple Table/List Display Props (since this is just a list, not a complex table)
export interface AirportListProps {
  airports: AirportData[];
  onEdit: (airport: AirportData) => void;
  onDelete: (airportCode: string) => void;
  searchQuery: string;
  loading: boolean;
}

// Simple Sort Options (no complex table needed)
export type AirportSort = {
  field: 'name' | 'code';
  direction: 'asc' | 'desc';
};

// Hierarchical Options for Dropdowns (matches actual implementation)
export interface CountryOption {
  value: string; // countrycode
  label: string; // "CountryName (CODE)"
}

export interface CityOption {
  value: string; // citycode
  label: string; // "CityName (CODE)"
  parentValue: string; // countrycode for hierarchy
}

export interface AirportOption {
  value: string; // airportcode
  label: string; // "AirportName (CODE)"
  parentValue: string; // citycode for hierarchy
}

// Column Configuration (matches actual component structure)
export interface LocationTableColumn {
  key: string;
  label: string;
  searchable?: boolean;
  filterable?: boolean;
  width?: string;
  editable?: boolean;
  required?: boolean;
  type?: 'text' | 'select' | 'toggle';
  options?: Array<{ value: any; label: string }>;
  cellRenderer?: (props: { value: any }) => React.ReactNode;
  renderEditCell?: (value: any, onChange: (value: any) => void) => React.ReactNode;
  filterRenderer?: (props: { value: any; onChange: (value: any) => void }) => React.ReactNode;
}

// LocationTable State (matches actual component)
export interface LocationTableState extends BaseLoadingStates {
  searchTerm: string;
  uploadProgress: string | null;
  tableData: AirportTableData[];
  countries: CountryOption[];
  cities: CityOption[];
  airports: AirportOption[];
  hierarchyData: Record<string, any>;
}

// Add Row Placeholders (matches actual component)
export interface AddRowPlaceholders {
  airportcode: string;
  airportname: string;
  citycode: string;
  countrycode: string;
}

// Upload/Import functionality (matches actual component)
export interface UploadConfig {
  acceptedTypes: string[];
  maxFileSize: number;
  onProgress: (progress: string) => void;
  onComplete: () => void;
  onError: (error: string) => void;
}

// Form Data for Save Operations (matches actual component save logic)
export interface SaveRowData {
  airportcode: string;
  airportname: string;
  citycode: string;
  cityname?: string;
  countrycode: string;
  countryname?: string;
  isactive?: boolean;
}

// Hierarchy Configuration (matches actual component)
export interface HierarchyConfig {
  parent: string;
  child: string;
}

// Actions Interface (matches actual component functionality)
export interface LocationTableActions {
  handleSaveRow: (id: string, row: SaveRowData, hierarchyData?: any) => Promise<void>;
  handleDeleteRow: (id: string) => Promise<void>;
  handleSearch: (term: string) => void;
  handleUpload: (file: File) => Promise<void>;
  handleExport: () => Promise<void>;
  refetchAllData: () => void;
}

// Validation (simplified to match actual usage)
export interface LocationValidation {
  validateAirportCode: (code: string) => ValidationResult;
  validateAirportName: (name: string) => ValidationResult;
  validateRequiredFields: (data: SaveRowData) => ValidationResult;
}

// Hook Return Type (matches actual component structure)
export interface UseLocationTableReturn {
  // State
  state: LocationTableState;
  
  // Configuration
  columns: LocationTableColumn[];
  hierarchyConfig: HierarchyConfig[];
  hierarchicalFields: string[];
  addRowPlaceholders: AddRowPlaceholders;
  
  // Actions
  actions: LocationTableActions;
  
  // Validation
  validation: LocationValidation;
  
  // Loading states
  loading: boolean;
  
  // File operations
  fileInputRef: React.RefObject<HTMLInputElement>;
}