/**
 * Appearance API Models - Service Layer
 * 
 * Simplified API models that import from appconfig.
 * Aligned with actual Appearance component usage.
 */

import type { 
  Appearance, 
  ActiveAppearance, 
  AppearanceInput, 
  AppearanceUpdateInput,
  ActiveAppearanceResponse,
  Response
} from 'src/shared/services/appconfig/api.models';

// Re-export core appconfig API types
export type { 
  Appearance, 
  ActiveAppearance, 
  AppearanceInput, 
  AppearanceUpdateInput,
  ActiveAppearanceResponse,
  Response
};

// Simplified Query Variables (matches actual usage)
export interface AppearanceQueryVariables {
  airlinecode: string;
}

export interface SetActiveAppearanceVariables {
  airlinecode: string;
  themeId: string;
}

// Extended Configuration Structure (typed JSON field from Appearance.configuration)
export interface AppearanceConfiguration {
  primarycolor1?: string;
  primarycolor2?: string;  
  primarycolor3?: string;
  primaryColor1?: string;
  primaryColor2?: string;
  primaryColor3?: string;
  secondarycolor?: string;
  secondaryColor?: string;
  tertiarycolor?: string;
  tertiaryColor?: string;
  teritaryColor?: string; // Legacy support
  middleRight?: string;
  cornerRadius?: number;
  headingFont?: string;
  headingSize?: number;
  bodyFont?: string;
  bodySize?: number;
  headingColor?: string;
  bodyColor?: string;
  [key: string]: any; // JSON can contain additional properties
}

// GraphQL Query Variables
export interface AppearanceQueryVariables {
  airlinecode: string;
}

export interface ActiveAppearanceQueryVariables {
  airlinecode: string;
}

// GraphQL Mutation Variables
export interface CreateAppearanceMutationVariables {
  input: AppearanceInput;
}

export interface UpdateAppearanceMutationVariables {
  updateAppearanceId: number;
  input: AppearanceUpdateInput;
}

export interface DeleteAppearanceMutationVariables {
  deleteAppearanceId: number;
}

export interface SetActiveAppearanceMutationVariables {
  setActiveAppearanceId: number;
}

// Appearance-specific API Response Types
export interface AppearanceApiResponse {
  data: Appearance;
  warnings?: Array<{ code: string; message: string; }>;
}

export interface AllAppearancesApiResponse {
  data: Appearance[];
  warnings?: Array<{ code: string; message: string; }>;
}

export interface ActiveAppearanceApiResponse {
  data: ActiveAppearance;
  warnings?: Array<{ code: string; message: string; }>;
}

// GraphQL Response Types
export interface GetAllAppearancesResponse {
  getAllAppearances: AllAppearancesApiResponse;
}

export interface GetActiveAppearanceResponse {
  getActiveAppearance: ActiveAppearanceApiResponse;
}

export interface CreateAppearanceResponse {
  createAppearance: AppearanceApiResponse;
}

export interface UpdateAppearanceResponse {
  updateAppearance: AppearanceApiResponse;
}

export interface DeleteAppearanceResponse {
  deleteAppearance: {
    data: boolean;
    warnings?: Array<{ code: string; message: string; }>;
  };
}

export interface SetActiveAppearanceResponse {
  setActiveAppearance: AppearanceApiResponse;
}

// Helper Types for Service Layer
export interface CreateAppearanceInput {
  airlinecode: string;
  themeName: string;
  configuration: AppearanceConfiguration;
  isActive?: boolean;
}

export interface UpdateAppearanceInput {
  themeName?: string;
  configuration?: AppearanceConfiguration;
  isActive?: boolean;
}