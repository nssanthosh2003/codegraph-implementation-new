/**
 * Promotions UI Models - Complete Component Layer
 * 
 * Consolidated models for the Promotions component.
 * Based on the actual Promotions.tsx implementation.
 * Everything needed for this table component is included here.
 */

import type { BaseComponentProps, BaseLoadingStates, ValidationResult } from '../common.model';

// Main Promotions Component Props (matches actual component)
export interface PromotionsProps extends BaseComponentProps {
  airlinecode: string;
}

// Promotion Data Structure (matches actual component and API)
export interface PromotionData {
  id: string; // Unique identifier (code + passengertypes combination)
  code: string;
  name: string;
  description: string;
  passengertypes: string; // Passenger type code
  startdate: string;
  enddate: string;
  isactive: boolean;
  created_at?: string;
  created_by?: string;
  updated_at?: string;
  _dbData?: any; // Original database object reference
}

// Form Data for Promotion Operations (matches actual component)
export interface PromotionFormData {
  code: string;
  name: string;
  description: string;
  passengertypes: string; // Passenger type code
  startdate: string;
  enddate: string;
  isactive: boolean;
  created_by?: string;
}

// Promotion Update Data (matches PromocodeUpdateInput)
export interface PromotionUpdateData {
  name: string;
  description: string;
  passengertypes?: string;
  startdate: string;
  enddate: string;
  isactive: boolean;
}

// Passenger Type Option (for dropdowns)
export interface PassengerTypeOption {
  value: string; // code
  label: string; // "Name (Code)" format
  code?: string;
  name?: string;
}

// Promotions State (matches actual component state)
export interface PromotionsState extends BaseLoadingStates {
  // Data states
  promotions: PromotionData[];
  passengerTypes: PassengerTypeOption[];
  passengerTypeMapping: Record<string, string>; // code -> name mapping
  
  // UI states
  searchTerm: string;
  selectedPromotion: PromotionData | null;
  
  // Loading states for different operations
  loadingPromotions: boolean;
  loadingPassengerTypes: boolean;
  savingPromotion: boolean;
  deletingPromotion: boolean;
  
  // Error states
  queryError: string | null;
}

// Promotions Actions (matches actual component functionality)
export interface PromotionsActions {
  // CRUD operations
  createPromotion: (data: PromotionFormData, airlinecode: string) => Promise<void>;
  updatePromotion: (id: number, data: PromotionUpdateData) => Promise<void>;
  deletePromotion: (id: number) => Promise<void>;
  
  // UI actions
  setSearchTerm: (term: string) => void;
  selectPromotion: (promotion: PromotionData | null) => void;
  
  // Data loading
  refetchPromotions: () => Promise<void>;
  loadPassengerTypes: () => Promise<void>;
}

// Form Validation (matches actual usage)
export interface PromotionsValidation {
  validateCode: (code: string, existingCodes: string[], editingCode?: string) => ValidationResult;
  validateName: (name: string) => ValidationResult;
  validateDescription: (description: string) => ValidationResult;
  validatePassengerType: (code: string) => ValidationResult;
  validateDateRange: (startDate: string, endDate: string) => ValidationResult;
  validateForm: (data: PromotionFormData, existingCodes: string[], editingCode?: string) => ValidationResult;
}

// Table Configuration (matches TravelConfigurationTable usage)
export interface PromotionsTableColumn {
  key: string;
  label: string;
  type?: 'text' | 'select' | 'date' | 'toggle';
  searchable: boolean;
  filterable: boolean;
  width: string;
  editable: boolean;
  required: boolean;
  options?: PassengerTypeOption[];
  renderEditCell?: React.ComponentType<any>;
  placeholder?: string;
}

// Date Utilities (matches actual date handling)
export interface PromotionsDateUtils {
  convertDateToBackend: (date: string) => string;
  convertTimestampToDate: (timestamp: string | null) => string;
  formatDateForDisplay: (date: string) => string;
  validateDateFormat: (date: string) => boolean;
}

// Service Functions (matches actual service functions)
export interface PromotionsServiceFunctions {
  buildPromocodeInput: (row: any, airlinecode: string) => PromotionFormData;
  buildPromocodeUpdateInput: (row: any) => PromotionUpdateData;
  buildExistingPromocodeInput: (promocode: any) => any;
  findExistingPromocode: (promocodes: any[], id: string) => any | undefined;
  generatePromocodeId: (promocode: any) => string;
}

// Hook Return Type (matches actual component usage)
export interface UsePromotionsReturn {
  // State
  state: PromotionsState;
  
  // Processed data
  filteredPromotions: PromotionData[];
  passengerTypeOptions: PassengerTypeOption[];
  tableColumns: PromotionsTableColumn[];
  
  // Actions
  actions: PromotionsActions;
  
  // Validation
  validation: PromotionsValidation;
  
  // Service functions
  serviceFunctions: PromotionsServiceFunctions;
  
  // Date utilities
  dateUtils: PromotionsDateUtils;
  
  // Table handlers
  handleRowUpdate: (updatedRow: any) => Promise<void>;
  handleRowDelete: (rowData: any) => Promise<void>;
  handleRowCreate: (newRow: any) => Promise<void>;
  
  // Search
  handleSearch: (term: string) => void;
}

// Table Data Processing (matches usePromotionsTableData hook)
export interface PromotionsTableData {
  processTableData: (promocodes: any[], searchTerm: string) => {
    tableData: PromotionData[];
    passengerTypeMapping: Record<string, string>;
  };
  sortPromotions: (promotions: PromotionData[]) => PromotionData[];
  filterPromotions: (promotions: PromotionData[], searchTerm: string) => PromotionData[];
}

// Predefined Columns (matches component column definition)
export interface PromotionsColumns {
  code: PromotionsTableColumn;
  name: PromotionsTableColumn;
  description: PromotionsTableColumn;
  passengertypes: PromotionsTableColumn;
  startdate: PromotionsTableColumn;
  enddate: PromotionsTableColumn;
  isactive: PromotionsTableColumn;
}