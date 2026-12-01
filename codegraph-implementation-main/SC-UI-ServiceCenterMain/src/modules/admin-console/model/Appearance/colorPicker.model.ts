/**
 * Color Picker Models - Based on Actual Appearance Component
 * 
 * Simplified color picker models that match the actual component implementation.
 */

// Color Value (simplified to match component usage)
export interface ColorValue {
  hex: string;
}

// Color Picker States (matches actual component state)
export interface ColorPickerStates {
  showPrimaryPicker: boolean;
  showSecondaryPicker: boolean;
  showTertiaryPicker: boolean;
  showHeadingColorPicker: boolean;
  showBodyColorPicker: boolean;
}

// Color Picker Types (matches actual component usage)
export type ColorPickerType = 'primary' | 'secondary' | 'tertiary' | 'heading' | 'body';

// Color Picker Props (matches actual component props)
export interface ColorPickerProps {
  color: string;
  onChange: (color: { hex: string }) => void;
  onChangeComplete?: (color: { hex: string }) => void;
}

// Color Square Props (for color display)
export interface ColorSquareProps {
  color: string;
  onClick: () => void;
  label?: string;
  size?: 'small' | 'medium' | 'large';
}

// Color Utilities (for color processing)
export interface ColorUtils {
  generateShades: (baseColor: string, shadeValues: number[]) => string[];
  hexToRgb: (hex: string) => { r: number; g: number; b: number } | null;
  isValidHex: (hex: string) => boolean;
  normalizeTo6Digit: (hex: string) => string;
}

// Color Validation and Accessibility
export interface ColorValidation {
  isValid: boolean;
  errors: ColorValidationError[];
  warnings: ColorValidationWarning[];
  accessibility: ColorAccessibilityInfo;
}

export interface ColorValidationError {
  type: 'contrast' | 'format' | 'range' | 'compatibility';
  message: string;
  suggestions?: string[];
}

export interface ColorValidationWarning {
  type: 'contrast' | 'readability' | 'branding' | 'performance';
  message: string;
  impact: 'low' | 'medium' | 'high';
}

export interface ColorAccessibilityInfo {
  contrastRatio: number;
  wcagLevel: 'AA' | 'AAA' | 'fail';
  contrastTests: {
    normal: {
      aa: boolean;
      aaa: boolean;
    };
    large: {
      aa: boolean;
      aaa: boolean;
    };
  };
  recommendations?: string[];
}

// Color Harmony and Suggestions
export interface ColorHarmony {
  type: 'monochromatic' | 'analogous' | 'complementary' | 'triadic' | 'tetradic' | 'split-complementary';
  baseColor: ColorValue;
  harmonicColors: ColorValue[];
  description: string;
}

export interface ColorSuggestion {
  color: ColorValue;
  reason: string;
  confidence: number; // 0-1
  category: 'harmony' | 'accessibility' | 'trending' | 'brand';
}

// Color Picker Components
export interface ColorPickerProps {
  value?: ColorValue;
  onChange: (color: ColorValue) => void;
  onChangeComplete?: (color: ColorValue) => void;
  config?: Partial<ColorPickerConfig>;
  disabled?: boolean;
  className?: string;
  placeholder?: string;
  showPreview?: boolean;
  showPalettes?: boolean;
  showRecent?: boolean;
  allowClear?: boolean;
}

export interface ColorPaletteProps {
  palette: ColorPalette;
  selectedColor?: ColorValue;
  onColorSelect: (color: ColorValue) => void;
  showNames?: boolean;
  size?: 'small' | 'medium' | 'large';
  layout?: 'grid' | 'row' | 'column';
  className?: string;
}

export interface ColorInputProps {
  value?: ColorValue;
  onChange: (color: ColorValue) => void;
  format?: 'hex' | 'rgb' | 'hsl';
  allowAlpha?: boolean;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
  validation?: boolean;
  onValidation?: (validation: ColorValidation) => void;
}

// Color State Management
export interface ColorPickerState {
  selectedColor: ColorValue | null;
  recentColors: ColorValue[];
  customPalettes: ColorPalette[];
  isPickerOpen: boolean;
  validation: ColorValidation | null;
  suggestions: ColorSuggestion[];
}

export interface ColorPickerActions {
  selectColor: (color: ColorValue) => void;
  addToRecent: (color: ColorValue) => void;
  clearRecent: () => void;
  createPalette: (name: string, colors: ColorValue[]) => ColorPalette;
  deletePalette: (paletteId: string) => void;
  importPalette: (file: File) => Promise<ColorPalette>;
  exportPalette: (paletteId: string) => Promise<void>;
  validateColor: (color: ColorValue, background?: ColorValue) => ColorValidation;
  getSuggestions: (baseColor: ColorValue, type: ColorHarmony['type']) => ColorSuggestion[];
  generateHarmony: (baseColor: ColorValue, type: ColorHarmony['type']) => ColorHarmony;
}

// Color Utility Functions
export interface ColorUtilities {
  convertColor: (color: ColorValue, format: 'hex' | 'rgb' | 'hsl' | 'hsv') => string;
  parseColor: (colorString: string) => ColorValue | null;
  blendColors: (color1: ColorValue, color2: ColorValue, ratio: number) => ColorValue;
  lighten: (color: ColorValue, amount: number) => ColorValue;
  darken: (color: ColorValue, amount: number) => ColorValue;
  saturate: (color: ColorValue, amount: number) => ColorValue;
  desaturate: (color: ColorValue, amount: number) => ColorValue;
  isLight: (color: ColorValue) => boolean;
  isDark: (color: ColorValue) => boolean;
  getContrastRatio: (color1: ColorValue, color2: ColorValue) => number;
  getReadableColor: (backgroundColor: ColorValue) => ColorValue;
}