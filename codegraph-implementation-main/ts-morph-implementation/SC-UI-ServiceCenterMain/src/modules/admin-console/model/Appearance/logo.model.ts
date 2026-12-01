/**
 * Logo Models - Based on Actual Appearance Component
 * 
 * Simplified logo models that match the actual component implementation.
 */

// Logo Upload Props (matches actual component functionality)
export interface LogoUploadProps {
  onUpload: (file: File) => Promise<void>;
  currentLogo?: any;
  acceptedTypes: string[];
  maxFileSize: number;
}

// Logo Upload State (matches actual component state)
export interface LogoUploadState {
  uploadedLogo: any;
  uploadedLogoFile: File | null;
  isUploading: boolean;
  uploadError: string | null;
}

// Logo Actions (matches actual component functionality)  
export interface LogoActions {
  uploadLogo: (file: File) => Promise<void>;
  removeLogo: () => void;
  resetLogo: () => void;
}

// File Validation (matches actual component validation)
export interface LogoFileValidation {
  isValidFile: (file: File) => boolean;
  isValidSize: (file: File, maxSize: number) => boolean;
  isValidType: (file: File, acceptedTypes: string[]) => boolean;
  getValidationMessage: (file: File, maxSize: number, acceptedTypes: string[]) => string | null;
}

// Logo Preview Props (for displaying uploaded logo)
export interface LogoPreviewProps {
  logo: any;
  onRemove?: () => void;
  showRemove?: boolean;
  size?: 'small' | 'medium' | 'large';
}

export interface LogoConstraints {
  minWidth?: number;
  maxWidth?: number;
  minHeight?: number;
  maxHeight?: number;
  aspectRatio?: number;
  fileSize?: number; // max size in bytes
  formats?: LogoFormat[];
}

// Logo Upload Types
export interface LogoUploadData {
  file: File;
  usage: LogoUsageType;
  metadata?: {
    alt?: string;
    title?: string;
    description?: string;
  };
}

export interface LogoUploadResult {
  success: boolean;
  asset?: LogoAsset;
  error?: string;
  warnings?: string[];
}

export interface LogoUploadProgress {
  percentage: number;
  stage: 'uploading' | 'processing' | 'optimizing' | 'complete';
  message?: string;
}

// Logo Validation
export interface LogoValidationResult {
  isValid: boolean;
  errors: LogoValidationError[];
  warnings: LogoValidationWarning[];
  optimizations?: LogoOptimizationSuggestion[];
}

export interface LogoValidationError {
  type: 'fileSize' | 'dimensions' | 'format' | 'quality' | 'accessibility';
  message: string;
  details?: any;
}

export interface LogoValidationWarning {
  type: 'compression' | 'performance' | 'accessibility' | 'branding';
  message: string;
  suggestion?: string;
}

export interface LogoOptimizationSuggestion {
  type: 'compression' | 'format' | 'dimensions' | 'quality';
  description: string;
  estimatedSavings?: {
    fileSize?: number;
    loadTime?: number;
  };
  action: () => void;
}

// Logo Component Props
export interface LogoDisplayProps {
  configuration: LogoConfiguration;
  usage: LogoUsageType;
  size?: 'small' | 'medium' | 'large' | 'custom';
  customSize?: {
    width?: number;
    height?: number;
  };
  alt?: string;
  className?: string;
  style?: React.CSSProperties;
  onClick?: () => void;
}

export interface LogoUploaderProps {
  onUpload: (data: LogoUploadData) => Promise<LogoUploadResult>;
  onProgress?: (progress: LogoUploadProgress) => void;
  constraints?: LogoConstraints;
  acceptedFormats?: LogoFormat[];
  maxFileSize?: number;
  className?: string;
  disabled?: boolean;
}

export interface LogoManagerProps {
  configuration: LogoConfiguration;
  onUpdate: (configuration: LogoConfiguration) => void;
  onUpload: (data: LogoUploadData) => Promise<LogoUploadResult>;
  permissions?: {
    canUpload: boolean;
    canDelete: boolean;
    canReorder: boolean;
  };
  constraints?: LogoConstraints;
}

// Logo State Management
export interface LogoState {
  configuration: LogoConfiguration | null;
  uploading: {
    [key: string]: LogoUploadProgress;
  };
  validation: {
    [key: string]: LogoValidationResult;
  };
  isLoading: boolean;
  error: string | null;
}

export interface LogoActions {
  uploadLogo: (data: LogoUploadData) => Promise<LogoUploadResult>;
  deleteLogo: (assetId: string) => Promise<void>;
  updateConfiguration: (configuration: LogoConfiguration) => Promise<void>;
  validateLogo: (file: File) => Promise<LogoValidationResult>;
  optimizeLogo: (assetId: string, optimizations: string[]) => Promise<LogoAsset>;
  downloadLogo: (assetId: string, format?: LogoFormat) => Promise<void>;
}