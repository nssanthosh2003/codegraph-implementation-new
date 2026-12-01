/**
 * Appearance UI Models - Component Layer
 * 
 * These models handle the UI layer concerns for the Appearance component.
 * Based on the actual Appearance.tsx implementation for theme management and customization.
 */

import type { BaseComponentProps, BaseLoadingStates, ValidationResult } from '../common.model';

// Main Appearance Component Props (matches actual component)
export interface AppearanceProps extends BaseComponentProps {
  airlinecode: string;
}

// Theme Object Structure (matches actual component themes)
export interface ThemeObject {
  id: string;
  name: string;
  configuration: ThemeConfiguration;
  colors: ThemeColors;
  isFromApi: boolean;
  isActive: boolean;
}

// Theme Configuration (matches actual API configuration structure)
export interface ThemeConfiguration {
  primarycolor1?: string;
  primarycolor2?: string;
  primarycolor3?: string;
  primaryColor1?: string;
  primaryColor2?: string;
  primaryColor3?: string;
  secondarycolor?: string;
  secondaryColor?: string;
  teritarycolor?: string;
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
  [key: string]: any;
}

// Theme Colors (matches actual component color structure)
export interface ThemeColors {
  'primary colour 1': string;
  'primary colour 2': string;
  'primary colour 3': string;
  secondary: string;
  tertiary: string;
  middleRight?: string;
}

// Color Picker State (matches actual component implementation)
export interface ColorPickerStates {
  showPrimaryPicker: boolean;
  showSecondaryPicker: boolean;
  showTertiaryPicker: boolean;
  showHeadingColorPicker: boolean;
  showBodyColorPicker: boolean;
}

// Font Configuration (matches actual component font settings)
export interface FontConfiguration {
  headingFont: string;
  headingSize: string;
  bodyFont: string;
  bodySize: string;
  headingColor: string;
  bodyColor: string;
}

// Toggle States (matches actual component toggles)
export interface ToggleStates {
  workspaceTab: boolean;
  tools: boolean;
  flightStatus: boolean;
  aiMode: boolean;
}

// Appearance State (matches actual component state)
export interface AppearanceState extends BaseLoadingStates {
  selectedTheme: string;
  themes: ThemeObject[];
  primaryColor: string;
  secondaryColor: string;
  tertiaryColor: string;
  initialPrimaryColor: string;
  initialSecondaryColor: string;
  initialTertiaryColor: string;
  cornerRadius: string;
  fontConfiguration: FontConfiguration;
  toggleStates: ToggleStates;
  colorPickerStates: ColorPickerStates;
  showFonts: boolean;
  uploadedLogo: any;
  uploadedLogoFile: File | null;
  showDeletePopup: boolean;
  themeToDelete: any;
  showApplyConfirmPopup: boolean;
}

// Color Picker Props (matches actual component usage)
export interface ColorPickerProps {
  color: string;
  onChange: (color: { hex: string }) => void;
  onChangeComplete?: (color: { hex: string }) => void;
}

// Logo Upload Props (matches actual component functionality)
export interface LogoUploadProps {
  onUpload: (file: File) => Promise<void>;
  currentLogo?: any;
  acceptedTypes: string[];
  maxFileSize: number;
}

// Appearance Actions (matches actual component functionality)
export interface AppearanceActions {
  // Theme management
  selectTheme: (themeId: string) => void;
  loadThemeConfiguration: (theme: ThemeObject) => void;
  saveTheme: () => Promise<void>;
  deleteTheme: (themeId: string) => Promise<void>;
  setActiveTheme: (themeId: string) => Promise<void>;
  
  // Color management
  updatePrimaryColor: (color: string) => void;
  updateSecondaryColor: (color: string) => void;
  updateTertiaryColor: (color: string) => void;
  updateHeadingColor: (color: string) => void;
  updateBodyColor: (color: string) => void;
  toggleColorPicker: (type: ColorPickerType) => void;
  
  // Font management
  updateHeadingFont: (font: string) => void;
  updateBodyFont: (font: string) => void;
  updateHeadingSize: (size: string) => void;
  updateBodySize: (size: string) => void;
  toggleFontsPanel: () => void;
  
  // Configuration
  updateCornerRadius: (radius: string) => void;
  toggleFeature: (feature: keyof ToggleStates, value: boolean) => void;
  
  // Logo management
  uploadLogo: (file: File) => Promise<void>;
  removeLogo: () => void;
  
  // Modal management
  showDeleteConfirm: (theme: any) => void;
  hideDeleteConfirm: () => void;
  showApplyConfirm: () => void;
  hideApplyConfirm: () => void;
  
  // Utility
  resetColors: () => void;
  generateShades: (baseColor: string, shadeValues: number[]) => string[];
}

export type ColorPickerType = 'primary' | 'secondary' | 'tertiary' | 'heading' | 'body';

// Custom Theme Creation (matches actual component custom theme logic)
export interface CustomTheme {
  colors: ThemeColors;
}

// Preview Props (matches actual Preview component usage)
export interface PreviewProps {
  theme: ThemeObject | CustomTheme;
  primaryColor: string;
  secondaryColor: string;
  tertiaryColor: string;
  cornerRadius: string;
  fontConfiguration: FontConfiguration;
  toggleStates: ToggleStates;
  uploadedLogo: any;
}

// Color Square Props (matches actual component color squares)
export interface ColorSquareProps {
  color: string;
  onClick: () => void;
  label?: string;
  size?: 'small' | 'medium' | 'large';
}

// Font Selector Props (matches actual component font selection)
export interface FontSelectorProps {
  value: string;
  onChange: (font: string) => void;
  fonts: string[];
  label?: string;
}

// Validation (simplified to match actual usage)
export interface AppearanceValidation {
  validateThemeName: (name: string) => ValidationResult;
  validateColor: (color: string) => ValidationResult;
  validateConfiguration: (config: ThemeConfiguration) => ValidationResult;
}

// Hook Return Type (matches actual component usage)
export interface UseAppearanceReturn {
  // State
  state: AppearanceState;
  
  // Current theme and preview
  currentTheme: ThemeObject | null;
  previewTheme: ThemeObject | CustomTheme | null;
  isCustomizing: boolean;
  
  // Actions
  actions: AppearanceActions;
  
  // Validation
  validation: AppearanceValidation;
  
  // Loading states from hooks
  createLoading: boolean;
  setActiveLoading: boolean;
  
  // Refs (for click outside detection)
  colorPickerRefs: {
    primary: React.RefObject<any>;
    secondary: React.RefObject<any>;
    tertiary: React.RefObject<any>;
    heading: React.RefObject<any>;
    body: React.RefObject<any>;
  };
}