/**
 * Appearance Theme Models - Based on Actual Component
 * 
 * Theme models that match the actual Appearance.tsx component implementation.
 */

// Theme Object (matches actual component data structure)
export interface ThemeObject {
  id: string;
  name: string;
  configuration: ThemeConfiguration;
  colors: ThemeColors;
  isFromApi: boolean;
  isActive: boolean;
}

// Theme Configuration (matches actual API and component structure)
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
  teritaryColor?: string; // Legacy support - actual API still uses this typo
  middleRight?: string;
  cornerRadius?: number;
  headingFont?: string;
  headingSize?: number;
  bodyFont?: string;
  bodySize?: number;
  headingColor?: string;
  bodyColor?: string;
  [key: string]: any; // For unknown configuration properties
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

// Color Processing Utilities (matches actual component functionality)
export interface ColorUtilities {
  generateShades: (baseColor: string, shadeValues: number[]) => string[];
  hexToRgb: (hex: string) => { r: number; g: number; b: number } | null;
  rgbToHex: (r: number, g: number, b: number) => string;
  getLuminance: (color: string) => number;
  getContrastRatio: (color1: string, color2: string) => number;
  isDarkColor: (color: string) => boolean;
}

// Default Theme Values (matches actual component defaults)
export interface DefaultThemeValues {
  primaryColor: string;
  secondaryColor: string;
  tertiaryColor: string;
  cornerRadius: string;
  headingFont: string;
  bodyFont: string;
  headingSize: string;
  bodySize: string;
  headingColor: string;
  bodyColor: string;
}

// Custom Theme (for user customization)
export interface CustomTheme {
  colors: ThemeColors;
}

// Theme Validation
export interface ThemeValidation {
  isValidColor: (color: string) => boolean;
  isValidFont: (font: string) => boolean;
  isValidSize: (size: number | string) => boolean;
  validateTheme: (theme: ThemeConfiguration) => { isValid: boolean; errors: string[] };
}

export interface ThemeTypography {
  fontFamily: {
    heading: string;
    body: string;
    monospace?: string;
  };
  fontSize: {
    heading: {
      h1: number;
      h2: number;
      h3: number;
      h4: number;
      h5: number;
      h6: number;
    };
    body: {
      large: number;
      medium: number;
      small: number;
      caption: number;
    };
  };
  fontWeight: {
    light: number;
    regular: number;
    medium: number;
    semibold: number;
    bold: number;
  };
  lineHeight: {
    tight: number;
    normal: number;
    relaxed: number;
  };
}

export interface ThemeLayout {
  spacing: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
    xxl: number;
  };
  borderRadius: {
    none: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
    full: number;
  };
  shadows: {
    none: string;
    sm: string;
    md: string;
    lg: string;
    xl: string;
  };
  breakpoints: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
  };
}

export interface ThemeBranding {
  logo: {
    primary: string;
    secondary?: string;
    favicon?: string;
  };
  companyName: string;
  tagline?: string;
  socialMedia?: {
    twitter?: string;
    facebook?: string;
    linkedin?: string;
    instagram?: string;
  };
}

// Theme Preset Types
export interface ThemePreset {
  id: string;
  name: string;
  description: string;
  category: ThemeCategory;
  configuration: ThemeConfiguration;
  preview: {
    thumbnail: string;
    colors: string[];
  };
}

export type ThemeCategory = 'corporate' | 'modern' | 'classic' | 'creative' | 'minimal' | 'custom';

// Theme Validation
export interface ThemeValidationRules {
  colors: {
    contrastRatio: number;
    maxColors: number;
  };
  typography: {
    minFontSize: number;
    maxFontSize: number;
  };
  accessibility: {
    wcagLevel: 'AA' | 'AAA';
    colorBlindnessSupport: boolean;
  };
}

// Theme Export/Import
export interface ThemeExportData {
  version: string;
  name: string;
  configuration: ThemeConfiguration;
  metadata: {
    createdAt: string;
    createdBy: string;
    description?: string;
  };
}

// Theme Comparison
export interface ThemeComparison {
  before: ThemeConfiguration;
  after: ThemeConfiguration;
  differences: ThemeDifference[];
}

export interface ThemeDifference {
  path: string;
  type: 'added' | 'removed' | 'modified';
  before?: any;
  after?: any;
}

// Theme Application State
export interface ThemeApplicationState {
  currentTheme: ThemeConfiguration | null;
  pendingTheme: ThemeConfiguration | null;
  isApplying: boolean;
  isReverting: boolean;
  lastApplied: string | null;
}