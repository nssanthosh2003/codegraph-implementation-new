/**
 * Common model interfaces and types shared across admin console components
 * Centralizes reusable patterns to eliminate duplication across all 10 admin console sections
 */

// Base Properties for All Components (used by ALL components)
export interface BaseComponentProps {
  className?: string;
  loading?: boolean;
  error?: string | null;
  readonly?: boolean;
  airlinecode?: string; // Common prop across all admin components
  width?: string | number;
  height?: string | number;
}

// Standard Loading States (used by ALL components)
export interface BaseLoadingStates {
  isLoading: boolean;
  isSubmitting: boolean;
  isDeleting: boolean;
  error: string | null;
  // Additional loading states used across components
  creating?: boolean;
  updating?: boolean;
  fetching?: boolean;
}

// CRUD Actions Pattern (used by table-based components)
export interface BaseCRUDActions<T, CreateData = Partial<T>, UpdateData = Partial<T>> {
  create: (data: CreateData) => Promise<void>;
  update: (id: string, data: UpdateData) => Promise<void>;
  delete: (id: string) => Promise<void>;
  refresh: () => Promise<void>;
  refetch?: () => Promise<void>; // Alternative naming used in some components
}

// Enhanced Table Column Configuration (aligned with actual component usage)
export interface BaseTableColumn<T = any> {
  key: keyof T | string;
  label: string;
  type?: 'text' | 'select' | 'number' | 'toggle' | 'date' | 'multiselect'; // Extended types
  searchable: boolean; // Required in actual usage
  filterable: boolean; // Required in actual usage
  width: string; // Required and specific format in actual usage
  editable: boolean; // Required in actual usage  
  required: boolean; // Required in actual usage
  // Optional configuration used across components
  sortable?: boolean;
  align?: 'left' | 'center' | 'right';
  placeholder?: string;
  options?: Array<{ value: any; label: string; parentValue?: string }>; // For dropdowns
  displayKey?: string;
  cellRenderer?: any; // For custom cell renderers
  showToggleLabel?: boolean; // For toggle columns
}

// Validation Result Pattern (used by ALL components)
export interface ValidationResult {
  isValid: boolean;
  errors: Record<string, string>;
}

// Form Field Configuration (enhanced from actual usage)
export interface BaseFieldConfig {
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
  helperText?: string;
  validation?: (value: any) => string | null;
  options?: Array<{ value: any; label: string }>;
  type?: 'text' | 'number' | 'select' | 'toggle' | 'date' | 'color';
}

// Dropdown Option Structure (common pattern across hierarchical components)
export interface BaseDropdownOption {
  value: string;
  label: string;
  parentValue?: string; // For hierarchical dropdowns (LocationTable, SKUMapping)
}

// Hierarchy Configuration (used by LocationTable, SKUMapping)
export interface BaseHierarchyConfig {
  parent: string;
  child: string;
}

// Data Transformation Pattern (used across components)
export interface BaseDataTransform<ApiType, UIType, FormType = UIType> {
  transformApiToTableData: (apiData: ApiType[]) => UIType[];
  transformRowToUpdateInput: (id: string, row: any) => any;
  transformFormToCreateInput?: (formData: FormType) => any;
  transformUIToForm?: (uiData: UIType) => FormType;
}

// Hook Return Type Pattern (common structure across all components)
export interface BaseHookReturn<StateType, ActionsType, ColumnsType = BaseTableColumn> {
  state: StateType;
  tableColumns: ColumnsType[];
  actions: ActionsType;
  validation: any; // Component-specific validation interface
  transform?: any; // Component-specific transform interface
  handleSaveRow?: (id: string, row: any) => Promise<void>;
  handleDeleteRow?: (id: string) => Promise<void>;
  handleAddRow?: () => Promise<void>;
}

// Permission-based Access
export interface BasePermissions {
  canView: boolean;
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
}

// Search and Filter Base (enhanced with actual usage patterns)
export interface BaseSearchFilters {
  query?: string;
  searchTerm?: string; // Alternative naming used in some components
  sortField?: string;
  sortDirection?: 'asc' | 'desc';
  page?: number;
  pageSize?: number;
}

// Modal/Dialog States
export interface BaseModalStates {
  isCreateModalOpen: boolean;
  isEditModalOpen: boolean;
  isDeleteModalOpen: boolean;
  selectedItem: any | null;
}

// API Response Wrapper
export interface BaseApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
  errors?: string[];
}

// Upload Functionality Pattern (used by SKUMapping, FareTypes)
export interface BaseUploadConfig {
  supportedFormats: string[];
  maxFileSize: number;
  validateFile: (file: File) => ValidationResult;
  parseExcelData?: (file: File) => Promise<any[]>;
  processBulkUpload?: (data: any[]) => Promise<void>;
}

// Color Management (specific to Appearance but common enough pattern)
export interface BaseColorConfig {
  primary: string;
  secondary: string;
  background: string;
  text: string;
  accent?: string;
}

// Query Variables Pattern (common across API operations)
export interface BaseQueryVariables {
  airlinecode: string;
}

// Create/Update/Delete Variables Pattern (standardized across all services)
export interface BaseCreateVariables<T> {
  input: T;
}

export interface BaseUpdateVariables<T> {
  input: T;
  existingData?: T;
}

export interface BaseDeleteVariables {
  id?: string;
  code?: string;
  name?: string;
}