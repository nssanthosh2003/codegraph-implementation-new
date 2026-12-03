/**
 * Discounts UI Models - Complete Component Layer
 * 
 * Consolidated models for the Discounts component.
 * Based on the actual Discounts.tsx implementation.
 * Everything needed for this table component is included here.
 */

import type { BaseComponentProps, BaseLoadingStates, ValidationResult } from '../common.model';

// Main Discounts Component Props (matches actual component)
export interface DiscountsProps extends BaseComponentProps {
  airlinecode: string;
}

// Discount Data Structure (matches actual component and API)
export interface DiscountData {
  id: string; // Unique identifier (discountcode + passengertype combination)
  discountcode: string;
  name: string;
  description: string;
  passengertype: string; // Passenger type code
  startdate: string;
  enddate: string;
  isactive: boolean;
  _dbData?: any; // Original database object reference
}

// Form Data for Discount Operations (matches actual component)
export interface DiscountFormData {
  discountcode: string;
  name: string;
  description: string;
  passengertype: string; // Passenger type code
  startdate: string;
  enddate: string;
  isactive: boolean;
  airlinecode: string;
}

// Passenger Type Option (for dropdowns)
export interface PassengerTypeOption {
  value: string; // code
  label: string; // "Name (Code)" format
  code?: string;
  name?: string;
}

// Discounts State (matches actual component state)
export interface DiscountsState extends BaseLoadingStates {
  // Data states
  discounts: DiscountData[];
  passengerTypes: PassengerTypeOption[];
  
  // UI states
  searchTerm: string;
  selectedDiscount: DiscountData | null;
  
  // Loading states for different operations
  loadingDiscounts: boolean;
  loadingPassengerTypes: boolean;
  savingDiscount: boolean;
  deletingDiscount: boolean;
  
  // Error states
  queryError: string | null;
}

// Discounts Actions (matches actual component functionality)
export interface DiscountsActions {
  // CRUD operations
  createDiscount: (data: DiscountFormData) => Promise<void>;
  updateDiscount: (existingData: DiscountFormData, newData: DiscountFormData) => Promise<void>;
  deleteDiscount: (input: DiscountFormData) => Promise<void>;
  
  // UI actions
  setSearchTerm: (term: string) => void;
  selectDiscount: (discount: DiscountData | null) => void;
  
  // Data loading
  refetchDiscounts: () => Promise<void>;
  loadPassengerTypes: () => Promise<void>;
}

// Form Validation (matches actual usage)
export interface DiscountsValidation {
  validateDiscountCode: (code: string, existingCodes: string[], editingCode?: string) => ValidationResult;
  validateName: (name: string) => ValidationResult;
  validateDescription: (description: string) => ValidationResult;
  validatePassengerType: (code: string) => ValidationResult;
  validateDateRange: (startDate: string, endDate: string) => ValidationResult;
  validateForm: (data: DiscountFormData, existingCodes: string[], editingCode?: string) => ValidationResult;
}

// Table Configuration (matches TravelConfigurationTable usage)
export interface DiscountsTableColumn {
  key: string;
  label: string;
  type?: 'text' | 'select' | 'date' | 'toggle';
  searchable: boolean;
  filterable: boolean;
  width: string;
  editable: boolean;
  required: boolean;
  placeholder?: string;
  options?: PassengerTypeOption[];
  renderEditCell?: React.ComponentType<any>;
}

// Date Utilities (matches actual date handling)
export interface DiscountsDateUtils {
  convertDateToBackend: (date: string) => string;
  convertTimestampToDate: (timestamp: string | null) => string;
  formatDateForDisplay: (date: string) => string;
  validateDateFormat: (date: string) => boolean;
}

// Service Functions (matches actual service functions)
export interface DiscountsServiceFunctions {
  buildDiscountInput: (row: any, airlinecode: string) => DiscountFormData;
  buildExistingDiscountInput: (discount: any, airlinecode: string) => DiscountFormData;
  generateDiscountId: (discount: any) => string;
}

// Hook Return Type (matches actual component usage)
export interface UseDiscountsReturn {
  // State
  state: DiscountsState;
  
  // Processed data
  filteredDiscounts: DiscountData[];
  passengerTypeOptions: PassengerTypeOption[];
  tableColumns: DiscountsTableColumn[];
  
  // Actions
  actions: DiscountsActions;
  
  // Validation
  validation: DiscountsValidation;
  
  // Service functions
  serviceFunctions: DiscountsServiceFunctions;
  
  // Date utilities
  dateUtils: DiscountsDateUtils;
  
  // Table handlers
  handleRowUpdate: (updatedRow: any) => Promise<void>;
  handleRowDelete: (rowData: any) => Promise<void>;
  handleRowCreate: (newRow: any) => Promise<void>;
  
  // Search
  handleSearch: (term: string) => void;
}

// Table Data Processing (matches useDiscountsTableData hook)
export interface DiscountsTableData {
  processTableData: (discountCodes: any[], searchTerm: string) => DiscountData[];
  sortDiscounts: (discounts: DiscountData[]) => DiscountData[];
  filterDiscounts: (discounts: DiscountData[], searchTerm: string) => DiscountData[];
}

// Predefined Columns (matches component column definition)
export interface DiscountsColumns {
  discountcode: DiscountsTableColumn;
  name: DiscountsTableColumn;
  description: DiscountsTableColumn;
  passengertype: DiscountsTableColumn;
  startdate: DiscountsTableColumn;
  enddate: DiscountsTableColumn;
  isactive: DiscountsTableColumn;
}