export const skuMappingColumns = [
  {
    key: 'code',
    label: 'SKU Code',
    type: 'text',
    searchable: true,
    filterable: false,
    required: true
  },
  {
    key: 'description',
    label: 'Description',
    type: 'text',
    searchable: true,
    filterable: false,
    required: true
  },
  {
    key: 'sku_type',
    label: 'Type',
    type: 'select',
    searchable: false,
    filterable: true,
    required: true
  },
  {
    key: 'unit_capping',
    label: 'Unit Capping',
    type: 'number',
    searchable: false,
    filterable: false,
    required: true,
    editable: false  // ← Make read-only in table, only editable via pencil/offcanvas
  },
  {
    key: 'sku_category',
    label: 'Category',
    type: 'select',
    searchable: false,
    filterable: true,
    required: true
  },
  {
    key: 'service_capping',
    label: 'Service Capping',
    type: 'number',
    searchable: false,
    filterable: false,
    required: true
  },
  {
    key: 'passengerTypeCodes',
    label: 'Passenger Type Codes',
    type: 'multiselect',
    searchable: false,
    filterable: false,
    required: true
  },
  {
    key: 'ranking',
    label: 'Ranking',
    type: 'number',
    searchable: false,
    filterable: false,
    required: true
  },
  {
    key: 'level',
    label: 'Level',
    type: 'select',
    searchable: false,
    filterable: true,
    required: true,
    options: [
      { value: 'Bound', label: 'Bound' },
      { value: 'Flight', label: 'Flight' }
    ],
  },
  {
    key: 'is_enabled',
    label: 'Enabled',
    type: 'toggle',
    searchable: false,
    filterable: false,
  },
  {
    key: 'is_quick_action',
    label: 'Quick Action',
    type: 'toggle',
    searchable: false,
    filterable: false,
  }
];

export const addRowPlaceholders = {
  code: 'Enter SKU Code',
  description: 'Enter Description',
  sku_type: 'Select Type',
  sku_category: 'Select Category',
  unit_capping: 'Enter Unit Capping',
  service_capping:'Enter Service Capping',
  passengerTypeCodes: 'Select passenger types',
  ranking:'Enter Ranking',
  level:'Select Level'
};

export const hierarchyConfig = [
  { parent: 'sku_type', child: 'sku_category' }
];

export const hierarchicalFields = ['sku_type', 'sku_category'];

export const levelOptions = [
  { value: 'Bound', label: 'Bound' },
  { value: 'Flight', label: 'Flight' }
];

export const dynamicFields = [
  { label: "SKU Code", key: "code", inputType: "text", required: true },
  { label: "Description", key: "description", inputType: "text", required: true },
  { label: "Type", key: "sku_type", required: true, hierarchicalInputs: [
    { fieldKey: "sku_type", label: "Type Name", placeholder: "Enter type name", required: true },
    { fieldKey: "unit_capping", label: "Unit Capping", inputType: "number", placeholder: "Enter unit capping", required: true },
    { fieldKey: "type_level", label: "Level", inputType: "select", options: levelOptions, required: true }
  ]},
  { label: "Category", key: "sku_category", required: true, hierarchicalInputs: [
    { fieldKey: "sku_category", label: "Category Name", placeholder: "Enter category name", required: true }
  ]},
  { 
    label: "Unit Capping", 
    key: "unit_capping", 
    inputType: "number", 
    required: false
    // visible property will be set dynamically in SKUMapping component
    // Show only when: creating new type OR editing the type field itself
    // Hide when: selecting existing type OR changing between existing types
  },
  { label: "Service Capping", key: "service_capping", inputType: "number", required: true },
  { label: "Passenger Type Codes", key: "passengerTypeCodes", inputType: "checkbox-dropdown", required: true },
  { label: "Ranking", key: "ranking", inputType: "number", required: true },
  { label: "Level", key: "level", inputType: "select", required: true, options: levelOptions },
  { label: "Enabled", key: "is_enabled", inputType: "toggle", required: false },
  { label: "Quick Action", key: "is_quick_action", inputType: "toggle", required: false }
];

