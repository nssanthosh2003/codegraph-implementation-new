export type Role = {
    role: string
    details: string
    airline: Airline
}

export type Airline = {
    airlinecode: string
}

export type Permission = {
    permission: string
    description: string
}

export type RolePermission = {
    role: Role
    permission: Permission
}

export type RolePermissionInput = {
    role: string
    airlinecode: string
    permission?: string
}

export type RoleInput = {
    role: string
    details?: string
    airlinecode: string
}

export type RoleDeleteInput = {
    role: string
    airlinecode: string
}

export type CountryInput = {
    airlinecode?: string
    countrycode?: string
    countryname?: string
}

export type Country = {
    countrycode: string
    countryname: string
    airline: Airline
}

export type WaiverReasonsInput = {
    airlinecode?: string
    code?: string
    reason?: string
}

export type WaiverReasons = {
    airlinecode: string
    code: string
    reason: string
}

export type FareTypeInput = {
    airlinecode?: string
    cffcode?: string
    countrycode?: string
    farename?: string
    ranking?: number
    isactive?: boolean
}

export type FareTypeDeleteInput = {
    cffcodes?: string[];
    airlinecode?: string;
};

export type FareType = {
    cffcode: string
    farename: string
    airline: Airline
    country: Country
    isactive: boolean
    ranking: number
}

export type PassengerTypes = {
    code : string
    name: string
    age_lower_bound: number
    age_upper_bound: number
    count: number
    airline: Airline
}

export type PassengerTypeInput = {
    code : string
    name?: string
    age_lower_bound?: number
    age_upper_bound?: number
    count?: number
    airlinecode: string
}

export type FrequentFlyerPrograms = {
  companycode:string
  name:string
  airline:Airline
  is_active: Boolean
}

export type frequentflyerprogramsInput = {
    companycode?:string
    name?:string
    airlinecode?:string
    is_active?:boolean
}

export type FrequentFlyerProgramsDeleteInput = {
    companycodes?: string[];
    airlinecode?: string;
}

export type PTCDiscountCodes = {
  id?: number
  discountcode: string
  name: string
  description?: string
  startdate?: string
  enddate?: string
  isactive?: boolean
  airline: Airline
  passengertypes: PassengerTypes
}

export type PtcDiscountCodesInput = {
  discountcode?: string
  airlinecode?: string
  name?: string
  description?: string
  startdate?: string
  enddate?: string
  isactive?: boolean
  passengertype?: string
}

export type AirportInput = {
    airlinecode?: string
    airportcode?: string
    airportname?: string
    citycode?: string
    is_active?: boolean
}

export type AirportDeleteInput = {
    airportcodes?: string[];
    airlinecode?: string;
}

export type Airport = {
    airportcode: string
    airportname: string
    is_active: Boolean
    airline: Airline
    city: City
}

export type City = {
    citycode: string
    cityname: string
    airline: Airline
    country: Country
}

export type CityInput = {
    airlinecode?: string
    citycode?: string
    cityname?: string
    countrycode?: string
}

export type Currency = {
    currencycode: string
    currencyname: string
    airline: Airline
    country: Country
}

export type CurrencyInput = {
    airlinecode?: string
    currencycode?: string
    currencyname?: string
    countrycode?: string
}

export type Languages = {
    code:string
    name:string
    airline:Airline
}

export type LanguagesInput = {
    code:string
    name:string
    airlinecode:string
}

export  type CabinTypes = {
    code:string
    name:string
    airline:Airline
}

export type CabinTypesInput = {
    code:string
    name?:string
    airlinecode?:string
}

export type ShoppingTypes = {
    code:string
    name:string
    airline:Airline
}

export type ShoppingTypesInput = {
    code:string
    name:string
    airlinecode:string
}

export type TripTypes = {
    code:string
    name:string
    airline:Airline
    is_active: Boolean
}

export type TripTypesInput = {
    code:string
    name:string
    airlinecode:string
}

export type TripTypesDeleteInput = {
    codes?: string[];
    airlinecode?: string;
}

export type Notification = {
    id: number
    message: string
    startdate: string
    enddate: string
    airlinecode: string
}

