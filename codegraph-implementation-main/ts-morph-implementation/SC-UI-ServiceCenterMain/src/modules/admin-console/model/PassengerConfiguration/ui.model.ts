/**
 * PassengerConfiguration UI Models - Complete Component Layer
 * 
 * Consolidated models for the PassengerConfiguration component.
 * Based on the actual PassengerConfiguration.tsx implementation.
 * Everything needed for this table component is included here.
 */

import type { BaseComponentProps, BaseLoadingStates, ValidationResult } from '../common.model';

// Main PassengerConfiguration Component Props (matches actual component)
export interface PassengerConfigurationProps extends BaseComponentProps {
  airlinecode: string;
  width?: string | number;
  height?: string | number;
}

// Passenger Configuration Data Structure (matches actual component transformation)
export interface PassengerConfigData {
  id: string; // Uses code as ID
  type: string; // Display name (maps to passenger.name)
  minAge: number; // age_lower_bound
  maxAge: number; // age_upper_bound
  canTravelAlone: boolean; // can_travel_alone
  isLoyaltyRequired: boolean; // is_loyalty_required
  isSeated: boolean; // is_seated
  count: number; // count
}

// Passenger Types Mapping (internal reference)
export interface PassengerTypeMapping {
  [code: string]: {
    code: string;
    name: string;
    age_lower_bound: number;
    age_upper_bound: number;
    count: number;
    can_travel_alone: boolean;
    is_loyalty_required: boolean;
    is_seated: boolean;
    airlinecode: string;
    created_at?: string;
    created_by?: string;
    updated_at?: string;
    is_active?: boolean;
  };
}

// Form Data for Update Operations (matches actual component)
export interface PassengerConfigUpdateData {
  code: string;
  name: string; // maps to 'type' in UI
  age_lower_bound: number; // maps to 'minAge' in UI
  age_upper_bound: number; // maps to 'maxAge' in UI
  count: number;
  can_travel_alone: boolean; // maps to 'canTravelAlone' in UI
  is_loyalty_required: boolean; // maps to 'isLoyaltyRequired' in UI
  is_seated: boolean; // maps to 'isSeated' in UI
  airlinecode: string;
}

// PassengerConfiguration State (matches actual component state)
export interface PassengerConfigurationState extends BaseLoadingStates {
  // Data states
  passengerConfigData: PassengerConfigData[];
  passengerTypesMap: PassengerTypeMapping;
  
  // UI states
  selectedPassengerType: PassengerConfigData | null;
  
  // Loading states for different operations
  loadingPassengerTypes: boolean;
  savingPassengerType: boolean;
  
  // Error states
  updateError: string | null;
}

// PassengerConfiguration Actions (matches actual component functionality)
export interface PassengerConfigurationActions {
  // Update operation (primary action for this component)
  updatePassengerType: (id: string, row: any) => Promise<void>;
  
  // Data loading
  refetchPassengerTypes: () => Promise<void>;
  
  // UI actions
  selectPassengerType: (passengerType: PassengerConfigData | null) => void;
}

// Form Validation (matches actual usage)
export interface PassengerConfigurationValidation {
  validateType: (type: string) => ValidationResult;
  validateAge: (age: number, min?: number, max?: number) => ValidationResult;
  validateAgeRange: (minAge: number, maxAge: number) => ValidationResult;
  validateCount: (count: number) => ValidationResult;
  validateRow: (row: PassengerConfigData) => ValidationResult;
}

// Table Configuration (matches TravelConfigurationTable usage)
export interface PassengerConfigurationTableColumn {
  key: string;
  label: string;
  type?: 'text' | 'toggle' | 'number';
  searchable: boolean;
  filterable: boolean;
  editable: boolean;
  showToggleLabel?: boolean;
}

// Data Transformation (matches actual component logic)
export interface PassengerConfigurationTransform {
  transformApiToTableData: (passengerTypes: any[]) => {
    configData: PassengerConfigData[];
    typesMap: PassengerTypeMapping;
  };
  transformRowToUpdateInput: (id: string, row: any, typesMap: PassengerTypeMapping, airlinecode: string) => {
    input: PassengerConfigUpdateData;
    existingData: PassengerConfigUpdateData;
  };
}

// Hook Return Type (matches actual component usage)
export interface UsePassengerConfigurationReturn {
  // State
  state: PassengerConfigurationState;
  
  // Processed data
  tableColumns: PassengerConfigurationTableColumn[];
  
  // Actions
  actions: PassengerConfigurationActions;
  
  // Validation
  validation: PassengerConfigurationValidation;
  
  // Transform utilities
  transform: PassengerConfigurationTransform;
  
  // Table handlers
  handleSaveRow: (id: string, row: any) => Promise<void>;
}

// Predefined Columns (matches component column definition)
export interface PassengerConfigurationColumns {
  type: PassengerConfigurationTableColumn;
  minAge: PassengerConfigurationTableColumn;
  maxAge: PassengerConfigurationTableColumn;
  canTravelAlone: PassengerConfigurationTableColumn;
  isLoyaltyRequired: PassengerConfigurationTableColumn;
  isSeated: PassengerConfigurationTableColumn;
  count: PassengerConfigurationTableColumn;
}