export const getUploadSuccessMessage = (successCount: number, errorCount: number) => {
  if (errorCount === 0) {
    return `Successfully uploaded ${successCount} SKU records.`;
  }
  return `Uploaded ${successCount} SKU records successfully. ${errorCount} records failed.`;
};

export const getUploadErrorMessage = (error: any) => {
  return error?.message || 'Failed to upload file. Please check the format and try again.';
};

// Excel configuration
export const excelImportConfig = {
  acceptedFileTypes: '.xlsx,.xls',
  maxFileSize: 5 * 1024 * 1024, // 5MB
  requiredColumns: ['code', 'description', 'sku_type', 'sku_category'],
};

export const excelExportConfig = {
  filename: 'sku_mapping_export',
  sheetName: 'SKU Mapping',
  columns: skuMappingColumns.map(col => ({
    key: col.key,
    label: col.label,
    // width: col.width // Removed - not part of ColumnConfig
  })),
};

// ─── Functions migrated from services/SKUMapping/skuMappingService.ts ───

export function transformSKUsToTableData(skus: any[], searchTerm: string = '', skuTypes?: any[]) {
  if (!skus || !Array.isArray(skus)) return [];

  const filtered = searchTerm
    ? skus.filter((sku: any) =>
        sku.code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sku.description?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : skus;

  return [...filtered]
    .sort((a, b) => (a.ranking ?? 0) - (b.ranking ?? 0))
    .map((sku: any) => {
      const passengerTypeCodes = sku.applicable_ptc
        ? sku.applicable_ptc.map((ptc: any) => ptc.passengertypes?.code).filter(Boolean)
        : [];
      // Look up type level from skuTypes (getServicesDropDown data) which correctly returns level.
      // The nested sku_type in getServicesMapping may return level: null even when it is set.
      const typeName = sku.sku_category?.sku_type?.name || '';
      const matchingType = skuTypes?.find((t: any) => t.name === typeName);
      // Use empty string fallback (not 'Bound') so the offcanvas leaves the field blank when unset.
      const type_level = matchingType?.level || sku.sku_category?.sku_type?.level || '';
      return {
        ...sku,
        sku_category: sku.sku_category?.name || '',
        sku_type: sku.sku_category?.sku_type?.name || '',
        unit_capping: sku.sku_category?.sku_type?.capping || 0,
        type_level,
        service_capping: sku.capping || 0,
        passengerTypeCodes,
        is_enabled: sku.is_enabled === 'Y' || sku.is_enabled === true ? true : false,
        is_quick_action: sku.is_quick_action === 'Y' || sku.is_quick_action === true ? true : false
      };
    });
}

export function createSKUTypeOptions(skuTypes: any[]): { value: string; label: string; typeLevel?: string }[] {
  return skuTypes?.map((type: any) => ({
    value: type.name,
    label: type.name,
    typeLevel: type.level || 'Bound'
  })) || [];
}

export function createSKUCategoryOptions(skuCategories: any[]): { value: string; label: string; parentValue: string }[] {
  return skuCategories?.map((category: any) => ({
    value: category.name,
    label: category.name,
    parentValue: category.skuTypeName || ''
  })) || [];
}

export function validateSKUData(row: any): string | null {
  if (!row.code || !row.description || !row.sku_category) {
    return 'SKU Code, Description, and Category are required';
  }
  if (row.ranking && isNaN(Number(row.ranking))) {
    return 'Ranking must be a valid number';
  }
  if (row.capping && isNaN(Number(row.capping))) {
    return 'Capping must be a valid number';
  }
  return null;
}

export function validateSKUCreateInput(input: any): string | null {
  if (!input.skuCategory?.trim()) return 'SKU Category is required';
  if (!input.skuDetails[0].code?.trim()) return 'SKU Code is required';
  if (!input.skuDetails[0].description?.trim()) return 'SKU Description is required';
  return null;
}

export function checkTypeExists(typesData: any[], typeName: string): boolean {
  return typesData?.some((type: any) => type.name === typeName) || false;
}

export function checkCategoryExists(categoriesData: any[], categoryName: string): boolean {
  return categoriesData?.some((cat: any) => cat.name === categoryName) || false;
}

export function createDelay(ms: number = 500): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}