export type NotificationInput = {
    message?: string
    startdate?: string
    enddate?: string
    airlinecode?: string
    isactive?: boolean
}

export type FeatureMapping = {
    features: string[]
    role: string
}

export type PromocodeInput = {
  code: string;
  name?: string;
  description?: string;
  passengertypes?: string | number; // Allow both string and number for testing
  startdate?: string;
  enddate?: string;
  isactive?: boolean;
  created_by?: string;
};

export type PromocodeUpdateInput = {
  name?: string;
  description?: string;
  startdate?: string;
  enddate?: string;
  isactive?: boolean;
  created_by?: string;
};

export type Promocode = {
  id: number;
  code: string;
  name?: string;
  description?: string;
  airline: {
    airlinecode: string;
    name: string;
  };
  passengertypes?: {
    code: string;
    name: string;
  };
  startdate?: string;
  enddate?: string;
  isactive?: boolean;
  created_at?: string;
  created_by?: string;
  updated_at?: string;
};

export type FareFamily = {
  id?: number;
  code?: string;
  name?: string;
  airline?: Airline;
  cabintypes?: CabinTypes;
};

export type FareFamilyInput = {
  code?: string;
  name?: string;
  airlinecode?: string;
  cabintypecode?: string;
};

export type FareFamilyIdentifierInput = {
  code: string;
  airlinecode: string;
};

export type FareFamilyDeleteInput = {
  codes?: string[];
  airlinecode?: string;
};
// types.ts - UI-specific types for Feature Mapping V2
import { ActionItem } from '../../services/appconfig/api.models';

// ============= FEATURE MAPPING V2 UI TYPES =============

// Action type alias (matches api.models ActionItem enum)
export type ActionItemType = ActionItem;

// Component type for UI
export type ComponentType = 'feature' | 'component' | 'subComponent' | 'field';

// Utility types for frontend Feature Mapping operations
export interface FeatureNode {
  id: string;
  name: string;
  alias?: string | null;          // NEW: display alias for component/field
  path: string;
  action: {
    id: number;
    action: ActionItemType;
    description?: string;
  };
  canMakeAction?: boolean | null; // NEW: whether this node allows action override
  type: ComponentType;
  parent?: string;
  children: FeatureNode[];
}

export interface FlattenedFeature {
  path: string;
  name: string;
  alias?: string | null;          // NEW: display alias
  action: ActionItemType;
  canMakeAction?: boolean | null; // NEW: whether action can be overridden
  level: number;
  hasChildren: boolean;
  type?: ComponentType;
  applicableActions?: ActionItemType[];
}

export interface GetRoleFeatureMappingV2Args {
  isAdminPanelRequest: boolean;
  withDefaultRulesApplied?: boolean;
  role?: string;
}

// Enhanced role information interface (includes isDefaultRole from backend)
export interface RoleInfo {
  role?: string;
  description?: string;
  isDefaultRole?: boolean;
  isActive?: boolean;    
}

// Feature tree state for UI components
export interface FeatureMappingTreeState {
  expandedNodes: Set<string>;
  selectedNode?: string;
  searchTerm: string;
  filterByAction?: ActionItemType;
}

// Role management types for UI (extended version with UI-specific fields)
export interface RoleInfoExtended {
  name: string;
  description?: string;
  featureCount: number;
  lastModified?: Date;
  isDefaultRole?: boolean;
  isActive?: boolean;  
}

// Copy role operation input for UI
export interface CopyRoleInput {
  sourceRole: string;
  newRoleName: string;
  newRoleDescription?: string;
  customizations?: Array<{ path: string; action: ActionItemType }>;
}

// ============= REUSABLE TABLE CONFIGURATION TYPES =============

export interface ColumnConfig {
  key: string;
  header: string;
  type: 'single-toggle' | 'show-toggle' | 'hide-toggle' | 'activate-toggle';
  width?: string;
}

export type TableMode = 'feature-mapping' | 'role-permissions' | 'role-creation' | 'role-view' | 'roles';

export interface TableConfiguration {
  mode: TableMode;
  columns: ColumnConfig[];
  title: string;
  showSearch?: boolean;
  showExpandToggle?: boolean;
  showHeader?: boolean;
  showSaveButton?: boolean;
}